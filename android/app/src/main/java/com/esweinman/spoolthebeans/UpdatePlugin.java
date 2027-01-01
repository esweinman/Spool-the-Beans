package com.esweinman.spoolthebeans;

import android.content.Intent;
import android.os.PowerManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.content.ContentValues;
import android.provider.MediaStore;
import android.util.Base64;
import java.io.OutputStream;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.RandomAccessFile;
import java.util.concurrent.atomic.AtomicLong;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * In-app update: downloads the release APK into the app cache and hands it
 * straight to Android's package installer, so updating never leaves the app
 * (no browser, no Downloads folder). Android still asks the user to confirm
 * the install once — that confirmation cannot be skipped by any app.
 */
@CapacitorPlugin(name = "AppUpdate")
public class UpdatePlugin extends Plugin {

    private OutputStream saveStream;
    private android.net.Uri saveUri;
    private String saveName;

    @PluginMethod
    public void saveFileStart(PluginCall call) {
        try {
            String name = call.getString("name", "file.3mf");
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.Downloads.DISPLAY_NAME, name);
            cv.put(MediaStore.Downloads.MIME_TYPE, "application/octet-stream");
            cv.put(MediaStore.Downloads.RELATIVE_PATH, "Download/stb_3mf");
            Uri uri = getContext().getContentResolver().insert(
                MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
            if (uri == null) { call.reject("Could not create file in Downloads"); return; }
            saveUri = uri; saveName = name;
            saveStream = getContext().getContentResolver().openOutputStream(uri);
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void saveFileChunk(PluginCall call) {
        try {
            saveStream.write(Base64.decode(call.getString("data", ""), Base64.DEFAULT));
            call.resolve();
        } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void saveFileEnd(PluginCall call) {
        try { if (saveStream != null) saveStream.close(); saveStream = null;
            if (saveUri != null) UpdateNotifier.showDownload(getContext(), saveName, saveUri);
            call.resolve(); }
        catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
    }

    @PluginMethod
    public void notifyUpdate(PluginCall call) {
        UpdateNotifier.show(getContext(), call.getString("version", ""));
        call.resolve();
    }

    @PluginMethod
    public void clearUpdateNotification(PluginCall call) {
        UpdateNotifier.clear(getContext());
        call.resolve();
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String url = call.getString("url", "");
        if (url.isEmpty()) {
            call.reject("Update URL is required");
            return;
        }
        // Android 8+: the app needs the user's "install unknown apps" grant.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !getContext().getPackageManager().canRequestPackageInstalls()) {
            Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + getContext().getPackageName()));
            settings.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(settings);
            call.reject("Allow Spool the Beans! to install updates, then tap Update again");
            return;
        }
        String version = call.getString("version", "");
        PowerManager.WakeLock wl = null;
        try {
            PowerManager pm = (PowerManager) getContext().getSystemService(android.content.Context.POWER_SERVICE);
            if (pm != null) {
                wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "spoolthebeans:update");
                wl.acquire(10 * 60 * 1000L);
            }
        } catch (Exception ignored) {}
        final PowerManager.WakeLock wakeLock = wl;
        new Thread(() -> {
            try {
                // Already downloaded in the background? Install instantly.
                File cachedApk = new File(getContext().getCacheDir(), "update.apk");
                String cached = getContext().getSharedPreferences("update", android.content.Context.MODE_PRIVATE)
                        .getString("cachedVersion", "");
                if (!version.isEmpty() && version.equals(cached) && cachedApk.exists() && cachedApk.length() > 0) {
                    Uri uri = FileProvider.getUriForFile(getContext(),
                            getContext().getPackageName() + ".fileprovider", cachedApk);
                    Intent install = new Intent(Intent.ACTION_VIEW);
                    install.setDataAndType(uri, "application/vnd.android.package-archive");
                    install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                            | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    getContext().startActivity(install);
                    call.resolve();
                    return;
                }
                // Resolve redirects + size first, then download in 4 parallel
                // ranged chunks (GitHub release downloads are slow single-stream).
                HttpURLConnection probe = (HttpURLConnection) new URL(url).openConnection();
                probe.setInstanceFollowRedirects(true);
                probe.setConnectTimeout(20000);
                probe.setReadTimeout(60000);
                probe.setRequestMethod("GET");
                probe.setRequestProperty("Range", "bytes=0-0");
                probe.connect();
                int code = probe.getResponseCode();
                String finalUrl = probe.getURL().toString();
                long total = -1;
                String range = probe.getHeaderField("Content-Range");
                if (range != null && range.contains("/")) {
                    try { total = Long.parseLong(range.substring(range.indexOf('/') + 1).trim()); } catch (Exception ignored) {}
                }
                if (total <= 0) total = probe.getContentLengthLong();
                probe.disconnect();
                if (code != HttpURLConnection.HTTP_OK && code != HttpURLConnection.HTTP_PARTIAL) {
                    call.reject("Download failed: HTTP " + code);
                    return;
                }
                File apk = new File(getContext().getCacheDir(), "update.apk");
                AtomicLong done = new AtomicLong(0);
                final long totalF = total;
                if (total > 1024 * 1024 && code == HttpURLConnection.HTTP_PARTIAL) {
                    int parts = 16;
                    long chunk = (total + parts - 1) / parts;
                    try (RandomAccessFile raf = new RandomAccessFile(apk, "rw")) { raf.setLength(total); }
                    Thread[] threads = new Thread[parts];
                    final Exception[] failure = new Exception[1];
                    for (int i = 0; i < parts; i++) {
                        final long start = i * chunk;
                        final long end = Math.min(total - 1, start + chunk - 1);
                        threads[i] = new Thread(() -> {
                            HttpURLConnection c = null;
                            try {
                                c = (HttpURLConnection) new URL(finalUrl).openConnection();
                                c.setConnectTimeout(20000);
                                c.setReadTimeout(60000);
                                c.setRequestProperty("Range", "bytes=" + start + "-" + end);
                                c.connect();
                                try (InputStream in = c.getInputStream();
                                     RandomAccessFile out = new RandomAccessFile(apk, "rw")) {
                                    out.seek(start);
                                    byte[] buf = new byte[262144];
                                    int n, lastPct = -1;
                                    while ((n = in.read(buf)) != -1) {
                                        out.write(buf, 0, n);
                                        long d = done.addAndGet(n);
                                        int pct = (int) (d * 100 / totalF);
                                        if (pct != lastPct) {
                                            lastPct = pct;
                                            JSObject ev = new JSObject();
                                            ev.put("percent", pct);
                                            notifyListeners("downloadProgress", ev);
                                        }
                                    }
                                }
                            } catch (Exception e) {
                                failure[0] = e;
                            } finally {
                                if (c != null) c.disconnect();
                            }
                        });
                        threads[i].start();
                    }
                    for (Thread t : threads) t.join();
                    if (failure[0] != null) throw failure[0];
                } else {
                    HttpURLConnection conn = (HttpURLConnection) new URL(finalUrl).openConnection();
                    conn.setConnectTimeout(20000);
                    conn.setReadTimeout(60000);
                    conn.connect();
                    try (InputStream in = conn.getInputStream();
                         FileOutputStream out = new FileOutputStream(apk)) {
                        byte[] buf = new byte[262144];
                        int n, lastPct = -1;
                        while ((n = in.read(buf)) != -1) {
                            out.write(buf, 0, n);
                            long d = done.addAndGet(n);
                            if (total > 0) {
                                int pct = (int) (d * 100 / total);
                                if (pct != lastPct) {
                                    lastPct = pct;
                                    JSObject ev = new JSObject();
                                    ev.put("percent", pct);
                                    notifyListeners("downloadProgress", ev);
                                }
                            }
                        }
                    } finally {
                        conn.disconnect();
                    }
                }
                Uri uri = FileProvider.getUriForFile(getContext(),
                        getContext().getPackageName() + ".fileprovider", apk);
                Intent install = new Intent(Intent.ACTION_VIEW);
                install.setDataAndType(uri, "application/vnd.android.package-archive");
                install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                        | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getContext().startActivity(install);
                call.resolve();
            } catch (Exception e) {
                call.reject("Update failed: " + e.getMessage());
            } finally {
                if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
            }
        }).start();
    }
}
