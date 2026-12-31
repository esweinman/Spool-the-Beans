package com.esweinman.spoolthebeans;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import org.eclipse.paho.client.mqttv3.IMqttDeliveryToken;
import org.eclipse.paho.client.mqttv3.MqttCallback;
import org.eclipse.paho.client.mqttv3.MqttClient;
import org.eclipse.paho.client.mqttv3.MqttConnectOptions;
import org.eclipse.paho.client.mqttv3.MqttMessage;
import org.eclipse.paho.client.mqttv3.persist.MemoryPersistence;
import org.json.JSONObject;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Checks printer state in background; notifies on complete/error. */
public class PrintWatchWorker extends Worker {
    public PrintWatchWorker(@NonNull Context ctx, @NonNull WorkerParameters p) { super(ctx, p); }

    @NonNull @Override public Result doWork() {
        SharedPreferences prefs = getApplicationContext()
            .getSharedPreferences("printwatch", Context.MODE_PRIVATE);
        String ip = prefs.getString("ip", ""), serial = prefs.getString("serial", ""),
               code = prefs.getString("code", "");
        if (ip.isEmpty() || serial.isEmpty() || code.isEmpty()) return Result.success();
        MqttClient client = null;
        try {
            client = new MqttClient("ssl://" + ip + ":8883",
                "stb-watch-" + System.currentTimeMillis(), new MemoryPersistence());
            MqttConnectOptions o = new MqttConnectOptions();
            o.setUserName("bblp"); o.setPassword(code.toCharArray());
            o.setCleanSession(true); o.setConnectionTimeout(8);
            o.setSocketFactory(BambuMqttPlugin.trustAllSocketFactory());
            o.setSSLHostnameVerifier((h, s) -> true);
            AtomicReference<String> state = new AtomicReference<>(null);
            AtomicReference<String> file = new AtomicReference<>("");
            CountDownLatch latch = new CountDownLatch(1);
            client.setCallback(new MqttCallback() {
                public void connectionLost(Throwable c) {}
                public void messageArrived(String t, MqttMessage m) {
                    try {
                        JSONObject print = new JSONObject(new String(m.getPayload(), "UTF-8"))
                            .optJSONObject("print");
                        if (print != null && print.has("gcode_state")) {
                            state.set(print.optString("gcode_state", ""));
                            file.set(print.optString("subtask_name", ""));
                            latch.countDown();
                        }
                    } catch (Exception ignored) {}
                }
                public void deliveryComplete(IMqttDeliveryToken t) {}
            });
            client.connect(o);
            client.subscribe("device/" + serial + "/report", 0);
            String push = "{\"pushing\":{\"sequence_id\":\"1\",\"command\":\"pushall\",\"version\":1,\"push_target\":1}}";
            client.publish("device/" + serial + "/request", new MqttMessage(push.getBytes("UTF-8")));
            latch.await(12, TimeUnit.SECONDS);
            String now = state.get();
            if (now == null) return Result.success();
            String last = prefs.getString("lastState", "");
            prefs.edit().putString("lastState", now).apply();
            if (!now.equals(last)) {
                if ("FINISH".equals(now))
                    notify("Print complete", file.get().isEmpty() ? "Your print is done." : file.get() + " is done.");
                else if ("FAILED".equals(now))
                    notify("Print failed", "The printer reported a failed print.");
                else if ("PAUSE".equals(now) && "RUNNING".equals(last))
                    notify("Print paused", "The printer paused — check for an error.");
            }
            return Result.success();
        } catch (Exception e) {
            return Result.success();
        } finally {
            try { if (client != null && client.isConnected()) client.disconnect(); } catch (Exception ignored) {}
        }
    }

    private void notify(String title, String text) {
        Context ctx = getApplicationContext();
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel("prints", "Print status",
                NotificationManager.IMPORTANCE_HIGH);
            ch.setShowBadge(true);
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 2, open,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        nm.notify(1002, new NotificationCompat.Builder(ctx, "prints")
            .setSmallIcon(android.R.drawable.stat_sys_download_done)
            .setContentTitle(title).setContentText(text)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pi).setAutoCancel(true).build());
    }
}
