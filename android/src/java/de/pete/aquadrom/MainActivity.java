package de.pete.aquadrom;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayOutputStream;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import android.os.Build;
import android.os.Bundle;
import android.view.InputDevice;
import android.view.InputEvent;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net";
  static final String START = "https://" + HOST + "/www/index.html";
  static final int REQ_FILE = 77;
  ValueCallback<Uri[]> fileCb;
  WebView web;
  static String mime(String p) {
    p = p.toLowerCase(Locale.US);
    if (p.endsWith(".html")) return "text/html";
    if (p.endsWith(".js") || p.endsWith(".mjs")) return "application/javascript";
    if (p.endsWith(".json") || p.endsWith(".webmanifest")) return "application/json";
    if (p.endsWith(".css")) return "text/css";
    if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
    if (p.endsWith(".png")) return "image/png";
    if (p.endsWith(".webp")) return "image/webp";
    if (p.endsWith(".svg")) return "image/svg+xml";
    if (p.endsWith(".ttf")) return "font/ttf";
    if (p.endsWith(".woff2")) return "font/woff2";
    if (p.endsWith(".mp3")) return "audio/mpeg";
    if (p.endsWith(".ogg")) return "audio/ogg";
    if (p.endsWith(".mp4")) return "video/mp4";
    return "application/octet-stream";
  }
  WebResourceResponse serve(Uri u) {
    String path = u.getPath();
    if (!HOST.equals(u.getHost()) || path == null || !path.startsWith("/www/") || path.contains("..")) return null;
    String a = path.substring(1); String m = mime(a);
    String enc = (m.startsWith("text/") || m.endsWith("javascript") || m.endsWith("json") || m.endsWith("svg+xml")) ? "utf-8" : null;
    Map<String, String> h = new HashMap<String, String>();
    h.put("Access-Control-Allow-Origin", "*"); h.put("Cache-Control", "no-cache");
    try {
      InputStream in = getAssets().open(a);
      ByteArrayOutputStream bo = new ByteArrayOutputStream(); byte[] buf = new byte[65536]; int n;
      while ((n = in.read(buf)) > 0) bo.write(buf, 0, n); in.close();
      return new WebResourceResponse(m, enc, 200, "OK", h, new ByteArrayInputStream(bo.toByteArray()));
    } catch (Exception e) {
      return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
    }
  }
  final PadNative pad = new PadNative();

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(true);
    s.setAllowFileAccessFromFileURLs(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setMediaPlaybackRequiresUserGesture(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (fileCb != null) fileCb.onReceiveValue(null);
        fileCb = cb;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "video/*"});
        try { startActivityForResult(Intent.createChooser(i, "Bild oder Video wählen"), REQ_FILE); }
        catch (Exception e) { fileCb = null; return false; }
        return true;
      }
    });
    web.setFocusable(true);
    web.setFocusableInTouchMode(true);
    web.addJavascriptInterface(pad, "AquaPad");
    setContentView(web);
    web.requestFocus();
    hideBars();
    if (b != null) web.restoreState(b); else web.loadUrl(START);
  }
  void hideBars() {
    web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
  }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) { hideBars(); web.requestFocus(); } }
  @Override protected void onPause() { super.onPause(); web.evaluateJavascript("window.saveGame&&saveGame(true)", null); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); web.requestFocus(); }
  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
  @Override protected void onActivityResult(int req, int res, Intent data) {
    if (req != REQ_FILE) { super.onActivityResult(req, res, data); return; }
    if (fileCb == null) return;
    Uri[] out = null;
    if (res == RESULT_OK && data != null && data.getData() != null) out = new Uri[]{data.getData()};
    fileCb.onReceiveValue(out); fileCb = null;
  }
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.goBack&&window.goBack()", new android.webkit.ValueCallback<String>() { public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); } });
  }

  static boolean isPad(InputEvent e) {
    InputDevice d = e.getDevice();
    if (d == null) {
      int s = e.getSource();
      return (s & (InputDevice.SOURCE_GAMEPAD | InputDevice.SOURCE_JOYSTICK)) != 0;
    }
    int s = d.getSources();
    if ((s & (InputDevice.SOURCE_GAMEPAD | InputDevice.SOURCE_JOYSTICK)) == 0) return false;
    String n = d.getName();
    return n == null || !n.toLowerCase().contains("virtual");
  }

  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    if (isPad(e) && e.getKeyCode() != KeyEvent.KEYCODE_BACK && e.getKeyCode() != KeyEvent.KEYCODE_VOLUME_UP && e.getKeyCode() != KeyEvent.KEYCODE_VOLUME_DOWN) {
      pad.onKey(e);
      return true;
    }
    return super.dispatchKeyEvent(e);
  }
  @Override public boolean dispatchGenericMotionEvent(MotionEvent e) {
    if (isPad(e) && (e.getActionMasked() == MotionEvent.ACTION_MOVE || e.getActionMasked() == MotionEvent.ACTION_HOVER_MOVE)) {
      pad.onMotion(e);
      return true;
    }
    return super.dispatchGenericMotionEvent(e);
  }

  public static class PadNative {
    volatile float lx, ly, rx, ry, l2, r2, hx, hy, axLt, axRt, axBr, axGs;
    volatile int buttons;
    volatile long last;
    volatile String name = "";

    static final int[] MAP = {
      KeyEvent.KEYCODE_BUTTON_A,      // 0 Cross / A
      KeyEvent.KEYCODE_BUTTON_B,      // 1 Circle / B
      KeyEvent.KEYCODE_BUTTON_X,      // 2 Square / X
      KeyEvent.KEYCODE_BUTTON_Y,      // 3 Triangle / Y
      KeyEvent.KEYCODE_BUTTON_L1,     // 4
      KeyEvent.KEYCODE_BUTTON_R1,     // 5
      KeyEvent.KEYCODE_BUTTON_L2,     // 6
      KeyEvent.KEYCODE_BUTTON_R2,     // 7
      KeyEvent.KEYCODE_BUTTON_SELECT, // 8 Share
      KeyEvent.KEYCODE_BUTTON_START,  // 9 Options
      KeyEvent.KEYCODE_BUTTON_THUMBL, // 10
      KeyEvent.KEYCODE_BUTTON_THUMBR, // 11
      KeyEvent.KEYCODE_DPAD_UP,       // 12
      KeyEvent.KEYCODE_DPAD_DOWN,     // 13
      KeyEvent.KEYCODE_DPAD_LEFT,     // 14
      KeyEvent.KEYCODE_DPAD_RIGHT,    // 15
      KeyEvent.KEYCODE_BUTTON_MODE,   // 16 PS
      KeyEvent.KEYCODE_BUTTON_1       // 17 Touchpad-Klick (oft)
    };

    int bitOf(int code) {
      if (code == KeyEvent.KEYCODE_DPAD_CENTER) return 0; // wie Kreuz
      if (code == KeyEvent.KEYCODE_MENU) return 9;
      if (code == 188 /* BUTTON_1 */) return 17;
      for (int i = 0; i < MAP.length; i++) if (MAP[i] == code) return i;
      return -1;
    }

    volatile int pressed; // Flanken seit letztem poll (kurze Taps gehen nicht verloren)
    volatile boolean presentC; volatile long presentT;

    void onKey(KeyEvent e) {
      remember(e.getDevice());
      int bit = bitOf(e.getKeyCode());
      if (bit >= 0) {
        if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) { buttons |= (1 << bit); pressed |= (1 << bit); }
        else if (e.getAction() == KeyEvent.ACTION_UP) buttons &= ~(1 << bit);
      }
      last = System.currentTimeMillis();
    }

    void onMotion(MotionEvent e) {
      remember(e.getDevice());
      // nur der aktuellste Wert zaehlt (keine historischen Samples, kein Puffer)
      lx = e.getAxisValue(MotionEvent.AXIS_X);
      ly = e.getAxisValue(MotionEvent.AXIS_Y);
      rx = e.getAxisValue(MotionEvent.AXIS_Z);
      ry = e.getAxisValue(MotionEvent.AXIS_RZ);
      l2 = e.getAxisValue(MotionEvent.AXIS_RX);
      r2 = e.getAxisValue(MotionEvent.AXIS_RY);
      hx = e.getAxisValue(MotionEvent.AXIS_HAT_X);
      hy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
      axLt = e.getAxisValue(MotionEvent.AXIS_LTRIGGER);
      axRt = e.getAxisValue(MotionEvent.AXIS_RTRIGGER);
      axBr = e.getAxisValue(MotionEvent.AXIS_BRAKE);
      axGs = e.getAxisValue(MotionEvent.AXIS_GAS);
      last = System.currentTimeMillis();
    }

    void remember(InputDevice d) {
      if (d == null) return;
      String n = d.getName();
      if (n != null && n.length() > 0 && !n.equals(name)) name = n;
    }

    boolean devicePresent() {
      int[] ids = InputDevice.getDeviceIds();
      for (int id : ids) {
        InputDevice d = InputDevice.getDevice(id);
        if (d == null) continue;
        int s = d.getSources();
        if ((s & (InputDevice.SOURCE_GAMEPAD | InputDevice.SOURCE_JOYSTICK)) == 0) continue;
        String n = d.getName();
        if (n != null && n.toLowerCase().contains("virtual")) continue;
        if (name == null || name.length() == 0) name = n;
        return true;
      }
      return false;
    }
    // Geraeteliste nur alle 1,5 s abfragen (das war teuer und hat pro Frame gebremst)
    boolean presentCached() {
      long now = System.currentTimeMillis();
      if (now - presentT > 1500) { presentT = now; presentC = devicePresent(); }
      return presentC || (last > 0 && now - last < 8000);
    }

    final StringBuilder sb = new StringBuilder(256);
    @JavascriptInterface public String poll() {
      boolean on = presentCached();
      int pr = pressed; pressed = 0;
      String n = name == null ? "" : name.replace("\\", "").replace("\"", "");
      sb.setLength(0);
      sb.append("{\"on\":").append(on ? "true" : "false").append(",\"a\":[");
      fz(sb, lx); sb.append(','); fz(sb, ly); sb.append(','); fz(sb, rx); sb.append(','); fz(sb, ry); sb.append(',');
      fz(sb, l2); sb.append(','); fz(sb, r2); sb.append(','); fz(sb, axLt); sb.append(','); fz(sb, axRt); sb.append(',');
      fz(sb, hx); sb.append(','); fz(sb, hy); sb.append(','); fz(sb, axBr); sb.append(','); fz(sb, axGs);
      sb.append("],\"b\":").append((buttons | pr) & 0x3ffff).append(",\"p\":").append(pr & 0x3ffff).append(",\"name\":\"").append(n).append("\"}");
      return sb.toString();
    }
    @JavascriptInterface public boolean connected() { return presentCached(); }

    static void fz(StringBuilder sb, float v) {
      if (v > -0.01f && v < 0.01f) { sb.append('0'); return; }
      int q = Math.round(v * 1000f);
      if (q < 0) { sb.append('-'); q = -q; }
      sb.append(q / 1000).append('.');
      int r = q % 1000; if (r < 100) sb.append('0'); if (r < 10) sb.append('0'); sb.append(r);
    }
  }
}
