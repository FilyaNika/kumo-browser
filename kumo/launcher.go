// Kumo Browser — always use the bundled Chromium and the user's existing Kumo profile.
package main
import (
 "crypto/sha256"
 "unicode/utf16"
 "os"
 "os/exec"
 "path/filepath"
 "net/url"
 "strings"
 "syscall"
 "unsafe"
)
func fail(msg string){
 title,_:=syscall.UTF16PtrFromString("Kumo Browser")
 text,_:=syscall.UTF16PtrFromString(msg)
 syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0,uintptr(unsafe.Pointer(text)),uintptr(unsafe.Pointer(title)),16)
 os.Exit(1)
}
// Chromium derives an unpacked extension ID from the UTF-16LE absolute path on Windows.
func startURL(dir string) string {
 if len(dir)>1 && dir[1]==':' {dir=strings.ToUpper(dir[:1])+dir[1:]}
 var raw []byte
 for _,c:=range utf16.Encode([]rune(dir)){ raw=append(raw,byte(c),byte(c>>8)) }
 digest:=sha256.Sum256(raw)
 var id []byte
 for _,b:=range digest[:16]{id=append(id,'a'+(b>>4),'a'+(b&15))}
 return "chrome-extension://"+string(id)+"/newtab.html"
}
func main(){
 self,err:=os.Executable()
 if err!=nil||os.Getenv("LOCALAPPDATA")==""{fail("Не удалось определить путь к профилю.")}
 dir:=filepath.Dir(self)
 ext:=filepath.Join(dir,"extension")
 if strings.Contains(ext,","){fail("Выберите папку установки без запятых.")}
 for _,p:=range []string{"manifest.json","newtab.html","nova.js","worker.js"}{
  if _,e:=os.Stat(filepath.Join(ext,p));e!=nil{fail("Файлы Kumo не найдены. Установите браузер повторно.")}
 }
 args:=[]string{"--user-data-dir="+filepath.Join(os.Getenv("LOCALAPPDATA"),"KumoFlowChromium","Profile"),"--load-extension="+ext,"--no-first-run","--no-default-browser-check","--force-dark-mode"}
 defaults:=len(args)
 for _,arg:=range os.Args[1:]{
  u,e:=url.Parse(arg)
  if e==nil && (u.Scheme=="http"||u.Scheme=="https") && u.Host!="" {args=append(args,u.String())}
 }
 if len(args)==defaults {args=append(args,startURL(ext))}
 cmd:=exec.Command(filepath.Join(dir,"Chrome-bin","chrome.exe"),args...)
 cmd.Dir=dir
 if e:=cmd.Start();e!=nil{fail("Не удалось запустить встроенный Chromium.")}
}
