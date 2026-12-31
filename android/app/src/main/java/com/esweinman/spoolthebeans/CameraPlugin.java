package com.esweinman.spoolthebeans;

import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.media3.common.MediaItem;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.rtsp.RtspMediaSource;
import androidx.media3.exoplayer.hls.HlsMediaSource;
import androidx.media3.datasource.DefaultHttpDataSource;
import androidx.media3.exoplayer.source.MediaSource;
import androidx.media3.ui.PlayerView;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.*;
import java.net.ServerSocket;
import java.net.URI;
import java.net.InetAddress;
import java.net.Socket;
import java.security.SecureRandom;
import java.security.cert.X509Certificate;

import javax.net.SocketFactory;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSocketFactory;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

@CapacitorPlugin(name = "PrinterCamera")
public class CameraPlugin extends Plugin {
    private ExoPlayer player;
    private PlayerView playerView;

    // Printer uses a self-signed cert; trust it on the local network.
    private SocketFactory trustAllFactory() {
        try {
            TrustManager[] tm = new TrustManager[]{new X509TrustManager() {
                public void checkClientTrusted(X509Certificate[] c, String a) {}
                public void checkServerTrusted(X509Certificate[] c, String a) {}
                public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
            }};
            SSLContext ctx = SSLContext.getInstance("TLS");
            ctx.init(null, tm, new SecureRandom());
            final SSLSocketFactory ssl = ctx.getSocketFactory();
            return new SocketFactory() {
                public Socket createSocket() throws IOException { return ssl.createSocket(); }
                public Socket createSocket(String h, int p) throws IOException { return ssl.createSocket(h, p); }
                public Socket createSocket(String h, int p, InetAddress l, int lp) throws IOException { return ssl.createSocket(h, p, l, lp); }
                public Socket createSocket(InetAddress h, int p) throws IOException { return ssl.createSocket(h, p); }
                public Socket createSocket(InetAddress h, int p, InetAddress l, int lp) throws IOException { return ssl.createSocket(h, p, l, lp); }
            };
        } catch (Exception e) {
            return SSLSocketFactory.getDefault();
        }
    }

    @PluginMethod
    public void start(PluginCall call) {
        final String url = call.getString("url", "");
        final int x = call.getInt("x", 0), y = call.getInt("y", 0);
        final int w = call.getInt("width", 0), h = call.getInt("height", 0);
        getActivity().runOnUiThread(() -> {
            stopInternal();
            player = new ExoPlayer.Builder(getContext()).build();
            playerView = new PlayerView(getContext());
            playerView.setUseController(false);
            playerView.setPlayer(player);
            float density = getContext().getResources().getDisplayMetrics().density;
            FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(
                    (int) (w * density), (int) (h * density));
            lp.leftMargin = (int) (x * density);
            lp.topMargin = (int) (y * density);
            ViewGroup root = (ViewGroup) getBridge().getWebView().getParent();
            root.addView(playerView, lp);
            boolean tls = url.startsWith("rtsps://");
            String playUrl = url.replaceFirst("^rtsps://", "rtsp://");
            RtspMediaSource.Factory factory = new RtspMediaSource.Factory()
                    .setForceUseRtpTcp(true)
                    .setTimeoutMs(30000);
            if (tls) factory.setSocketFactory(trustAllFactory());
            MediaSource source = playUrl.contains(".m3u8")
                ? new HlsMediaSource.Factory(new DefaultHttpDataSource.Factory()).createMediaSource(MediaItem.fromUri(playUrl))
                : factory.createMediaSource(MediaItem.fromUri(playUrl));
            player.setMediaSource(source);
            player.addListener(new Player.Listener() {
                @Override
                public void onPlaybackStateChanged(int state) {
                    if (state == Player.STATE_READY) {
                        JSObject d = new JSObject();
                        d.put("message", "Live");
                        notifyListeners("cameraError", d);
                    }
                }
                @Override
                public void onPlayerError(PlaybackException error) {
                    JSObject data = new JSObject();
                    StringBuilder sb = new StringBuilder(String.valueOf(error.getMessage()));
                    Throwable c = error.getCause();
                    while (c != null) { sb.append(" | ").append(c); c = c.getCause(); }
                    data.put("message", sb.toString());
                    notifyListeners("cameraError", data);
                }
            });
            player.prepare();
            player.play();
            call.resolve();
        });
    }

    @PluginMethod
    public void move(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
            if (playerView != null && playerView.getLayoutParams() instanceof FrameLayout.LayoutParams) {
                float d = getActivity().getResources().getDisplayMetrics().density;
                FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) playerView.getLayoutParams();
                lp.leftMargin = Math.round(call.getInt("x", 0) * d);
                lp.topMargin = Math.round(call.getInt("y", 0) * d);
                lp.width = Math.round(call.getInt("width", 0) * d);
                lp.height = Math.round(call.getInt("height", 0) * d);
                playerView.setLayoutParams(lp);
            }
            } catch (Exception ignored) {}
            call.resolve();
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getActivity().runOnUiThread(() -> { stopInternal(); call.resolve(); });
    }

    private void stopInternal() {
        relayRun = false;
        if (relayServer != null) { try { relayServer.close(); } catch (Exception ignored) {} relayServer = null; }
        if (player != null) { player.stop(); player.release(); player = null; }
        if (playerView != null) {
            ViewGroup parent = (ViewGroup) playerView.getParent();
            if (parent != null) parent.removeView(playerView);
            playerView = null;
        }
    }

    private ServerSocket relayServer;
    private String relayUserInfo = "";
    private String digestRealm, digestNonce;
    private volatile String lastRequest;
    private OutputStream relaySout;
    private volatile boolean relayRun;

    private String startRelay(String url) {
        try {
            URI uri = URI.create(url);
            final String host = uri.getHost();
            final int port = uri.getPort() > 0 ? uri.getPort() : 322;
            final String userInfo = uri.getUserInfo() == null ? "" : uri.getUserInfo() + "@";
            final String path = uri.getPath();
            relayServer = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"));
            int localPort = relayServer.getLocalPort();
            relayRun = true;
            new Thread(() -> {
                while (relayRun) {
                    try {
                        Socket client = relayServer.accept();
                        new Thread(() -> handleRelay(client, host, port, localPort)).start();
                    } catch (IOException e) { break; }
                }
            }).start();
            relayUserInfo = userInfo;
            return "rtsp://127.0.0.1:" + localPort + path;
        } catch (Exception e) {
            return url;
        }
    }

    private void handleRelay(Socket client, String host, int port, int localPort) {
        try {
            SocketFactory f = trustAllFactory();
            Socket server = f.createSocket(host, port);
            InputStream cin = client.getInputStream();
            OutputStream cout = client.getOutputStream();
            InputStream sin = new BufferedInputStream(server.getInputStream());
            OutputStream sout = server.getOutputStream();
            relaySout = sout;
            // client -> server, rewriting local URI to printer URI in request line
            final InputStream cinB = new BufferedInputStream(cin);
            new Thread(() -> {
                try {
                    while (true) {
                        String req = readHeaders(cinB);
                        if (req == null) break;
                        req = req.replace("rtsp://127.0.0.1:" + localPort,
                                          "rtsps://" + host + ":" + port);
                        lastRequest = req;
                        JSObject d = new JSObject();
                        d.put("message", ">> " + req.split("\r\n")[0]);
                        notifyListeners("cameraError", d);
                        if (digestNonce != null && !req.contains("Authorization:"))
                            req = addDigest(req);
                        sout.write(req.getBytes("UTF-8")); sout.flush();
                    }
                } catch (IOException ignored) {}
            }).start();
            // server -> client, fixing SDP i= line
            while (true) {
                String headers = readHeaders(sin);
                if (headers == null) break;
                JSObject d2 = new JSObject();
                d2.put("message", "<< " + headers.split("\r\n")[0]);
                notifyListeners("cameraError", d2);
                if (headers.contains(" 401") && lastRequest != null) {
                    java.util.regex.Matcher m = java.util.regex.Pattern
                        .compile("realm=\"([^\"]*)\".*nonce=\"([^\"]*)\"", java.util.regex.Pattern.DOTALL)
                        .matcher(headers);
                    if (m.find()) {
                        digestRealm = m.group(1); digestNonce = m.group(2);
                        String retry = addDigest(lastRequest);
                        relaySout.write(retry.getBytes("UTF-8")); relaySout.flush();
                        continue;
                    }
                }
                int len = 0;
                for (String line : headers.split("\r\n")) {
                    if (line.toLowerCase().startsWith("content-length:"))
                        len = Integer.parseInt(line.substring(15).trim());
                }
                if (len > 0 && headers.toLowerCase().contains("application/sdp")) {
                    byte[] body = new byte[len];
                    int read = 0;
                    while (read < len) { int n = sin.read(body, read, len - read); if (n < 0) break; read += n; }
                    String sdp = new String(body, 0, read, "UTF-8");
                    sdp = sdp.replaceAll("(?m)^i=.*\r?\n", "");
                    sdp = sdp.replaceAll("(?m)^a=x-qt-text-inf:.*\r?\n", "");
                    byte[] fixed = sdp.getBytes("UTF-8");
                    headers = headers.replaceAll("(?i)Content-Length: \\d+", "Content-Length: " + fixed.length);
                    cout.write(headers.getBytes("UTF-8"));
                    cout.write(fixed);
                    cout.flush();
                } else {
                    cout.write(headers.getBytes("UTF-8"));
                    cout.flush();
                    if (len > 0) {
                        byte[] body = new byte[len]; int read = 0;
                        while (read < len) { int n = sin.read(body, read, len - read); if (n < 0) break; read += n; }
                        cout.write(body, 0, read); cout.flush();
                    }
                    if (headers.contains("PLAY") || headers.toLowerCase().contains("session:")) {
                        // after setup, stream raw interleaved data
                        byte[] buf = new byte[16384]; int n;
                        // only go raw once PLAY response seen: detect by Range/RTP-Info
                        if (headers.toLowerCase().contains("rtp-info") || (lastRequest != null && lastRequest.startsWith("PLAY"))) {
                            while ((n = sin.read(buf)) > 0) { cout.write(buf, 0, n); cout.flush(); }
                            break;
                        }
                    }
                }
            }
        } catch (Exception ignored) {}
    }

    private String addDigest(String req) {
        try {
            String[] parts = req.split(" ");
            String method = parts[0], uri = parts[1];
            String user = relayUserInfo, pass = "";
            if (user.endsWith("@")) user = user.substring(0, user.length() - 1);
            int colon = user.indexOf(':');
            if (colon >= 0) { pass = user.substring(colon + 1); user = user.substring(0, colon); }
            String ha1 = md5(user + ":" + digestRealm + ":" + pass);
            String ha2 = md5(method + ":" + uri);
            String response = md5(ha1 + ":" + digestNonce + ":" + ha2);
            String auth = "Authorization: Digest username=\"" + user + "\", realm=\""
                + digestRealm + "\", nonce=\"" + digestNonce + "\", uri=\"" + uri
                + "\", response=\"" + response + "\"\r\n";
            return req.replace("\r\n\r\n", "\r\n" + auth + "\r\n");
        } catch (Exception e) { return req; }
    }

    private String md5(String input) throws Exception {
        java.security.MessageDigest md = java.security.MessageDigest.getInstance("MD5");
        byte[] digest = md.digest(input.getBytes("UTF-8"));
        StringBuilder sb = new StringBuilder();
        for (byte b : digest) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    private String readHeaders(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        int matched = 0; int b;
        byte[] end = {'\r','\n','\r','\n'};
        while ((b = in.read()) >= 0) {
            out.write(b);
            if (b == end[matched]) { matched++; if (matched == 4) break; }
            else matched = (b == '\r') ? 1 : 0;
            if (out.size() > 65536) break;
        }
        if (out.size() == 0) return null;
        return out.toString("UTF-8");
    }
}
