package id.arga.arsipkeluarga;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

public final class ReminderHelper {
    public static final String CHANNEL_ID = "arga_reminders";
    public static final String ACTION_OPEN_DOC = "id.arga.arsipkeluarga.action.OPEN_DOC";
    public static final String EXTRA_DOC_ID = "arga_doc_id";
    public static final String PREFS_NAME = "arga_reminders_native";
    public static final String KEY_SNAPSHOT = "snapshot";
    public static final String KEY_NOTIFIED = "notified";

    private ReminderHelper() {}

    public static void ensureChannel(Context context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            if (manager == null) return;
            if (manager.getNotificationChannel(CHANNEL_ID) != null) return;
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                context.getString(R.string.notification_channel_name),
                NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription(context.getString(R.string.notification_channel_desc));
            manager.createNotificationChannel(channel);
        }
    }

    public static boolean canPostNotifications(Context context) {
        return NotificationManagerCompat.from(context).areNotificationsEnabled();
    }

    public static void notify(Context context, int id, String title, String body, String docId) {
        ensureChannel(context);
        if (!canPostNotifications(context)) return;
        Intent intent = new Intent(context, MainActivity.class);
        intent.setAction(ACTION_OPEN_DOC);
        intent.putExtra(EXTRA_DOC_ID, docId == null ? "" : docId);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context,
            id,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_bell)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .setPriority(NotificationCompat.PRIORITY_HIGH);
        try {
            NotificationManagerCompat.from(context).notify(id, builder.build());
        } catch (SecurityException ignored) {
            // Izin notifikasi belum diberikan.
        }
    }
}
