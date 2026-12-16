const $=s=>document.querySelector(s), audio=$('audio')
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
let files=[],i=0
function play(j){
 if(!files.length)return
 i=(j+files.length)%files.length
 if(audio.src)URL.revokeObjectURL(audio.src)
 audio.src=URL.createObjectURL(files[i]);$('#track').textContent=files[i].name
 Array.from($('#list').children).forEach((el,k)=>el.classList.toggle('active',i===k))
 audio.play().catch(()=>$('#track').textContent='Не удалось открыть '+files[i].name)
}
$('input').onchange=e=>{
 files=Array.from(e.target.files);$('#list').replaceChildren()
 files.forEach((f,j)=>{const b=document.createElement('button');b.textContent=f.name;b.onclick=()=>play(j);$('#list').append(b)})
 play(0)
}
audio.onplay=()=>$('#disc').style.animationPlayState='running'
audio.onpause=()=>$('#disc').style.animationPlayState='paused'
$('#prev').onclick=()=>play(i-1);$('#next').onclick=()=>play(i+1)
audio.onended=()=>{if(files.length>1)play(i+1)}
