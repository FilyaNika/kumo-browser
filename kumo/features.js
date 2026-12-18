// Kumo Browser · FilyaNika. Runs only on the packaged new tab.
function field(label,value='',type='text'){
 const row=document.createElement('label'),input=document.createElement('input')
 row.className='k-field';row.append(label,input);actions.append(row)
 input.type=type;input.value=value;input.autocomplete='off'
 return input
}
function message(text){
 const p=document.createElement('p');p.className='k-help';p.textContent=text;actions.append(p);return p
}
function web(value){
 if(typeof value!=='string')throw Error('Нужна веб-ссылка')
 const u=new URL(value)
 if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('Нужна ссылка HTTP или HTTPS без пароля')
 return u
}
function command(name,key,link){
 name=name.trim();key=key.trim().toLowerCase().replace(/^!/,'');link=link.trim()
 if(!name||name.length>60||!/^[a-zа-яё0-9_-]{1,24}$/i.test(key)||['g','y','d','yt','gh','wiki','b'].includes(key))throw Error('Проверьте название и команду. Встроенные команды уже заняты.')
 if(link.split('{query}').length!==2||web(link).origin!==web(link.replace('{query}','test')).origin)throw Error('Укажите {query} один раз в пути или параметрах ссылки')
 return {name,key,link}
}
function shortcut(s){
 const m=s.trim().match(/^!(\S+)\s+(.+)$/)
 const cmd=m&&pref.shortcuts?.find(v=>v.key===m[1].toLowerCase())
 if(cmd)return cmd.link.replace('{query}',encodeURIComponent(m[2]))
}
function editCommands(index=-1){
 openPanel('Команды поиска')
 const list=pref.shortcuts||[],old=list[index]
 const name=field('Название',old?.name),key=field('Команда',old?.key),link=field('Ссылка',old?.link)
 key.placeholder='!map';link.placeholder='https://maps.google.com/?q={query}'
 const tip=message('Например, !map Казань. Нажмите на команду ниже, чтобы изменить её.')
 option('Сохранить',()=>{
  try{
   const next=command(name.value,key.value,link.value)
   if(list.some((v,i)=>i!==index&&v.key===next.key))throw Error('Такая команда уже есть')
   list[old?index:list.length]=next;pref.shortcuts=list;save();editCommands()
  }catch(e){tip.textContent=e.message}
 },'plus')
 if(old)option('Удалить',()=>{list.splice(index,1);save();editCommands()},'minus')
 list.forEach((v,i)=>option('!'+v.key+' · '+v.name,()=>editCommands(i),'right'))
 option('Назад',browserSettings,'left')
}
async function exportKumo(){
 const {history,...settings}=pref;settings.sleep=!!(await chrome.storage.local.get('sleep')).sleep
 const tree=await chrome.bookmarks.getTree()
 const clean=n=>n.url?{title:n.title,url:n.url}:{title:n.title,children:n.children.map(clean)}
 const data={kumo:1,settings,bookmarks:tree[0].children.map(clean)}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download='Kumo-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function validateBackup(data){
 if(data.kumo!==1||!Array.isArray(data.bookmarks))throw Error('Файл другого формата')
 const s=data.settings
 if(!Object.hasOwn(engines,s.engine)||!/^\d{1,3},\d{1,3},\d{1,3}$/.test(s.tint)||typeof s.tint!=='string')throw Error('Ошибка настроек')
 const next={engine:s.engine,tint:s.tint,history:pref.history}
 for(const k of ['quiet','plain','paused','classic','unified','pulse','blockAds','sleep','updateChecks'])if(typeof s[k]==='boolean')next[k]=s[k]
 next.shortcuts=(s.shortcuts||[]).map(v=>command(v.name,v.key,v.link))
 next.pins=s.pins.map(([k,u])=>{if(typeof k!=='string'||!k.trim())throw Error('Пустое название');return [k,web(u).href]})
 next.marks=(s.marks||[]).map(u=>web(u).href)
 if(['original','sphere','wave','galaxy','text'].includes(s.shape))next.shape=s.shape
 if(typeof s.word==='string')next.word=s.word.slice(0,12)
 if(Number.isInteger(s.dots)&&s.dots>=500&&s.dots<=10000)next.dots=s.dots
 if(typeof s.speed==='number'&&s.speed>=.1&&s.speed<=3)next.speed=s.speed
 let count=0,skipped=0
 function check(n,depth=0){
  if(depth>32||++count>10000||typeof n.title!=='string')throw Error('Некорректное дерево закладок')
  if(typeof n.url==='string'){
   try{return {title:n.title,url:web(n.url).href}}catch{skipped++;return null}
  }
  return {title:n.title,children:n.children.map(c=>check(c,depth+1)).filter(Boolean)}
 }
 return {next,tree:data.bookmarks.map(n=>check(n)).filter(Boolean),skipped}
}
async function restore({next,tree}){
 const root=await chrome.bookmarks.create({title:'Kumo · '+new Date().toLocaleString('ru')})
 async function addTree(nodes,parentId){
  for(const {title,url,children} of nodes){
   const b=await chrome.bookmarks.create(url?{parentId,title,url}:{parentId,title})
   if(children)await addTree(children,b.id)
  }
 }
 try{
  await addTree(tree,root.id)
  await chrome.storage.local.set({sleep:!!next.sleep});localStorage.kumo=JSON.stringify(next)
 }catch(e){await chrome.bookmarks.removeTree(root.id);throw e}
 location.reload()
}
function transfer(){
 openPanel('Перенос данных')
 const tip=message('Настройки Kumo, быстрые сайты и закладки Chromium в одном JSON. История, пароли, заметки и cookies не включаются.')
 option('Экспортировать',()=>exportKumo().catch(e=>tip.textContent=e.message),'down')
 const input=document.createElement('input');input.type='file';input.accept='.json'
 option('Импортировать',()=>input.click(),'plus')
 input.onchange=async()=>{
  try{
   const f=input.files[0];if(!f)return
   if(f.size>8*1024*1024)throw Error('Максимальный размер — 8 МБ')
   const parsed=validateBackup(JSON.parse(await f.text()))
   openPanel('Применить настройки?')
   const status=message('Настройки Kumo будут заменены. Закладки добавятся в отдельную папку. Пропущено небезопасных или служебных ссылок: '+parsed.skipped)
   const confirm=option('Применить',()=>{confirm.disabled=true;restore(parsed).catch(e=>{status.textContent=e.message;confirm.disabled=false})})
   option('Отмена',browserSettings)
  }catch(e){tip.textContent=e.message}
 }
 option('Назад',browserSettings,'left')
}
function newer(tag,current){
 if(!/^v?\d+\.\d+\.\d+$/.test(tag))return false
 const a=tag.replace(/^v/,'').split('.').map(Number),b=current.split('.').map(Number)
 for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]>b[i]
 return false
}
async function checkVersion(manual=false){
 if(!manual&&pref.updateChecks===false)return
 const version=chrome.runtime.getManifest().version
 try{
  let {release}=await chrome.storage.local.get('release')
  if(manual||!release||Date.now()-release.time>86400000){
   const response=await fetch('https://api.github.com/repos/FilyaNika/kumo-browser/releases/latest',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8500)})
   if(!response.ok)throw Error()
   const data=await response.json()
   release={tag:data.tag_name,time:Date.now()}
   await chrome.storage.local.set({release})
  }
  if(newer(release.tag,version)){
   if(manual)dismiss()
   const banner=document.createElement('button')
   banner.id='k-update';banner.textContent='Доступна Kumo '+release.tag+' ↗'
   banner.onclick=()=>chrome.tabs.create({url:'https://github.com/FilyaNika/kumo-browser/releases/latest'})
   $('#k-update')?.remove();document.body.append(banner)
  }else if(manual){dismiss();notice('Установлена версия '+version+'. Новых релизов нет.')}
 }catch{if(manual){dismiss();notice('Не удалось проверить GitHub. Повторите позже.')}}
}
checkVersion()

function extraSettings(){
 option('Облако',cloudPanel,'cloud')
 option('Реклама и трекеры · '+(pref.blockAds?'Блокируются':'Без фильтра'),async()=>{try{await protection(!pref.blockAds);browserSettings()}catch{dismiss();notice('Не удалось изменить фильтр')}} ,'focus')
 option('Перенос данных',transfer,'down')
 option('Команды поиска',editCommands.bind(null,-1),'search')
 option('Проверить обновления · '+chrome.runtime.getManifest().version,()=>checkVersion(true),'reload')
 option('Автопроверка GitHub · '+(pref.updateChecks===false?'Выкл':'Вкл'),()=>{pref.updateChecks=pref.updateChecks===false;save();browserSettings()})
}
async function protection(enable){
 const api=chrome.declarativeNetRequest
 await api.updateEnabledRulesets(enable?{enableRulesetIds:['shield']}:{disableRulesetIds:['shield']})
 pref.blockAds=enable;save()
}
chrome.declarativeNetRequest.getEnabledRulesets().then(async ids=>{
 if((pref.blockAds===true)!==ids.includes('shield'))await protection(pref.blockAds===true)
}).catch(()=>notice('Не удалось применить фильтр'))
function cloudPanel(){
 openPanel('Облако')
 option('Форма и текст',shapes,'cloud')
 option('Пульс при воспроизведении · '+(pref.pulse!==false?'Вкл':'Выкл'),()=>{pref.pulse=pref.pulse===false;save();cloudPanel()},'play')
 for(const [k,label,min,max,step] of [['dots','Лимит точек',500,9860,10],['speed','Скорость',.1,3,.1]]){
  const input=field(label,'','range')
  input.min=min;input.max=max;input.step=step;input.value=pref[k]??(k==='speed'?1:9860)
  const update=()=>{input.parentNode.firstChild.data=label+' · '+input.value+(k==='speed'?'×':'')}
  update();input.oninput=()=>{update();pref[k]=Number(input.value);draw(phase)}
  input.onchange=save
 }
 option(pref.paused?'Продолжить':'Пауза',()=>{toggleMotion();cloudPanel()},'pause')
 option('Готово',()=>{save();dismiss()},'right')
}
const beats=new BroadcastChannel('kumo-beat')
beats.onmessage=e=>{
 if(!document.hidden)ambient.audio(Number(e.data.low)||0,Number(e.data.high)||0)
}
function shapes(){
 openPanel('Форма облака')
 const word=field('Текст до 12 символов',pref.word||'KUMO');word.maxLength=12
 for(const [id,title] of [['original','Живое облако'],['sphere','Сфера'],['wave','Волна'],['galaxy','Галактика'],['text','Текст']]){
  option(title+((pref.shape||'original')===id?'  ✓':''),()=>{
   pref.shape=id;pref.word=word.value.trim()||'KUMO';pref.classic=false;apply();dismiss()
  },'cloud')
 }
}
function particleScene(t){
 if(gpu?.surface.isConnected)gpu.surface.replaceWith(canvas)
 if(canvas.width!==850){canvas.width=850;canvas.height=680}
 const kind=pref.shape,n=pref.dots||9860
 c.setTransform(1,0,0,1,425,340);c.clearRect(-425,-340,850,680)
 if(kind==='text'&&particleScene.word!==pref.word){
  const mask=document.createElement('canvas');mask.width=800;mask.height=300
  const p=mask.getContext('2d');p.font='bold 225px system-ui';p.textBaseline='middle';p.textAlign='center'
  p.fillText(pref.word||'KUMO',400,150,760)
  const data=p.getImageData(0,0,800,300).data,pts=[]
  for(let y=0;y<300;y+=2)for(let x=0;x<800;x+=2)if(data[(y*800+x)*4+3]>100)pts.push([x-400,y-150])
  scatter(pts);particleScene.pts=pts;particleScene.word=pref.word
 }
 const pts=particleScene.pts,rot=t*.35,co=Math.cos(rot),si=Math.sin(rot)
 c.fillStyle='#fff'
 for(let i=0;i<Math.min(n,kind==='text'?pts.length:mesh.length);i++){
  let x,y,d
  const [u,v,z]=mesh[i]
  if(kind==='text'){[x,y]=pts[i];y+=5*Math.sin(.014*x+t*2);d=.5*Math.sin(t+i)}
  else if(kind==='wave'){const col=Math.ceil(Math.sqrt(n*1.6));x=760*((i%col)/col-.5);d=Math.floor(i/col)*col/n-.5;y=290*d+74*Math.sin(.012*x+4*d+t)+36*Math.cos(d*7-t)}
  else if(kind==='galaxy'){
   const r=355*Math.sqrt((i+.5)/n),a=i%4*Math.PI/2+.011*r+rot+u*.44
   x=r*Math.cos(a);y=.58*r*Math.sin(a)+v*(35-r*.07);d=z*.45+.45-r/600
  }else{x=254*(u*co-z*si);y=v*254;d=z*co+u*si}
  c.globalAlpha=.61+.37*d;c.fillRect(x,y,2.4+d,2.4+d)
 }
 c.globalAlpha=1
}
async function palette(){
 if(document.querySelector('#scratch')?.open)return
 palette.source=null;find.oninput=results
 commands()
 const [open,marks]=await Promise.all([chrome.tabs.query({}),chrome.bookmarks.getTree()])
 const list=open.map(tab=>['Вкладка · '+(tab.title||tab.url||'Kumo'),async()=>{
  await chrome.windows.update(tab.windowId,{focused:true});await chrome.tabs.update(tab.id,{active:true})
 },'cloud'])
 function walk(nodes){
  for(const item of nodes){
   if(item.children)walk(item.children)
   else if(/^https?:\/\//i.test(item.url))list.push(['Закладка · '+(item.title||item.url),()=>go(item.url),'star'])
  }
 }
 walk(marks)
 if(await chrome.permissions.contains({permissions:['history']})){
  let pending
  const query=async()=>{
   const value=find.value.trim()
   const hits=await chrome.history.search({text:value,startTime:0,maxResults:100}).catch(()=>[])
   if(!modal.open||find.hidden||value!==find.value.trim()||palette.source!==list)return
   const rows=hits.filter(item=>/^https?:\/\//i.test(item.url)).map(item=>
    ['История · '+(item.title||'')+' '+item.url,()=>go(item.url),'reload'])
   palette.list=[...list,...rows]
   if(!pos)results()
  }
  palette.source=list
  find.oninput=()=>{results();clearTimeout(pending);pending=setTimeout(query,180)}
  query()
 }else list.unshift(['Подключить историю Chromium',async()=>{
  if(await chrome.permissions.request({permissions:['history']}))palette()
  else notice('Доступ к истории не предоставлен')
 },'reload'])
 palette.list=list
 if(modal.open&&!find.hidden)results()
}
if(location.hash==='#palette')palette()
window.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.code==='KeyK'){e.preventDefault();e.stopImmediatePropagation();palette()}
},true)
