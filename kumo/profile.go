// Apply the window defaults once, only to the local Kumo Flow profile.
package main

import (
 "encoding/json"
 "bytes"
 "os"
 "path/filepath"
 "fmt"
)
type obj = map[string]any
func child(m obj,key string) obj {
 if m[key]==nil {m[key]=obj{}}
 return m[key].(obj)
}
func write(file string,data []byte) error {
 tmp,e:=os.CreateTemp(filepath.Dir(file),"Kumo-*.tmp");if e!=nil{return e}
 defer os.Remove(tmp.Name())
 _,e=tmp.Write(data);if e==nil {e=tmp.Sync()}
 closeErr:=tmp.Close();if e!=nil{return e};if closeErr!=nil{return closeErr}
 return os.Rename(tmp.Name(),file)
}
func apply()error{
 base:=os.Getenv("LOCALAPPDATA")
 if base==""{return fmt.Errorf("missing LocalAppData")}
 dir:=filepath.Join(base,"KumoFlowChromium","Profile","Default")
 if e:=os.MkdirAll(dir,0700);e!=nil{return e}
 marker:=filepath.Join(dir,"Kumo-window-1.8.1")
 if len(os.Args)!=2{return fmt.Errorf("expected installation path")}
 colors:=filepath.Join(os.Args[1],"amoled")
 id,err:=os.ReadFile(filepath.Join(colors,"theme.id"))
 if err!=nil||len(id)!=32{return fmt.Errorf("invalid theme id")}
 if _,err=os.Stat(filepath.Join(colors,"Cached Theme.pak"));err!=nil{return err}
 path:=filepath.Join(dir,"Preferences")
 p:=obj{}
 raw,e:=os.ReadFile(path)
 if e==nil{
  if !json.Valid(raw){return fmt.Errorf("invalid profile")}
  dec:=json.NewDecoder(bytes.NewReader(raw));dec.UseNumber()
  if e=dec.Decode(&p);e!=nil{return e}
 }else if !os.IsNotExist(e){return e}
 child(p,"NewTabPage")["FooterVisible"]=false
 native:=child(child(p,"extensions"),"theme")
 native["id"]=string(id)
 native["pack"]=colors
 theme:=child(child(p,"browser"),"theme")
 theme["color_scheme2"]=2
 theme["is_grayscale2"]=false
 theme["follows_system_colors"]=false
 toolbar:=child(p,"toolbar")
 list,_:=toolbar["pinned_actions"].([]any)
 for _,key:= range []string{"kActionShowDownloads","kActionSidePanelShowBookmarks"}{
  found:=false;for _,a:=range list{if a==key{found=true}}
  if !found{list=append(list,key)}
 }
 toolbar["pinned_actions"]=list
 data,e:=json.Marshal(p);if e!=nil{return e}
 if e=write(path,data);e!=nil{return e}
 return write(marker,[]byte("1.8.1"))
}
func main(){if e:=apply();e!=nil{fmt.Println(e);os.Exit(1)}}
