const {app,BrowserWindow,WebContentsView,ipcMain,session,dialog}=require('electron')
const {spawn}=require('node:child_process'),path=require('node:path'),fs=require('node:fs')
const safe=u=>{try{return ['http:','https:'].includes(new URL(u).protocol)}catch{return false}}
if(!app.requestSingleInstanceLock())app.quit()
else app.whenReady().then(()=>{
 const dir=app.getPath('userData'),views=new Map()
 const writer=spawn(path.join(app.isPackaged?process.resourcesPath:path.join(__dirname,'target','release'),'kumo-profile'+(process.platform==='win32'?'.exe':'')),[dir],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 let quitting=false,reported=false
 function failed(){
  if(!quitting&&!reported){reported=true;dialog.showErrorBox('Kumo','Сохранение недоступно. Проверьте сборку kumo-profile и права на папку профиля.')}
 }
 writer.on('error',failed);writer.on('exit',failed);writer.stdin.on('error',failed)
 const win=new BrowserWindow({width:1250,height:855,minWidth:480,minHeight:520,backgroundColor:'#000000',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}})
 win.removeMenu()
 const ui=win.webContents
 ui.on('will-navigate',e=>e.preventDefault())
 ui.setWindowOpenHandler(()=>({action:'deny'}))
 session.fromPartition('persist:sites').setPermissionRequestHandler((wc,p,cb)=>cb(false))
 const sites=session.fromPartition('persist:sites')
 let mini=null,seq=0,auto=true,zoom=1
 try{
  const prefs=JSON.parse(fs.readFileSync(path.join(dir,'nova.json'),'utf8'))
  auto=prefs.autoPip!==false;zoom=Number(prefs.zoom||100)/100
 }catch{}
 const playing='Array.from(document.querySelectorAll("video")).some(v=>!v.paused&&!v.ended&&v.readyState>=2&&v.videoWidth>0)'
 const cinemaCSS=`
 html,body{overflow:hidden!important;background:#000!important}
 body *{visibility:hidden!important}
 body video{visibility:visible!important;position:fixed!important;inset:0!important;transform:none!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;object-fit:contain!important;background:#000!important;z-index:2147483647!important}
 body *:has(video){clip:auto!important;transform:none!important;contain:none!important;overflow:visible!important;clip-path:none!important;filter:none!important}
 `
 function restore(pause=false){
  if(!mini)return
  const {view,w,key}=mini;mini=null
  const wc=view.webContents
  if(!w.isDestroyed())w.contentView.removeChildView(view)
  if(!wc.isDestroyed()){
   wc.removeInsertedCSS(key).catch(()=>{})
   wc.executeJavaScript('document.querySelectorAll("video[data-kumo-controls]").forEach(v=>{v.controls=false;delete v.dataset.kumoControls})').catch(()=>{})
   if(pause)wc.executeJavaScript('document.querySelectorAll("video").forEach(v=>v.pause())').catch(()=>{})
  }
  if(!w.isDestroyed())w.destroy()
 }
 async function floatVideo(view,token){
  const wc=view.webContents
  if(wc.isDestroyed()||!/^https:\/\/([a-z0-9-]+\.)*youtube\.com\//i.test(wc.getURL()))return
  try{
   if(!await wc.executeJavaScript(playing)||token!==seq||!auto||win.isDestroyed())return
   const key=await wc.insertCSS(cinemaCSS,{cssOrigin:'user'})
   if(token!==seq||!auto||win.isDestroyed()||wc.isDestroyed()){
    if(!wc.isDestroyed())await wc.removeInsertedCSS(key)
    return
   }
   restore(true)
   const {x,y,width,height}=require('electron').screen.getDisplayMatching(win.getBounds()).workArea
   const w=new BrowserWindow({x:x+width-428,y:y+height-300,width:400,height:225,useContentSize:true,minWidth:260,minHeight:170,autoHideMenuBar:true,alwaysOnTop:true,show:false,backgroundColor:'#000000',title:'Kumo · YouTube',webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}})
   mini={view,w,key};w.removeMenu()
   w.contentView.addChildView(view)
   const size=()=>{const [width,height]=w.getContentSize();view.setBounds({x:0,y:0,width,height})}
   size();w.on('resize',size)
   w.on('close',e=>{if(mini?.w===w){e.preventDefault();restore(true)}})
   w.showInactive()
   wc.executeJavaScript('document.querySelectorAll("video").forEach(v=>{if(!v.paused&&!v.controls){v.dataset.kumoControls="1";v.controls=true}})').catch(()=>{})
  }catch(err){console.warn('Mini player:',err.message)}
 }
 let visible=null
 function layout(){
  if(!visible)return
  const [width,height]=win.getContentSize()
  visible.setBounds({x:0,y:96,width,height:Math.max(1,height-96)})
 }
 function display(view,switchTab=false){
  if(view&&visible===view)return
  const token=++seq
  if(mini&&mini.view===view)restore()
  const old=visible
  if(visible)win.contentView.removeChildView(visible)
  visible=view||null
  if(visible){win.contentView.addChildView(visible);layout()}
  if(switchTab&&auto&&old&&old!==visible)floatVideo(old,token)
 }
 win.on('resize',layout)
 function create(id){
  const v=new WebContentsView({webPreferences:{partition:'persist:sites',sandbox:true,contextIsolation:true,nodeIntegration:false}})
  const wc=v.webContents
  views.set(id,v)
  const update=(_,url)=>{if(safe(url)&&!ui.isDestroyed()&&views.get(id)===v)ui.send('location',id,url)}
  wc.on('did-start-navigation',(_,url,same,main)=>{if(main&&!same&&mini?.view===v)restore()})
  wc.on('did-finish-load',()=>{
   wc.setZoomFactor(zoom)
   if(wc.getURL()==='https://www.google.com/imghp?hl=ru#kumo-lens'){
    wc.executeJavaScript(`(()=>{
      const camera=document.querySelector('[aria-label="Поиск по картинке"],[aria-label="Поиск по изображению"],[aria-label="Search by image"],[aria-label="Search with Google Lens"],[data-base-lens-url]')
      if(camera)camera.click()
    })()`).catch(()=>{})
   }
  })

  wc.on('did-navigate',update)
  wc.on('did-navigate-in-page',(e,url,main)=>{if(main)update(e,url)})
  wc.on('will-navigate',(e,url)=>{if(!safe(url))e.preventDefault()})
  wc.on('will-redirect',(e,url)=>{if(!safe(url))e.preventDefault()})
  wc.setWindowOpenHandler(({url})=>{
   if(safe(url))setImmediate(()=>{if(!wc.isDestroyed())wc.loadURL(url).catch(()=>{})})
   return {action:'deny'}
  })
  return v
 }
 ipcMain.on('initial',e=>{
  let initial='{}'
  if(e.sender!==ui){e.returnValue=initial;return}
  try{const data=fs.readFileSync(path.join(dir,'nova.json'),'utf8');JSON.parse(data);initial=data}catch{}
  e.returnValue=initial
 })
 ipcMain.on('command',(e,message)=>{
  if(e.sender!==ui||e.senderFrame!==ui.mainFrame)return
  const {cmd,id,url}=JSON.parse(message)
  const v=views.get(id)
  if(cmd==='save'){if(!reported)writer.stdin.write(url+'\n');return}
  if(cmd==='voice'&&process.platform==='win32'&&win.isFocused()&&!visible&&!reported){writer.stdin.write('VOICE\n');return}
  if(cmd==='options'){
   const settings=JSON.parse(url)
   auto=settings.autoPip!==false
   if(!auto)restore()
   zoom=Math.min(2,Math.max(.5,Number(settings.zoom||100)/100))
   for(const page of views.values())page.webContents.setZoomFactor(zoom)
   return
  }
  if(cmd==='cache'){sites.clearCache().catch(console.error);return}
  if(cmd==='siteData'){sites.clearStorageData().catch(console.error);return}
  if(cmd==='show')return display(v,true)
  if(cmd==='hide')return display(null)
  if(cmd==='go'&&safe(url)){
   const page=v||create(id);display(page)
   page.webContents.loadURL(url).catch(err=>{
    if(err.code!=='ERR_ABORTED'&&views.get(id)===page&&!win.isDestroyed())dialog.showMessageBox(win,{message:'Не удалось загрузить страницу',detail:err.message})
   })
   return
  }
  if(!v)return
  const wc=v.webContents,h=wc.navigationHistory
  if(cmd==='close'){if(mini?.view===v)restore();if(visible===v)display(null);views.delete(id);wc.close()}
  if(cmd==='reload')wc.reload()
  if(cmd==='back'&&h.canGoBack())h.goBack()
  if(cmd==='forward'&&h.canGoForward())h.goForward()
 })
 win.on('close',()=>{seq++;restore()})
 win.on('closed',()=>{
  quitting=true;writer.stdin.end()
  for(const v of views.values())if(!v.webContents.isDestroyed())v.webContents.close()
  app.quit()
 })
 win.loadFile('Preview.html')
})
