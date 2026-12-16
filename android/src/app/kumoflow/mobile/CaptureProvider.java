package app.kumoflow.mobile;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
import java.util.UUID;

// Only individual, randomly named camera captures may be shared.
public final class CaptureProvider extends ContentProvider {
    static Uri create(Context c) throws IOException {
        File dir=new File(c.getCacheDir(),"captures");
        if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException();
        File[] old=dir.listFiles();
        if(old!=null)for(File f:old)if(f.lastModified()<System.currentTimeMillis()-3600000L)f.delete();
        String name=UUID.randomUUID()+".jpg";
        if(!new File(dir,name).createNewFile())throw new IOException();
        return new Uri.Builder().scheme("content").authority(c.getPackageName()+".photo").appendPath(name).build();
    }
    static File file(Context c,Uri uri){
        String n=uri.getLastPathSegment();
        if(n==null||!n.matches("[0-9a-f-]{36}\\.jpg")||!((c.getPackageName()+".photo").equals(uri.getAuthority())))throw new IllegalArgumentException();
        return new File(new File(c.getCacheDir(),"captures"),n);
    }
    public boolean onCreate(){return true;}
    public String getType(Uri uri){return "image/jpeg";}
    public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
        File f=file(getContext(),uri);
        if(!f.isFile())throw new FileNotFoundException();
        return ParcelFileDescriptor.open(f,ParcelFileDescriptor.parseMode(mode));
    }
    public Cursor query(Uri uri,String[] fields,String s,String[] args,String order){
        File f=file(getContext(),uri);
        if(fields==null)fields=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor c=new MatrixCursor(fields);
        MatrixCursor.RowBuilder row=c.newRow();
        for(String col:fields)row.add(OpenableColumns.SIZE.equals(col)?Long.valueOf(f.length()):OpenableColumns.DISPLAY_NAME.equals(col)?"photo.jpg":null);
        return c;
    }
    public int delete(Uri uri,String s,String[] args){return 0;}
    public Uri insert(Uri uri,ContentValues vals){throw new UnsupportedOperationException();}
    public int update(Uri uri,ContentValues vals,String s,String[] args){return 0;}
}
