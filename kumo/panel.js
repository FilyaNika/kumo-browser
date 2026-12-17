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
 connect()
 files=Array.from(e.target.files);$('#list').replaceChildren()
 files.forEach((f,j)=>{const b=document.createElement('button');b.textContent=f.name;b.onclick=()=>play(j);$('#list').append(b)})
 play(0)
}
audio.onplay=()=>$('#disc').style.animationPlayState='running'
audio.onpause=()=>$('#disc').style.animationPlayState='paused'
$('#prev').onclick=()=>play(i-1);$('#next').onclick=()=>play(i+1)
audio.onended=()=>{if(files.length>1)play(i+1)}
// One analyser per panel. Only a normalized bass level is sent to visible new tabs.
const beats=new BroadcastChannel('kumo-beat')
let ctx,analyser,bin,beatFrame,avg=0,lastBeat=0
function monitor(now){
 if(!analyser||audio.paused)return
 if(now-lastBeat>33){
  lastBeat=now;analyser.getByteFrequencyData(bin)
  let sum=0
  for(let i=1;i<=5;i++)sum+=bin[i]
  sum/=1275;avg=.9*avg+.1*sum
  beats.postMessage(Math.min(1,Math.max(0,3*(sum-avg)+sum*.4)))
 }
 beatFrame=requestAnimationFrame(monitor)
}
function connect(){
 if(ctx){ctx.resume().catch(()=>{});return}
 if(!window.AudioContext)return
 ctx=new AudioContext()
 analyser=ctx.createAnalyser();analyser.fftSize=1024;analyser.smoothingTimeConstant=.48
 bin=new Uint8Array(analyser.frequencyBinCount)
 ctx.createMediaElementSource(audio).connect(analyser).connect(ctx.destination)
 ctx.resume().catch(()=>{})
}
document.addEventListener('pointerdown',()=>{if(ctx?.state==='suspended')ctx.resume()})
audio.addEventListener('play',()=>{cancelAnimationFrame(beatFrame);monitor(performance.now())})
audio.addEventListener('pause',()=>{cancelAnimationFrame(beatFrame);beats.postMessage(0)})
