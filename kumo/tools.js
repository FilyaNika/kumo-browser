const quick=document.querySelector('#quick')
const helper=document.createElement('section'),statusLine=document.createElement('p')
quick.append(helper,statusLine)
function tool(label,fn){
 const b=document.createElement('button');b.textContent=label;b.className='tool'
 b.onclick=async()=>{statusLine.textContent='';try{await fn(b)}catch(e){statusLine.textContent=e.message}}
 helper.append(b);return b
}
async function active(){
 const [tab]=await chrome.tabs.query({currentWindow:true,active:true})
 if(!tab)throw Error('Нет текущей вкладки')
 return tab
}
async function site(){
 const tab=await active()
 if(!/^https?:\/\//i.test(tab.url))throw Error('Откройте обычную веб-страницу')
 return tab
}
const picker=document.createElement('select')
picker.setAttribute('aria-label','Вторая вкладка')
helper.append(picker)
async function listTabs(){
 const tabs=await chrome.tabs.query({currentWindow:true})
 picker.replaceChildren(new Option('Выбрать вторую вкладку',''))
 for(const tab of tabs)if(!tab.active)picker.add(new Option(tab.title||tab.url,tab.id))
}
listTabs()
chrome.tabs.onActivated.addListener(listTabs)
chrome.tabs.onRemoved.addListener(listTabs)
chrome.tabs.onCreated.addListener(listTabs)
tool('Разделить экран',async()=>{
 if(!picker.value)throw Error('Сначала выберите вторую вкладку')
 const id=Number(picker.value),win=await chrome.windows.getCurrent()
 const second=await chrome.tabs.get(id)
 if(second.windowId!==win.id||second.active)throw Error('Выберите другую вкладку')
 const area={left:screen.availLeft,top:screen.availTop,width:screen.availWidth,height:screen.availHeight}
 const width=Math.floor(area.width/2)
 if(width<460)throw Error('Недостаточная ширина экрана')
 const old={left:win.left,top:win.top,width:win.width,height:win.height}
 const other=await chrome.windows.create({tabId:id,left:area.left+width,top:area.top,width,height:area.height,focused:false})
 await chrome.storage.session.set({['split'+win.id]:{id,windowId:other.id,old,state:win.state,index:second.index}})
 await chrome.windows.update(win.id,{state:'normal'})
 await chrome.windows.update(win.id,{...area,width})
})
tool('Собрать обратно',async()=>{
 const win=await chrome.windows.getCurrent(),key='split'+win.id,item=(await chrome.storage.session.get(key))[key]
 if(!item)throw Error('Откройте панель в исходном окне')
 const tab=await chrome.tabs.get(item.id).catch(()=>null)
 if(tab?.windowId===item.windowId)await chrome.tabs.move(item.id,{windowId:win.id,index:item.index})
 await chrome.windows.update(win.id,item.old)
 if(item.state==='maximized'||item.state==='fullscreen')await chrome.windows.update(win.id,{state:item.state})
 await chrome.storage.session.remove(key)
})
function areaInput(title){
 const el=document.createElement('textarea')
 el.placeholder=title;el.setAttribute('aria-label',title);helper.append(el);return el
}
const domains=areaInput('Фокус · сайты через пробел, например youtube.com reddit.com')
let end=0
function clockLabel(){
 const left=Math.max(0,Math.ceil((end-Date.now())/1000))
 timer.textContent=left?'Остановить фокус · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'Начать фокус · 25 мин'
 domains.disabled=!!left
}
const timer=tool('Начать фокус · 25 мин',async()=>{
 const hosts=[...new Set(domains.value.trim().split(/[\s,]+/).filter(Boolean).map(s=>{
  const u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s)
  if(!u.hostname.includes('.')||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash)throw Error('Введите домены без путей и портов')
  return u.hostname
 }))]
 if(!hosts.length||hosts.length>100)throw Error('Укажите от 1 до 100 сайтов')
 const focus={hosts,end:end>Date.now()?0:Date.now()+1500000}
 await chrome.storage.local.set({focus})
 if(!await chrome.runtime.sendMessage({type:'focus'}))throw Error('Не удалось применить правила')
 statusLine.textContent=focus.end?'Новые переходы заблокированы. Уже открытые страницы останутся видны.':'Ограничения сняты'
})
function focusState(f){if(f){end=f.end;domains.value=f.hosts.join(' ');clockLabel()}}
chrome.storage.local.get('focus').then(x=>focusState(x.focus))
chrome.storage.onChanged.addListener(d=>focusState(d.focus?.newValue))
setInterval(clockLabel,1000)
const noteHeading=document.createElement('h2')
helper.append(noteHeading)
const note=areaInput('Заметка для этого сайта')
let version=0,noteKey=''
async function switchNote(){
 const seq=++version
 note.disabled=true;note.value='';noteKey='';noteHeading.textContent='Заметки · откройте сайт'
 const tab=await site().catch(()=>null)
 if(!tab||version!==seq)return
 const host=new URL(tab.url).hostname,key='note:'+host
 const data=await chrome.storage.local.get(key)
 if(seq!==version)return
 noteHeading.textContent='Заметка · '+host
 noteKey=key;note.value=data[key]||'';note.disabled=false
}
note.maxLength=16000
note.oninput=()=>{
 if(!noteKey)return
 const save=note.value?chrome.storage.local.set({[noteKey]:note.value}):chrome.storage.local.remove(noteKey)
 save.catch(()=>statusLine.textContent='Заметку не удалось сохранить')
}
chrome.tabs.onActivated.addListener(switchNote)
chrome.tabs.onUpdated.addListener((id,changes,t)=>{if(changes.url&&t.active)switchNote()})
switchNote()
async function permit(origins){
 if(!await chrome.permissions.contains({origins})&&!await chrome.permissions.request({origins}))throw Error('Для этой операции нужен доступ к странице')
}
async function runOn(tab,func,args=[]){
 const [result]=await chrome.scripting.executeScript({target:{tabId:tab.id},func,args})
 if(!result||result.error)throw Error('Сайт не позволяет выполнить действие')
 return result.result
}
tool('Картинка в картинке',async()=>{
 const tab=await site()
 await permit([new URL(tab.url).origin+'/*'])
 statusLine.textContent=await runOn(tab,async()=>{
  try{
   if(document.pictureInPictureElement){await document.exitPictureInPicture();return 'Видео возвращено на страницу'}
   const v=[...document.querySelectorAll('video')].filter(v=>v.readyState>=2&&!v.disablePictureInPicture).sort((a,b)=>Number(a.paused)-Number(b.paused))[0]
   if(!v||!document.pictureInPictureEnabled)return 'Включите доступное видео на самой странице'
   await v.requestPictureInPicture();return 'Мини-плеер открыт'
  }catch{return 'Повторите нажатие после запуска видео. Сайт может запрещать мини-плеер.'}
 })
})
const sleepButton=tool('Усыпление вкладок',async()=>{
 const {sleep}=await chrome.storage.local.get('sleep')
 if(!sleep&&!confirm('Выгружать неактивные вкладки через 30 минут? Несохранённые данные формы могут потеряться.'))return
 await chrome.storage.local.set({sleep:!sleep})
})
async function sleepLabel(){sleepButton.textContent='Усыпление · '+((await chrome.storage.local.get('sleep')).sleep?'30 минут':'Выкл')}
sleepLabel();chrome.storage.onChanged.addListener(d=>{if(d.sleep)sleepLabel()})
tool('Снимок всей страницы · PNG',async b=>{
 const tab=await site()
 await permit(['<all_urls>'])
 b.disabled=true
 const delay=ms=>new Promise(r=>setTimeout(r,ms))
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const before=await runOn(tab,()=>({x:scrollX,y:scrollY,w:innerWidth,h:innerHeight,height:Math.max(innerHeight,document.scrollingElement.scrollHeight),width:Math.max(innerWidth,document.scrollingElement.scrollWidth)}))
 try{
  const {w,h,width,height}=before
  if(!w||!h||Math.ceil(width/w)*Math.ceil(height/h)>80)throw Error('Страница слишком большая. Уменьшите масштаб.')
  const scale=Math.min(devicePixelRatio,30000/height,30000/width,Math.sqrt(40000000/(height*width)))
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale)
  async function check(){
   const current=await active()
   if(current.id!==tab.id||current.url!==tab.url)throw Error('Снимок отменён из-за смены страницы')
  }
  for(let y=0;y<height;y+=h)for(let x=0;x<width;x+=w){
   await check()
   statusLine.textContent='Снимаю страницу · '+Math.round(100*y/height)+'%'
   await runOn(tab,(x,y)=>{window.scrollTo({left:x,top:y,behavior:'instant'})},[x,y])
   await delay(580);await check()
   const pos=await runOn(tab,()=>[scrollX,scrollY,innerWidth,innerHeight])
   if(w!==pos[2]||h!==pos[3]||Math.abs(pos[0]-Math.min(x,width-w))>2||Math.abs(pos[1]-Math.min(y,height-h))>2)throw Error('Размер страницы изменился или прокрутка недоступна')
   const png=await chrome.tabs.captureVisibleTab(tab.windowId,{format:'png'})
   await check()
   const img=new Image();img.src=png;await img.decode()
   ctx.drawImage(img,Math.round(pos[0]*scale),Math.round(pos[1]*scale),Math.ceil(w*scale),Math.ceil(h*scale))
  }
  const blob=await new Promise(r=>canvas.toBlob(r))
  if(!blob)throw Error('Недостаточно памяти')
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Kumo-'+Date.now()+'.png';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);statusLine.textContent='PNG готов'
 }finally{
  b.disabled=false;canvas.width=1
  if((await chrome.tabs.get(tab.id).catch(()=>null))?.url===tab.url)await runOn(tab,(x,y)=>window.scrollTo({left:x,top:y,behavior:'instant'}),[before.x,before.y])
 }
})
const qrBox=document.createElement('div')
function handoff(url,seconds){
 const u=new URL(url)
 if(!/^https?:$/.test(u.protocol)||u.username||u.password)throw Error('Нужна ссылка HTTP или HTTPS без пароля')
 if(u.origin==='https://www.youtube.com'&&u.pathname==='/watch'&&u.searchParams.get('v')&&Number.isFinite(seconds)&&seconds>=1){
  const clean=new URL('https://www.youtube.com/watch')
  clean.searchParams.set('v',u.searchParams.get('v'))
  clean.searchParams.set('t',Math.floor(seconds)+'s')
  return clean
 }
 return u
}
tool('Передать ссылку · QR',async()=>showQR(await site(),qrBox))
async function showQR(tab,box){
 box.replaceChildren()
 let seconds
 if(tab.url.startsWith('https://www.youtube.com/watch?')){
  const state=await chrome.tabs.sendMessage(tab.id,{type:'kumo-media',op:'state'},{frameId:0}).catch(()=>null)
  seconds=state?.elapsed
  if((await chrome.tabs.get(tab.id)).url!==tab.url)throw Error('Страница изменилась. Повторите ещё раз.')
 }
 const u=handoff(tab.url,seconds)

 try{
  const code=qrcode(0,'M');code.addData(u.href);code.make()
  const img=new Image()
  img.src=code.createDataURL(5,20);img.alt='QR для '+u.hostname
  img.style.cssText='width:100%;max-width:340px;image-rendering:pixelated'
  const caption=document.createElement('p');caption.textContent=u.hostname+' · '+u.href.length+' знаков. Код содержит полную ссылку.'
  if(seconds>=1&&u.searchParams.has('t'))caption.textContent='Продолжить с '+Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')+' · YouTube'
  const copy=document.createElement('button')
  copy.textContent='Скопировать ссылку'
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(u.href);copy.textContent='Скопировано'}catch{caption.textContent=u.href;caption.style.overflowWrap='anywhere'}}
  box.replaceChildren(img,caption,copy);box.scrollIntoView({block:'nearest'})
 }catch{throw Error('Ссылка слишком длинная для QR-кода')}
}
helper.append(qrBox)
chrome.tabs.onActivated.addListener(()=>qrBox.replaceChildren())
chrome.tabs.onUpdated.addListener((id,changes,t)=>{if(changes.url&&t.active)qrBox.replaceChildren()})

// Opt in for ordinary HTTP(S) pages. Browser-internal pages stay untouched.
const monoId='kumo-monochrome'
const monoLabel=on=>'Монохром всех сайтов · '+(on?'Вкл':'Выкл')
const monoButton=tool(monoLabel(false),async b=>{
 const on=!(await chrome.scripting.getRegisteredContentScripts({ids:[monoId]})).length
 const matches=['https://*/*','http://*/*']
 if(on){
  if(!await chrome.permissions.request({origins:matches}))throw Error('Для монохрома нужен доступ к сайтам')
  await chrome.scripting.registerContentScripts([{id:monoId,matches,js:['mono.js','mono-on.js'],runAt:'document_idle'}])
 }else await chrome.scripting.unregisterContentScripts({ids:[monoId]})
 b.textContent=monoLabel(on)
 const open=await chrome.tabs.query({url:matches})
 const runs=await Promise.allSettled(open.filter(t=>!t.discarded).map(t=>chrome.scripting.executeScript({target:{tabId:t.id},func:kumoMono,args:[on]})))
 if(runs.some(r=>r.status==='rejected'))statusLine.textContent='На некоторых защищённых страницах изменение темы недоступно'
})
chrome.scripting.getRegisteredContentScripts({ids:[monoId]}).then(r=>monoButton.textContent=monoLabel(!!r.length))
