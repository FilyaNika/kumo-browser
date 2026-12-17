// YouTube is a single-page app. Keep the control attached after a navigation.
;(()=>{
 const box=document.createElement('div')
 box.id='kumo-movie'
 box.style.cssText='display:flex;align-items:center;gap:12px;padding:8px 0;color:white;font:13px system-ui;flex-wrap:wrap'
 const toggle=document.createElement('button'),auto=document.createElement('input'),label=document.createElement('label'),note=document.createElement('span')
 toggle.style.cssText='background:#090909;color:white;border:1px solid #444;border-radius:22px;padding:9px 16px;font:500 14px system-ui;cursor:pointer'
 auto.type='checkbox';auto.style.cssText='accent-color:white;vertical-align:middle;margin:0 6px 0 0'
 label.style.cssText='background:#111;border-radius:22px;padding:9px 14px;cursor:pointer'
 label.append(auto,'При смене вкладки')
 box.append(toggle,label,note)
 const video=()=>document.querySelector('#movie_player video.html5-main-video')||document.querySelector('#movie_player video')
 const title=()=>toggle.textContent=document.pictureInPictureElement?'Вернуть видео':'Мини-плеер'
 async function switchVideo(){
  note.textContent=''
  try{
   if(document.pictureInPictureElement)return await document.exitPictureInPicture()
   const v=video()
   if(!v||v.readyState<2){note.textContent='Сначала запустите видео';return}
   if(!document.pictureInPictureEnabled||v.disablePictureInPicture){note.textContent='Мини-плеер недоступен для этого видео';return}
   await v.requestPictureInPicture()
  }catch{note.textContent='Не удалось открыть мини-плеер. Нажмите ещё раз на странице видео.'}
 }
 toggle.onclick=switchVideo
 chrome.storage.local.get('autoMini').then(x=>auto.checked=x.autoMini!==false)
 auto.onchange=()=>chrome.storage.local.set({autoMini:auto.checked})
 chrome.storage.onChanged.addListener(d=>{if(d.autoMini)auto.checked=d.autoMini.newValue!==false})
 let opened
 document.addEventListener('visibilitychange',async()=>{
  if(!document.hidden){
   if(opened&&document.pictureInPictureElement===opened)await document.exitPictureInPicture().catch(()=>{})
   opened=null;return
  }
  const v=video()
  if(!auto.checked||location.pathname!=='/watch'||!v||v.paused||v.ended||v.readyState<2||document.pictureInPictureElement||document.fullscreenElement||v.disablePictureInPicture)return
  try{
   await v.requestPictureInPicture()
   if(document.hidden)opened=v
   else if(document.pictureInPictureElement===v)await document.exitPictureInPicture()
  }catch{note.textContent='Автовключение недоступно. Нажмите «Мини-плеер».'}
 })
 document.addEventListener('enterpictureinpicture',title,true)
 document.addEventListener('leavepictureinpicture',()=>{opened=null;title()},true)
 function mount(){
  const target=document.querySelector('ytd-watch-flexy #below')||document.querySelector('ytd-watch-flexy #primary-inner')
  if(location.pathname!=='/watch'||!target||!video()){box.remove();return}
  if(box.parentElement!==target){
   if(target.id==='below')target.prepend(box)
   else target.querySelector('#player')?.after(box)
   title();note.textContent=''
  }
 }
 mount();document.addEventListener('yt-navigate-finish',mount)
 setInterval(()=>{if(!document.hidden)mount()},1500)
})()
