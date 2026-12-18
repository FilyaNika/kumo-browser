package app.kumoflow.mobile;

import android.app.Activity;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.net.Uri;
import android.speech.RecognizerIntent;
import android.graphics.Color;
import android.os.*;
import android.view.*;
import android.view.inputmethod.InputMethodManager;
import android.webkit.*;
import android.widget.*;
import java.util.*;
import java.io.*;
import org.json.*;

public final class MainActivity extends Activity {
    private WebView ui, current;
    private final SiteIcons siteIcons = new SiteIcons();
    private ValueCallback<Uri[]> images;
    private int zoom=100;
    private String themeScript;
    private boolean unified=true, allSites=false;
    private void theme(WebView page){
        page.evaluateJavascript(themeScript+"("+unified+","+allSites+")",null);
    }
    // Keep the privileged menu offline. Only these two forecast endpoints are allowed.
    private void weather(int key,String address){
        if(address.length()>1400)return;
        Uri uri=Uri.parse(address);
        if(!"https".equals(uri.getScheme())||!(
           "geocoding-api.open-meteo.com".equals(uri.getEncodedAuthority())&&"/v1/search".equals(uri.getPath())||
           "api.open-meteo.com".equals(uri.getEncodedAuthority())&&"/v1/forecast".equals(uri.getPath())))return;
        new Thread(()->{
            String result="null";
            javax.net.ssl.HttpsURLConnection c=null;
            try{
                c=(javax.net.ssl.HttpsURLConnection)new java.net.URL(address).openConnection();
                c.setInstanceFollowRedirects(false);c.setConnectTimeout(5000);c.setReadTimeout(6000);
                if(c.getResponseCode()==200){
                    try(InputStream in=c.getInputStream();ByteArrayOutputStream data=new ByteArrayOutputStream()){
                        int n;byte[] buf=new byte[4096];
                        while((n=in.read(buf))!=-1){if(data.size()+n>100000)throw new IOException();data.write(buf,0,n);}
                        result=new JSONObject(data.toString("UTF-8")).toString();
                    }
                }
            }catch(Exception ignored){}finally{if(c!=null)c.disconnect();}
            final String json=result;
            runOnUiThread(()->{if(!isDestroyed()&&!isFinishing())ui.evaluateJavascript("window.receiveWeather("+key+","+json+")",null);});
        }).start();
    }
    private void shareLink(WebView v){
        if(v==null||!http(v.getUrl()))return;
        final String page=v.getUrl();
        Uri u=Uri.parse(page);
        if(u.getUserInfo()!=null){message("Ссылка содержит данные входа");return;}
        String video=u.getQueryParameter("v");
        if(Arrays.asList("www.youtube.com","m.youtube.com","youtube.com").contains(u.getHost())&&"/watch".equals(u.getPath())&&video!=null&&video.matches("[a-zA-Z0-9_-]{1,64}")){
            v.evaluateJavascript("Math.floor(document.querySelector('#movie_player video,video')?.currentTime||0)",t->{
                if(!page.equals(v.getUrl())||isFinishing()||isDestroyed())return;
                shareText("https://www.youtube.com/watch?v="+video+(t!=null&&t.matches("[1-9][0-9]{0,7}")?"&t="+t+"s":""));
            });
        }else shareText(page);
    }
    private void shareText(String link){
        launch(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,link),"Поделиться ссылкой"));
    }
    private void voice(){
        Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT,"Поиск в Kumo Browser");
        try{startActivityForResult(intent,71);}
        catch(ActivityNotFoundException e){Toast.makeText(this,"Голосовой ввод недоступен. Используйте микрофон клавиатуры.",Toast.LENGTH_LONG).show();}
    }
    private static final String GOOGLE="com.google.android.googlequicksearchbox";
    private Uri capture;
    private void message(String text){Toast.makeText(this,text,Toast.LENGTH_LONG).show();}
    private boolean launch(Intent i){
        if(i==null)return false;
        try{startActivity(i);return true;}
        catch(ActivityNotFoundException|SecurityException e){return false;}
    }
    private void lens(){
        if(launch(getPackageManager().getLaunchIntentForPackage("com.google.ar.lens")))return;
        for(String link:new String[]{"google://lens","googleapp://lens"}){
            if(launch(new Intent(Intent.ACTION_VIEW,Uri.parse(link)).setPackage(GOOGLE)))return;
        }
        message("Объектив недоступен. Выберите фото или веб-поиск.");
    }
    private void pickPhoto(boolean camera){
        try{
            if(camera){
                capture=CaptureProvider.create(this);
                Intent take=new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
                take.putExtra(android.provider.MediaStore.EXTRA_OUTPUT,capture);
                take.setClipData(android.content.ClipData.newRawUri("photo",capture));
                take.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                startActivityForResult(take,74);
            }else{
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                startActivityForResult(pick,73);
            }
        }catch(IOException|ActivityNotFoundException|SecurityException e){
            message(camera?"Не удалось открыть камеру. Выберите фото из галереи.":"Не удалось открыть выбор фотографий.");
        }
    }
    private Intent sharePhoto(Uri photo){
        Intent send=new Intent(Intent.ACTION_SEND).setType("image/*").putExtra(Intent.EXTRA_STREAM,photo);
        send.setClipData(android.content.ClipData.newRawUri("photo",photo));
        return send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
    }
    private void confirmPhoto(Uri photo){
        if(photo==null||!"content".equals(photo.getScheme()))return;
        new android.app.AlertDialog.Builder(this).setTitle("Поиск по изображению")
            .setMessage("Передать выбранное фото приложению Google для поиска? Оно может отправить снимок на серверы Google.")
            .setPositiveButton("В Google",(d,w)->{
                if(launch(sharePhoto(photo).setPackage(GOOGLE)))return;
                if(launch(sharePhoto(photo).setPackage("com.google.ar.lens")))return;
                message("Выберите Google или Объектив, если они доступны.");
                launch(Intent.createChooser(sharePhoto(photo),"Открыть изображение в…"));
            })
            .setNeutralButton("Выбрать приложение",(d,w)->launch(Intent.createChooser(sharePhoto(photo),"Открыть изображение в…")))
            .setNegativeButton("Отмена",null).show();
    }
    private void about(){
        String info="Kumo Browser 1.10.0 · Android\n\nAPK использует системный движок WebView. Внутри — интерфейс, код приложения и значки.\n\nРазрешение приложения — доступ в интернет. Системные приложения отвечают за камеру и диктовку.\n";
        try{
            android.content.pm.PackageInfo web=WebView.getCurrentWebViewPackage();
            if(web!=null)info+="\nWebView "+web.versionName;
            android.content.pm.PackageInfo pi=getPackageManager().getPackageInfo(getPackageName(),android.content.pm.PackageManager.GET_SIGNATURES);
            byte[] fingerprint=java.security.MessageDigest.getInstance("SHA-256").digest(pi.signatures[0].toByteArray());
            info+="\n\nSHA-256 сертификата подписи\n";
            for(byte b:fingerprint)info+=String.format(Locale.ROOT,"%02X",b&255);
        }catch(Exception ignored){}
        new android.app.AlertDialog.Builder(this).setTitle("О приложении").setMessage(info).setPositiveButton("Закрыть",null).show();
    }
    @Override protected void onSaveInstanceState(Bundle out){
        super.onSaveInstanceState(out);
        if(capture!=null)out.putString("capture",capture.toString());
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);

        if(request==73&&result==RESULT_OK&&data!=null)confirmPhoto(data.getData());
        if(request==74&&capture!=null){
            Uri photo=capture;capture=null;
            revokeUriPermission(photo,Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION);
            File file=CaptureProvider.file(this,photo);
            if(result==RESULT_OK&&file.length()>0)confirmPhoto(photo);
            else{file.delete();if(result==RESULT_OK)message("Камера не сохранила снимок. Попробуйте выбрать фото.");}
        }
        if(request==71&&result==RESULT_OK&&data!=null){
            ArrayList<String> words=data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if(words!=null&&!words.isEmpty())ui.evaluateJavascript("window.voiceResult("+JSONObject.quote(words.get(0))+")",null);
        }
        if(request==72&&images!=null){
            Uri photo=result==RESULT_OK&&data!=null?data.getData():null;
            images.onReceiveValue(photo!=null&&"content".equals(photo.getScheme())?new Uri[]{photo}:null);
            images=null;
        }
    }
    private FrameLayout root;
    private final Map<Integer, WebView> pages = new HashMap<>();

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if(state!=null&&state.getString("capture")!=null)capture=Uri.parse(state.getString("capture"));
        try{zoom=new JSONObject(getPreferences(0).getString("prefs","{}")).optInt("zoom",100);}catch(JSONException ignored){}
        try{allSites=new JSONObject(getPreferences(0).getString("prefs","{}")).optBoolean("allSites",false);}catch(JSONException ignored){}
        try{unified=new JSONObject(getPreferences(0).getString("prefs","{}")).optBoolean("unified",true);}catch(JSONException ignored){}
        try(InputStream input=getAssets().open("theme.js");Scanner scanner=new Scanner(input,"UTF-8")){
            themeScript=scanner.useDelimiter("\\A").next();
        }catch(IOException e){throw new IllegalStateException(e);}
        root=new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets a=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(a.left,a.top,a.right,a.bottom);
                return insets;
            });
        }
        setContentView(root);
        ui=webView();
        ui.getSettings().setBlockNetworkLoads(true);
        ui.getSettings().setTextZoom(100);
        ui.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){ return true; }
        });
        ui.addJavascriptInterface(new MenuBridge(),"KumoMobile");
        root.addView(ui,new FrameLayout.LayoutParams(-1,-1));
        try(InputStream input=getAssets().open("start.html");ByteArrayOutputStream data=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int n;
            while((n=input.read(buf))!=-1)data.write(buf,0,n);
            ui.loadDataWithBaseURL("https://kumo.invalid/",data.toString("UTF-8"),"text/html","UTF-8",null);
        }catch(IOException err){throw new IllegalStateException(err);}
        if(Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,this::back);
    }
    private WebView webView(){
        WebView v=new WebView(this);
        v.setBackgroundColor(Color.BLACK);
        WebSettings s=v.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        v.setWebChromeClient(new WebChromeClient());
        return v;
    }
    private static boolean http(String u){return u!=null&&(u.startsWith("https://")||u.startsWith("http://"));}
    private WebView create(final int id){
        WebView v=webView();
        v.getSettings().setUseWideViewPort(true);
        v.getSettings().setTextZoom(zoom);
        v.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(images!=null||w!=current||!String.valueOf(w.getUrl()).startsWith("https://www.google.com/"))return false;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
                try{startActivityForResult(i,72);images=cb;return true;}
                catch(ActivityNotFoundException e){return false;}
            }
        });
        v.getSettings().setLoadWithOverviewMode(true);
        v.getSettings().setBuiltInZoomControls(true);
        v.getSettings().setDisplayZoomControls(false);
        v.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){
                return r.isForMainFrame()&&!http(r.getUrl().toString());
            }
            @Override public void onPageCommitVisible(WebView w,String url){theme(w);}
            @Override public void onPageFinished(WebView w,String url){theme(w);}
            @Override public void doUpdateVisitedHistory(WebView w,String url,boolean reload){
                theme(w);
                if(http(url)&&pages.get(id)==w)ui.evaluateJavascript("window.changed("+id+","+JSONObject.quote(url)+")",null);
            }
        });
        pages.put(id,v);
        return v;
    }
    private void display(WebView v){
        if(current==v)return;
        if(current!=null){root.removeView(current);current.onPause();}
        current=v;
        if(v!=null){
            FrameLayout.LayoutParams p=new FrameLayout.LayoutParams(-1,-1);
            p.topMargin=Math.round(96*getResources().getDisplayMetrics().density);
            root.addView(v,p);v.onResume();
        }
    }
    public final class MenuBridge {
        @JavascriptInterface public String preferences(){return getPreferences(0).getString("prefs","{}");}
        @JavascriptInterface public void postMessage(String raw){
            try{
                JSONObject msg=new JSONObject(raw);
                String cmd=msg.getString("cmd"),url=msg.optString("url","");
                int id=msg.optInt("id",0);
                if(cmd.equals("save")){getPreferences(0).edit().putString("prefs",url).apply();return;}
                runOnUiThread(()->handle(cmd,id,url));
            }catch(JSONException ignored){}
        }
    }
    private void handle(String cmd,int id,String url){
        if(isFinishing()||isDestroyed())return;
        WebView v=pages.get(id);
        switch(cmd){
            case "siteIcon":
                siteIcons.request(url,data->runOnUiThread(()->{
                    if(!isDestroyed()&&!isFinishing())ui.evaluateJavascript("window.receiveSiteIcon("+id+","+JSONObject.quote(data)+")",null);
                }));
                break;
            case "weather":weather(id,url);break;
            case "share":shareLink(v);break;
            case "stream":
                Uri link=Uri.parse(url);
                if("https".equals(link.getScheme())&&Arrays.asList("soundcloud.com","www.youtube.com","music.youtube.com","open.spotify.com").contains(link.getEncodedAuthority()))
                    if(!launch(new Intent(Intent.ACTION_VIEW,link)))message("Установите приложение сервиса или браузер");
                break;
            case "downloads":
                if(!launch(new Intent(android.app.DownloadManager.ACTION_VIEW_DOWNLOADS)))
                    Toast.makeText(this,"Откройте папку Загрузки в приложении Файлы",Toast.LENGTH_LONG).show();
                break;
            case "voice":voice();break;
            case "lens":lens();break;
            case "camera":pickPhoto(true);break;
            case "gallery":pickPhoto(false);break;
            case "about":about();break;
            case "images":
                if(!launch(new Intent(Intent.ACTION_VIEW,Uri.parse("https://images.google.com/"))))ui.evaluateJavascript("window.webLens()",null);
                break;
            case "externalAI":
                Uri.Builder ai=Uri.parse("https://www.google.com/"+(url.isEmpty()?"ai":"search")).buildUpon();
                if(!url.isEmpty())ai.appendQueryParameter("udm","50").appendQueryParameter("q",url);
                if(!launch(new Intent(Intent.ACTION_VIEW,ai.build())))message("Не найден внешний браузер");
                break;
            case "options":
                try{zoom=Math.min(200,Math.max(75,new JSONObject(url).getInt("zoom")));}catch(JSONException ignored){}
                try{allSites=new JSONObject(url).optBoolean("allSites",false);}catch(JSONException ignored){}
                try{unified=new JSONObject(url).optBoolean("unified",true);}catch(JSONException ignored){}
                for(WebView page:pages.values()){page.getSettings().setTextZoom(zoom);theme(page);}
                break;
            case "cache":ui.clearCache(true);break;
            case "siteData":CookieManager.getInstance().removeAllCookies(null);WebStorage.getInstance().deleteAllData();break;
            case "go":
                if(!http(url))return;
                ((InputMethodManager)getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(ui.getWindowToken(),0);
                if(v==null)v=create(id);
                display(v);v.loadUrl(url);break;
            case "show":display(v);break;
            case "hide":display(null);break;
            case "close":
                if(v!=null){if(v==current)display(null);pages.remove(id);v.destroy();}break;
            case "reload":if(v!=null)v.reload();break;
            case "forward":if(v!=null&&v.canGoForward())v.goForward();break;
            case "back":if(v!=null&&v.canGoBack())v.goBack();else if(v!=null)home();break;
            case "exit":moveTaskToBack(true);break;
        }
    }
    private void home(){ui.evaluateJavascript("document.getElementById('home').click()",null);}
    private void back(){
        if(current==null)ui.evaluateJavascript("window.mobileBack()",null);
        else if(current.canGoBack())current.goBack();
        else home();
    }
    @Override public void onBackPressed(){back();}
    @Override protected void onPause(){if(current!=null)current.onPause();if(ui!=null)ui.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();if(ui!=null)ui.onResume();if(current!=null)current.onResume();}
    @Override protected void onDestroy(){

        siteIcons.close();root.removeAllViews();for(WebView w:pages.values())w.destroy();pages.clear();ui.destroy();super.onDestroy();
    }
}
