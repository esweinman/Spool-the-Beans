package com.esweinman.spoolthebeans;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.eclipse.paho.client.mqttv3.IMqttDeliveryToken;
import org.eclipse.paho.client.mqttv3.MqttCallback;
import org.eclipse.paho.client.mqttv3.MqttClient;
import org.eclipse.paho.client.mqttv3.MqttConnectOptions;
import org.eclipse.paho.client.mqttv3.MqttMessage;
import org.eclipse.paho.client.mqttv3.persist.MemoryPersistence;
import org.json.JSONObject;

import java.security.SecureRandom;
import java.security.cert.X509Certificate;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSocketFactory;
import javax.net.ssl.TrustManager;
import javax.net.ssl.X509TrustManager;

/**
 * Read-only LAN connection to a Bambu Lab printer.
 * Connects to the printer's MQTT broker (TLS, port 8883, user "bblp",
 * password = LAN access code), subscribes to device/{serial}/report,
 * requests a full status push, and returns the first report that
 * contains AMS data. It never sends print/control commands.
 *
 * The printer presents a self-signed certificate, so the TLS trust
 * manager accepts it; authentication is the LAN access code, and this
 * only ever talks to the IP Evan entered in Settings on his own network.
 */
@CapacitorPlugin(name = "BambuMqtt")
public class BambuMqttPlugin extends Plugin {

    @PluginMethod
    public void readReport(PluginCall call) {
        String ip = call.getString("ip", "");
        String serial = call.getString("serial", "");
        String accessCode = call.getString("accessCode", "");
        int timeoutMs = call.getInt("timeoutMs", 12000);
        if (ip.isEmpty() || serial.isEmpty() || accessCode.isEmpty()) {
            call.reject("Printer IP, serial, and access code are required");
            return;
        }
        getContext().getSharedPreferences("printwatch", android.content.Context.MODE_PRIVATE)
            .edit().putString("ip", ip).putString("serial", serial).putString("code", accessCode).apply();
        new Thread(() -> {
            MqttClient client = null;
            try {
                String broker = "ssl://" + ip + ":8883";
                String clientId = "spoolthebeans-" + System.currentTimeMillis();
                client = new MqttClient(broker, clientId, new MemoryPersistence());

                MqttConnectOptions options = new MqttConnectOptions();
                options.setUserName("bblp");
                options.setPassword(accessCode.toCharArray());
                options.setCleanSession(true);
                options.setConnectionTimeout(8);
                options.setSocketFactory(trustAllSocketFactory());
                options.setSSLHostnameVerifier((hostname, session) -> true);

                AtomicReference<String> bestReport = new AtomicReference<>(null);
                CountDownLatch latch = new CountDownLatch(1);

                client.setCallback(new MqttCallback() {
                    @Override
                    public void connectionLost(Throwable cause) {}

                    @Override
                    public void messageArrived(String topic, MqttMessage message) {
                        try {
                            String payload = new String(message.getPayload(), "UTF-8");
                            JSONObject json = new JSONObject(payload);
                            JSONObject print = json.optJSONObject("print");
                            if (print == null) return;
                            // Prefer a report that includes AMS tray data.
                            if (print.has("ams")) {
                                bestReport.set(payload);
                                latch.countDown();
                            } else if (bestReport.get() == null) {
                                bestReport.set(payload);
                            }
                        } catch (Exception ignored) {}
                    }

                    @Override
                    public void deliveryComplete(IMqttDeliveryToken token) {}
                });

                client.connect(options);
                client.subscribe("device/" + serial + "/report", 0);

                // Ask the printer for a full status push (read-only request).
                String pushAll = "{\"pushing\":{\"sequence_id\":\"1\",\"command\":\"pushall\",\"version\":1,\"push_target\":1}}";
                client.publish("device/" + serial + "/request", new MqttMessage(pushAll.getBytes("UTF-8")));

                latch.await(timeoutMs, TimeUnit.MILLISECONDS);
                String report = bestReport.get();
                if (report == null) {
                    call.reject("Connected, but the printer sent no status report in time");
                } else {
                    JSObject result = new JSObject();
                    result.put("report", report);
                    call.resolve(result);
                }
            } catch (Exception e) {
                call.reject(e.getMessage() != null ? e.getMessage() : e.toString());
            } finally {
                try {
                    if (client != null && client.isConnected()) client.disconnect();
                    if (client != null) client.close();
                } catch (Exception ignored) {}
            }
        }).start();
    }

    static SSLSocketFactory trustAllSocketFactory() throws Exception {
        TrustManager[] trustAll = new TrustManager[]{new X509TrustManager() {
            public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
            public void checkClientTrusted(X509Certificate[] certs, String authType) {}
            public void checkServerTrusted(X509Certificate[] certs, String authType) {}
        }};
        SSLContext context = SSLContext.getInstance("TLS");
        context.init(null, trustAll, new SecureRandom());
        return context.getSocketFactory();
    }
}
