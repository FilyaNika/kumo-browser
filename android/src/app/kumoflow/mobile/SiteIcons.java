package app.kumoflow.mobile;

import android.util.Base64;
import android.util.LruCache;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.Consumer;
import javax.net.ssl.HttpsURLConnection;

// The menu WebView stays offline. Request only the site's HTTPS icon.
final class SiteIcons {
    private final ExecutorService pool = Executors.newFixedThreadPool(3);
    private final LruCache<String,String> cache = new LruCache<String,String>(48);
    void close() { pool.shutdownNow(); cache.evictAll(); }
    void request(String address, Consumer<String> callback) {
        if (!address.matches("https://[a-z0-9.-]{1,253}/favicon[.]ico")) return;
        String known = cache.get(address);
        if (known != null) { callback.accept(known); return; }
        pool.execute(() -> {
            HttpsURLConnection c = null;
            try {
                c = (HttpsURLConnection)new URL(address).openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(3500);
                c.setReadTimeout(4500);
                if (c.getResponseCode()!=200 || c.getContentLength()>131072) return;
                try (InputStream in=c.getInputStream(); ByteArrayOutputStream out=new ByteArrayOutputStream()) {
                    byte[] buf = new byte[4096];
                    for (int n; (n=in.read(buf))!=-1;) {
                        if (out.size()+n>131072) return;
                        out.write(buf,0,n);
                    }
                    byte[] bytes = out.toByteArray();
                    if(bytes.length<8)return;
                    String type;
                    if(bytes[0]==0 && bytes[1]==0 && bytes[2]==1 && bytes[3]==0)type="x-icon";
                    else if(bytes[0]==(byte)137 && bytes[1]==80 && bytes[2]==78 && bytes[3]==71)type="png";
                    else return;
                    String data = "data:image/"+type+";base64,"+Base64.encodeToString(bytes, Base64.NO_WRAP);
                    cache.put(address,data);
                    callback.accept(data);
                }
            } catch (Exception ignored) { /* Keep the initial. */ }
            finally { if (c!=null) c.disconnect(); }
        });
    }
}
