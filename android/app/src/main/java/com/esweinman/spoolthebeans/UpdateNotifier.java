package com.esweinman.spoolthebeans;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import androidx.core.app.NotificationCompat;

/** Posts/clears the "update available" notification (drives the icon badge). */
public class UpdateNotifier {
    static final String CHANNEL = "updates";
    static final int ID = 1001;

    public static void show(Context ctx, String version) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "App updates", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setShowBadge(true);
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, CHANNEL)
                .setSmallIcon(android.R.drawable.stat_sys_download_done)
                .setContentTitle("Spool the Beans! update")
                .setContentText("Version " + version + " is ready.")
                .setNumber(1)
                .setContentIntent(pi)
                .setAutoCancel(true);
        nm.notify(ID, b.build());
    }

    public static void showDownload(Context ctx, String name, android.net.Uri uri) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel("downloads", "Downloads", NotificationManager.IMPORTANCE_HIGH);
            nm.createNotificationChannel(ch);
        }
        // Open Downloads folder (stb_3mf is inside); file-view intents fail on Samsung
        Intent open = new Intent(android.app.DownloadManager.ACTION_VIEW_DOWNLOADS);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        PendingIntent pi = PendingIntent.getActivity(ctx, 7, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, "downloads")
                .setSmallIcon(android.R.drawable.stat_sys_download_done)
                .setContentTitle("Download complete")
                .setContentText(name + " \u2014 Downloads/stb_3mf. Tap to open Downloads.")
                .setContentIntent(pi)
                .setAutoCancel(true);
        nm.notify(1003, b.build());
    }

    public static void clear(Context ctx) {
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(ID);
    }
}
