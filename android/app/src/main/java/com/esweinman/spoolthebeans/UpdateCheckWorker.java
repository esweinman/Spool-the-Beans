package com.esweinman.spoolthebeans;

import android.content.Context;
import android.content.pm.PackageInfo;

import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/** Background update check so the icon badge appears without opening the app. */
public class UpdateCheckWorker extends Worker {
    public UpdateCheckWorker(@NonNull Context ctx, @NonNull WorkerParameters params) {
        super(ctx, params);
    }

    @NonNull
    @Override
    public Result doWork() {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(
                    "https://api.github.com/repos/esweinman/Spool-the-Beans/releases/latest").openConnection();
            conn.setRequestProperty("Accept", "application/vnd.github+json");
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(15000);
            if (conn.getResponseCode() != 200) return Result.retry();
            StringBuilder sb = new StringBuilder();
            try (BufferedReader r = new BufferedReader(new InputStreamReader(conn.getInputStream()))) {
                String line;
                while ((line = r.readLine()) != null) sb.append(line);
            }
            JSONObject rel = new JSONObject(sb.toString());
            String latest = rel.optString("tag_name", "").replaceFirst("^v", "");
            PackageInfo pi = getApplicationContext().getPackageManager()
                    .getPackageInfo(getApplicationContext().getPackageName(), 0);
            String current = pi.versionName == null ? "0" : pi.versionName;
            if (!latest.isEmpty() && isNewer(latest, current)) {
                preDownload(rel, latest);
                UpdateNotifier.show(getApplicationContext(), latest);
            } else {
                UpdateNotifier.clear(getApplicationContext());
            }
            return Result.success();
        } catch (Exception e) {
            return Result.retry();
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    /** Download the APK now so tapping Update installs instantly. */
    private void preDownload(JSONObject rel, String version) {
        try {
            String cached = getApplicationContext()
                    .getSharedPreferences("update", Context.MODE_PRIVATE)
                    .getString("cachedVersion", "");
            File apk = new File(getApplicationContext().getCacheDir(), "update.apk");
            if (version.equals(cached) && apk.exists() && apk.length() > 0) return;
            JSONArray assets = rel.optJSONArray("assets");
            String url = null;
            if (assets != null) {
                for (int i = 0; i < assets.length(); i++) {
                    JSONObject a = assets.optJSONObject(i);
                    if (a != null && a.optString("name", "").endsWith(".apk")) {
                        url = a.optString("browser_download_url", null);
                        break;
                    }
                }
            }
            if (url == null) return;
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setInstanceFollowRedirects(true);
            c.setConnectTimeout(20000);
            c.setReadTimeout(120000);
            c.connect();
            if (c.getResponseCode() != 200) { c.disconnect(); return; }
            File tmp = new File(getApplicationContext().getCacheDir(), "update.tmp");
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(tmp)) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) != -1) out.write(buf, 0, n);
            }
            c.disconnect();
            if (tmp.renameTo(apk)) {
                getApplicationContext().getSharedPreferences("update", Context.MODE_PRIVATE)
                        .edit().putString("cachedVersion", version).apply();
            }
        } catch (Exception ignored) {
            // Pre-download is best-effort; the popup download still works.
        }
    }

    static boolean isNewer(String a, String b) {
        String[] pa = a.split("\\."), pb = b.split("\\.");
        for (int i = 0; i < Math.max(pa.length, pb.length); i++) {
            int x = i < pa.length ? parse(pa[i]) : 0;
            int y = i < pb.length ? parse(pb[i]) : 0;
            if (x != y) return x > y;
        }
        return false;
    }

    static int parse(String s) {
        try { return Integer.parseInt(s.replaceAll("[^0-9].*$", "")); } catch (Exception e) { return 0; }
    }
}
