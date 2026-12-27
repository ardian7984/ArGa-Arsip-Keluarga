package id.arga.arsipkeluarga;

import android.content.Context;
import android.content.SharedPreferences;

import androidx.annotation.NonNull;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ExistingWorkPolicy;
import androidx.work.OneTimeWorkRequest;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.concurrent.TimeUnit;

public class ReminderWorker extends Worker {
    private static final String PERIODIC_WORK = "arga-reminder-daily";
    private static final String IMMEDIATE_WORK = "arga-reminder-now";

    public ReminderWorker(@NonNull Context context, @NonNull WorkerParameters params) {
        super(context, params);
    }

    public static void ensureDailyWork(Context context) {
        PeriodicWorkRequest request = new PeriodicWorkRequest.Builder(ReminderWorker.class, 1, TimeUnit.DAYS).build();
        WorkManager.getInstance(context).enqueueUniquePeriodicWork(
            PERIODIC_WORK,
            ExistingPeriodicWorkPolicy.KEEP,
            request
        );
    }

    public static void enqueueImmediate(Context context) {
        OneTimeWorkRequest request = new OneTimeWorkRequest.Builder(ReminderWorker.class).build();
        WorkManager.getInstance(context).enqueueUniqueWork(IMMEDIATE_WORK, ExistingWorkPolicy.REPLACE, request);
    }

    @NonNull
    @Override
    public Result doWork() {
        Context context = getApplicationContext();
        ReminderHelper.ensureChannel(context);
        SharedPreferences prefs = context.getSharedPreferences(ReminderHelper.PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(ReminderHelper.KEY_SNAPSHOT, "");
        if (raw == null || raw.isEmpty()) return Result.success();
        try {
            JSONObject snapshot = new JSONObject(raw);
            if (!snapshot.optBoolean("enabled", false)) return Result.success();
            JSONArray items = snapshot.optJSONArray("items");
            if (items == null) return Result.success();
            JSONObject notified = new JSONObject();
            String notifiedRaw = prefs.getString(ReminderHelper.KEY_NOTIFIED, "");
            if (notifiedRaw != null && !notifiedRaw.isEmpty()) {
                try {
                    notified = new JSONObject(notifiedRaw);
                } catch (Exception ignored) {
                    notified = new JSONObject();
                }
            }
            boolean changed = false;
            for (int i = 0; i < items.length(); i++) {
                JSONObject item = items.optJSONObject(i);
                if (item == null) continue;
                String id = item.optString("id", "");
                String stage = item.optString("stage", "");
                if (id.isEmpty() || stage.isEmpty()) continue;
                if (stage.equals(notified.optString(id, ""))) continue;
                String title = item.optString("title", "ArGa - Pengingat Dokumen");
                String body = item.optString("body", "");
                int notificationId = Math.abs((id + "|" + stage).hashCode());
                if (notificationId == 0) notificationId = 1;
                ReminderHelper.notify(context, notificationId, title, body, id);
                notified.put(id, stage);
                changed = true;
            }
            if (changed) prefs.edit().putString(ReminderHelper.KEY_NOTIFIED, notified.toString()).apply();
        } catch (Exception ignored) {
            // Snapshot rusak: lewati pemeriksaan.
        }
        return Result.success();
    }
}
