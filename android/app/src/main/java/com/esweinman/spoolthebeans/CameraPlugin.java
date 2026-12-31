package com.esweinman.spoolthebeans;

import android.view.ViewGroup;
import android.widget.FrameLayout;

import androidx.media3.common.MediaItem;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.rtsp.RtspMediaSource;
import androidx.media3.ui.PlayerView;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.IOException;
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
            RtspMediaSource source = new RtspMediaSource.Factory()
                    .setSocketFactory(trustAllFactory())
                    .setForceUseRtpTcp(true)
                    .createMediaSource(MediaItem.fromUri(url));
            player.setMediaSource(source);
            player.addListener(new Player.Listener() {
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
    public void stop(PluginCall call) {
        getActivity().runOnUiThread(() -> { stopInternal(); call.resolve(); });
    }

    private void stopInternal() {
        if (player != null) { player.stop(); player.release(); player = null; }
        if (playerView != null) {
            ViewGroup parent = (ViewGroup) playerView.getParent();
            if (parent != null) parent.removeView(playerView);
            playerView = null;
        }
    }
}
