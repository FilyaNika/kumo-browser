const $=s=>document.querySelector(s)
function show(k){
 for(const id of ['music','sites'])$('#'+id).setAttribute('aria-pressed',String(k===id))
 $('#quick').hidden=k==='music';$('#player').hidden=k!=='music'
}
for(const id of ['music','sites'])$('#'+id).onclick=()=>{show(id);chrome.storage.local.set({panel:id})}
chrome.storage.local.get('panel').then(x=>show(x.panel||'sites'))
chrome.storage.onChanged.addListener(d=>{if(d.panel)show(d.panel.newValue)})
for(const id of ['bookmarks','downloads'])$('#'+id).onclick=()=>chrome.tabs.create({url:'chrome://'+id+'/'})
function draw(){
 $('#links').replaceChildren()
 for(const [name,url] of JSON.parse(localStorage.kumo||'{}').pins||[]){
  if(!/^https?:\/\//i.test(url))continue
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>chrome.tabs.create({url});$('#links').append(b)
 }
}
draw();window.addEventListener('storage',draw)
;(()=>{
const catalog=[
 ['SoundCloud','soundcloud.com','/search/sounds?q='],
 ['Spotify','open.spotify.com','/search/'],
 ['YouTube','www.youtube.com','/results?search_query='],
 ['YT Music','music.youtube.com','/search?q=']
]
const index=url=>{try{const u=new URL(url);return catalog.findIndex(s=>u.origin==='https://'+s[1])}catch{return -1}}
let selected=Math.max(0,catalog.findIndex(s=>s[1]===localStorage.musicHost)),id,locked=false,auto=true,epoch=0,playing=false,drag=false
const beats=new BroadcastChannel('kumo-beat')
const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
function icon(key,d){$('#'+key).innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'}
icon('prev','M4 4h3v16H4zm16 0L8 12l12 8z')
icon('next','M17 4h3v16h-3zM4 4l12 8-12 8z')
function choose(i,tab){
 locked=false;selected=i;localStorage.musicHost=catalog[i][1];id=tab;auto=false;epoch++;refresh()
}
catalog.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(i);$('#services').append(b)
})
async function open(url,i){
 const tab=await chrome.tabs.create({url});choose(i,tab.id)
}
$('#findTrack').onsubmit=e=>{
 e.preventDefault()
 const q=$('#query').value.trim()
 if(!q)return $('#go').click()
 const [,host,path]=catalog[selected]
 if(/^https?:\/\//i.test(q)){
  if(!URL.canParse(q)){$('#query').setCustomValidity('Проверьте ссылку');return $('#query').reportValidity()}
  const u=new URL(q)
  if(u.hostname==='youtube.com')u.hostname='www.youtube.com'
  if(u.hostname==='youtu.be'){const v=u.pathname.slice(1);u.hostname='www.youtube.com';u.pathname='/watch';u.searchParams.set('v',v)}
  if(index(u)<0||u.username||u.password)return $('#query').setCustomValidity('Вставьте HTTPS-ссылку на один из четырёх сервисов.')||$('#query').reportValidity()
  return open(u.href,index(u))
 }
 return open('https://'+host+path+encodeURIComponent(q),selected)
}
$('#query').oninput=()=>$('#query').setCustomValidity('')
$('#go').onclick=async()=>{
 if(!id)return open('https://'+catalog[selected][1]+'/',selected)
 try{const tab=await chrome.tabs.get(id);if(index(tab.url)===selected)await chrome.tabs.update(id,{active:true})}catch{refresh()}
}
$('#transfer').onclick=async()=>{
 const box=$('#handoff')
 if(box.hasChildNodes()){box.replaceChildren();return}
 try{const tab=await chrome.tabs.get(id);if(index(tab.url)===selected)await showQR(tab,box)}
 catch(e){box.textContent=e.message}
}
$('#source').onchange=e=>{choose(selected,Number(e.target.value));locked=true}
async function send(op,value){
 if(!id)return {}
 try{return await chrome.tabs.sendMessage(id,{type:'kumo-media',op,value},{frameId:0})||{}}catch{return {error:true}}
}
for(const op of ['prev','toggle','next'])$('#'+op).onclick=async()=>{
 const state=await send(op)
 if(state.error){$('#help').textContent='Обновите вкладку сервиса и запустите трек на сайте.';return}
 refresh()
}
$('#seek').oninput=()=>{drag=true}
$('#seek').onchange=async e=>{await send('seek',Number(e.target.value)/1000);drag=false;refresh()}
$('#seek').onblur=()=>drag=false
async function refresh(){
 if($('#player').hidden||document.hidden){playing=false;return}
 const seq=++epoch
 const all=(await chrome.tabs.query({currentWindow:true})).filter(t=>index(t.url)>=0)
 if(seq!==epoch)return
 if(auto&&all.length){
  const first=all.find(t=>t.audible)||all.find(t=>t.active)||all.find(t=>index(t.url)===selected)||all[0]
  selected=index(first.url);id=first.id;auto=false
 }
 const tabs=all.filter(t=>index(t.url)===selected)
 const current=tabs.find(t=>t.id===id)
 if(!current)locked=false
 const watch=t=>selected===2&&/^https:\/\/www\.youtube\.com\/(watch|shorts|live)/.test(t.url)
 const tab=locked?current:tabs.find(t=>t.audible&&t.active)||tabs.find(t=>t.audible)||tabs.find(t=>t.active&&watch(t))||(current&&watch(current)?current:null)||tabs.find(watch)||current||tabs[0]
 $('#transfer').hidden=!tab
 if(id!==tab?.id||$('#handoff').dataset.url!==(tab?.url||'')){
  $('#handoff').replaceChildren();$('#handoff').dataset.url=tab?.url||''
 }
 id=tab?.id
 const state=await send('state')
 if(seq!==epoch)return
 const name=catalog[selected][0]
 Array.from($('#services').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
 const list=$('#source');list.hidden=tabs.length<2
 const signature=JSON.stringify(tabs.map(t=>[t.id,t.title]))
 if(list.dataset.key!==signature){
  list.replaceChildren(...tabs.map(t=>new Option(t.title,t.id)));list.dataset.key=signature
 }
 if(id)list.value=String(id)
 playing=!!state.playing
 $('#disc').style.animationPlayState=playing?'running':'paused'
 $('#track').textContent=state.title||tab?.title||name
 $('#artist').textContent=state.artist||(tab?name:'Поиск по музыке')
 $('#go').textContent=tab?'К вкладке · '+name:'Открыть '+name
 $('#controls').hidden=!state.ready
 $('#prev').title=state.restart?'С начала':'Предыдущий трек'
 $('#prev').setAttribute('aria-label',$('#prev').title)
 $('#prev').disabled=!state.prev;$('#next').disabled=!state.next
 const label=playing?'Пауза':'Воспроизвести'
 if($('#toggle').getAttribute('title')!==label){
  $('#toggle').setAttribute('aria-label',label);$('#toggle').title=label
  icon('toggle',playing?'M5 4h5v16H5zm9 0h5v16h-5z':'M6 3l15 9-15 9z')
 }
 $('#timeline').hidden=!state.duration
 if(state.duration&&!drag){
  $('#seek').value=1000*state.elapsed/state.duration
  $('#elapsed').textContent=time(state.elapsed);$('#duration').textContent=time(state.duration)
 }
 $('#help').textContent=state.error?'Обновите вкладку сервиса и запустите трек на сайте.':(state.ready?'Музыка продолжит играть, если закрыть панель.':'Запустите трек на сайте. Оставьте вкладку открытой.')+(selected===1?' Для Spotify могут понадобиться вход и Widevine.':'')
}
new MutationObserver(refresh).observe($('#player'),{attributes:true,attributeFilter:['hidden']})
document.addEventListener('visibilitychange',refresh)
setInterval(refresh,950);refresh()
// Synthetic pulse follows playback state. Kumo never captures streaming audio.
setInterval(()=>{if(playing&&!document.hidden&&!$('#player').hidden)beats.postMessage(.48*(1+Math.cos(performance.now()*Math.PI/300)))},80)
})()
