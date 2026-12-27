package id.arga.arsipkeluarga;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.annotation.NonNull;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.fragment.app.FragmentActivity;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends FragmentActivity {
    private static final String START_URL = "https://appassets.androidplatform.net/assets/www/index.html";
    private static final int FILE_CHOOSER_REQUEST = 1001;
    private static final int NOTIFICATION_PERMISSION_REQUEST = 1002;
    private static final int CAMERA_PERMISSION_REQUEST = 1003;

    private WebView webView;
    private ValueCallback<Uri[]> fileCallback;
    private String pendingTokenJs;
    private String pendingShortcutJs;
    private String pendingOpenDocJs;
    private PermissionRequest pendingWebPermission;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ReminderHelper.ensureChannel(this);
        ReminderWorker.ensureDailyWork(this);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setSupportMultipleWindows(false);
        settings.setUserAgentString(settings.getUserAgentString() + " ArGaAndroid/1.0");

        final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
            .build();

        webView.addJavascriptInterface(new Bridge(), "ArGaAndroid");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() == null ? "" : uri.getScheme();
                String host = uri.getHost() == null ? "" : uri.getHost();
                if ("https".equals(scheme) && "appassets.androidplatform.net".equals(host)) return false;
                if ("blob".equals(scheme)) return false;
                if ("http".equals(scheme) || "https".equals(scheme) || "mailto".equals(scheme) || "tel".equals(scheme)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (ActivityNotFoundException ignored) {
                        // Tidak ada aplikasi yang bisa membuka tautan tersebut.
                    }
                    return true;
                }
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (pendingTokenJs != null) {
                    String js = pendingTokenJs;
                    pendingTokenJs = null;
                    view.evaluateJavascript(js, null);
                }
                if (pendingShortcutJs != null) {
                    String js = pendingShortcutJs;
                    pendingShortcutJs = null;
                    view.evaluateJavascript(js, null);
                }
                if (pendingOpenDocJs != null) {
                    String js = pendingOpenDocJs;
                    pendingOpenDocJs = null;
                    view.evaluateJavascript(js, null);
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    boolean wantsVideo = false;
                    for (String resource : request.getResources()) {
                        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)) wantsVideo = true;
                    }
                    if (!wantsVideo) {
                        request.deny();
                        return;
                    }
                    if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.CAMERA)
                        == PackageManager.PERMISSION_GRANTED) {
                        request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                        return;
                    }
                    pendingWebPermission = request;
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, CAMERA_PERMISSION_REQUEST);
                });
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "application/pdf"});
                intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(intent, FILE_CHOOSER_REQUEST);
                } catch (ActivityNotFoundException error) {
                    fileCallback = null;
                    return false;
                }
                return true;
            }
        });

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(START_URL);
        }
        handleOAuthIntent(getIntent());
        handleShortcutIntent(getIntent());
        handleOpenDocIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleOAuthIntent(intent);
        handleShortcutIntent(intent);
        handleOpenDocIntent(intent);
    }

    private void handleOpenDocIntent(Intent intent) {
        if (intent == null) return;
        String docId = intent.getStringExtra(ReminderHelper.EXTRA_DOC_ID);
        if (docId == null || docId.isEmpty()) return;
        intent.removeExtra(ReminderHelper.EXTRA_DOC_ID);
        intent.setAction(null);
        try {
            String js = "window.__argaOpenDoc && window.__argaOpenDoc(" + JSONObject.quote(docId) + ")";
            if (webView != null && webView.getUrl() != null) {
                webView.evaluateJavascript(js, null);
            } else {
                pendingOpenDocJs = js;
            }
        } catch (Exception ignored) {
            // Gagal mengirim id dokumen dari notifikasi.
        }
    }

    private void handleShortcutIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (action == null) return;
        String shortcut = null;
        if ("id.arga.arsipkeluarga.action.ADD_DOCUMENT".equals(action)) {
            shortcut = "add";
        } else if ("id.arga.arsipkeluarga.action.SHOW_ALL".equals(action)) {
            shortcut = "all";
        } else if ("id.arga.arsipkeluarga.action.REMINDERS".equals(action)) {
            shortcut = "reminders";
        }
        if (shortcut == null) return;
        intent.setAction(null);
        try {
            String js = "window.__argaShortcut && window.__argaShortcut("
                + JSONObject.quote(shortcut) + ")";
            if (webView != null && webView.getUrl() != null) {
                webView.evaluateJavascript(js, null);
            } else {
                pendingShortcutJs = js;
            }
        } catch (Exception ignored) {
            // Gagal mengirim pintasan ke halaman.
        }
    }

    private void handleOAuthIntent(Intent intent) {
        if (intent == null) return;
        Uri data = intent.getData();
        if (data == null) return;
        if (!"id.arga.arsipkeluarga".equals(data.getScheme()) || !"oauth".equals(data.getHost())) return;
        String token = data.getQueryParameter("access_token");
        if (token == null || token.isEmpty()) return;
        long expiresIn = 3600;
        String expires = data.getQueryParameter("expires_in");
        if (expires != null && !expires.isEmpty()) {
            try {
                expiresIn = Long.parseLong(expires);
            } catch (NumberFormatException ignored) {
                expiresIn = 3600;
            }
        }
        try {
            JSONObject payload = new JSONObject();
            payload.put("accessToken", token);
            payload.put("expiresIn", expiresIn);
            String js = "window.__argaReceiveDriveToken && window.__argaReceiveDriveToken(" + payload.toString() + ")";
            if (webView != null && webView.getUrl() != null) {
                webView.evaluateJavascript(js, null);
            } else {
                pendingTokenJs = js;
            }
        } catch (Exception ignored) {
            // Payload token tidak valid.
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_CHOOSER_REQUEST) {
            if (fileCallback == null) return;
            Uri[] results = null;
            if (resultCode == Activity.RESULT_OK && data != null) {
                ClipData clip = data.getClipData();
                if (clip != null && clip.getItemCount() > 0) {
                    results = new Uri[clip.getItemCount()];
                    for (int i = 0; i < clip.getItemCount(); i++) {
                        results[i] = clip.getItemAt(i).getUri();
                    }
                } else if (data.getData() != null) {
                    results = new Uri[]{data.getData()};
                }
            }
            fileCallback.onReceiveValue(results);
            fileCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == NOTIFICATION_PERMISSION_REQUEST) {
            boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            deliverNotifyPermission(granted);
            return;
        }
        if (requestCode == CAMERA_PERMISSION_REQUEST) {
            PermissionRequest request = pendingWebPermission;
            pendingWebPermission = null;
            if (request != null) {
                boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
                if (granted) request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                else request.deny();
            }
        }
    }

    private void deliverNotifyPermission(boolean granted) {
        try {
            String js = "window.__argaNotifyPermission && window.__argaNotifyPermission("
                + (granted ? "true" : "false") + ")";
            if (webView != null) {
                webView.post(() -> webView.evaluateJavascript(js, null));
            }
        } catch (Exception ignored) {
            // Gagal mengirim status izin ke halaman.
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        super.onBackPressed();
    }

    private class Bridge {
        @JavascriptInterface
        public String notificationPermissionStatus() {
            if (Build.VERSION.SDK_INT >= 33) {
                return ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.POST_NOTIFICATIONS)
                    == PackageManager.PERMISSION_GRANTED ? "granted" : "default";
            }
            return ReminderHelper.canPostNotifications(MainActivity.this) ? "granted" : "denied";
        }

        @JavascriptInterface
        public void requestNotificationPermission() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33) {
                    if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.POST_NOTIFICATIONS)
                        == PackageManager.PERMISSION_GRANTED) {
                        deliverNotifyPermission(true);
                        return;
                    }
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFICATION_PERMISSION_REQUEST);
                } else {
                    deliverNotifyPermission(ReminderHelper.canPostNotifications(MainActivity.this));
                }
            });
        }

        @JavascriptInterface
        public String getReminderNotified() {
            SharedPreferences prefs = getSharedPreferences(ReminderHelper.PREFS_NAME, MODE_PRIVATE);
            return prefs.getString(ReminderHelper.KEY_NOTIFIED, "");
        }

        @JavascriptInterface
        public void resetReminderNotified() {
            SharedPreferences prefs = getSharedPreferences(ReminderHelper.PREFS_NAME, MODE_PRIVATE);
            prefs.edit().putString(ReminderHelper.KEY_NOTIFIED, "").apply();
            String raw = prefs.getString(ReminderHelper.KEY_SNAPSHOT, "");
            if (raw != null && !raw.isEmpty()) ReminderWorker.enqueueImmediate(getApplicationContext());
        }

        @JavascriptInterface
        public void saveReminderSnapshot(String json) {
            SharedPreferences prefs = getSharedPreferences(ReminderHelper.PREFS_NAME, MODE_PRIVATE);
            String previous = prefs.getString(ReminderHelper.KEY_SNAPSHOT, "");
            prefs.edit().putString(ReminderHelper.KEY_SNAPSHOT, json).apply();
            ReminderWorker.ensureDailyWork(getApplicationContext());
            if (!json.equals(previous)) ReminderWorker.enqueueImmediate(getApplicationContext());
        }

        @JavascriptInterface
        public void showTestNotification() {
            ReminderHelper.ensureChannel(MainActivity.this);
            ReminderHelper.notify(
                MainActivity.this,
                999001,
                "ArGa - Uji Notifikasi",
                "Notifikasi pengingat berjalan. Dokumen yang mendekati masa habis akan diingatkan di sini.",
                ""
            );
        }

        @JavascriptInterface
        public String getVersionName() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                return info.versionName == null ? "" : info.versionName;
            } catch (Exception error) {
                return "";
            }
        }

        @JavascriptInterface
        public long getVersionCode() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                return info.getLongVersionCode();
            } catch (Exception error) {
                return 0;
            }
        }

        @JavascriptInterface
        public boolean biometricAvailable() {
            try {
                int result = BiometricManager.from(MainActivity.this)
                    .canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK
                        | BiometricManager.Authenticators.DEVICE_CREDENTIAL);
                return result == BiometricManager.BIOMETRIC_SUCCESS;
            } catch (Exception error) {
                return false;
            }
        }

        @JavascriptInterface
        public void biometricAuthenticate(final String purpose) {
            runOnUiThread(() -> {
                try {
                    BiometricPrompt prompt = new BiometricPrompt(MainActivity.this,
                        ContextCompat.getMainExecutor(MainActivity.this),
                        new BiometricPrompt.AuthenticationCallback() {
                            @Override
                            public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult result) {
                                deliverBiometric(true, purpose);
                            }

                            @Override
                            public void onAuthenticationError(int errorCode, CharSequence errString) {
                                deliverBiometric(false, purpose);
                            }
                        });
                    BiometricPrompt.PromptInfo info = new BiometricPrompt.PromptInfo.Builder()
                        .setTitle("Buka ArGa")
                        .setSubtitle("Verifikasi untuk membuka arsip keluarga")
                        .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK
                            | BiometricManager.Authenticators.DEVICE_CREDENTIAL)
                        .build();
                    prompt.authenticate(info);
                } catch (Exception error) {
                    deliverBiometric(false, purpose);
                }
            });
        }

        @JavascriptInterface
        public void startGoogleAuth(final String url) {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(intent);
                } catch (Exception ignored) {
                    // Browser tidak tersedia.
                }
            });
        }

        @JavascriptInterface
        public void openFile(final String name, final String mime, final String base64) {
            runOnUiThread(() -> {
                try {
                    File dir = new File(getCacheDir(), "shared");
                    if (!dir.exists()) dir.mkdirs();
                    String safe = safeName(name, "dokumen");
                    File file = new File(dir, safe);
                    byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                    try (FileOutputStream out = new FileOutputStream(file)) {
                        out.write(bytes);
                    }
                    Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".files", file);
                    Intent intent = new Intent(Intent.ACTION_VIEW);
                    intent.setDataAndType(uri, mime == null || mime.isEmpty() ? "application/octet-stream" : mime);
                    intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(intent, "Buka dengan"));
                } catch (Exception ignored) {
                    // Gagal membuka berkas di aplikasi lain.
                }
            });
        }

        @JavascriptInterface
        public void saveFile(String name, String mime, String base64) {            try {
                String safe = safeName(name, "berkas");
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safe);
                values.put(MediaStore.Downloads.MIME_TYPE, mime == null || mime.isEmpty() ? "application/octet-stream" : mime);
                Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri == null) return;
                try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                    if (out != null) out.write(bytes);
                }
            } catch (Exception ignored) {
                // Penyimpanan tidak tersedia.
            }
        }
    }

    private void deliverBiometric(boolean success, String purpose) {
        try {
            String js = "window.__argaBiometricResult && window.__argaBiometricResult("
                + (success ? "true" : "false") + ","
                + JSONObject.quote(purpose == null ? "" : purpose) + ")";
            if (webView != null) {
                webView.post(() -> webView.evaluateJavascript(js, null));
            }
        } catch (Exception ignored) {
            // Gagal mengirim hasil biometrik ke halaman.
        }
    }

    private static String safeName(String name, String fallback) {
        if (name == null || name.trim().isEmpty()) return fallback;
        return name.replaceAll("[^\\w .-]", "_");
    }
}
