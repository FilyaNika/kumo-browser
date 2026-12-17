// Only runs on the four music origins. No credentials or audio samples.
(()=>{
 const h=location.hostname, sc=h==='soundcloud.com',sp=h==='open.spotify.com',ym=h==='music.youtube.com'
 const selectors=sc?['.playControl','.skipControl__previous','.skipControl__next','.playbackSoundBadge__titleLink','.playbackSoundBadge__lightLink']:
 sp?['[data-testid="control-button-playpause"]','[data-testid="control-button-skip-back"]','[data-testid="control-button-skip-forward"]','[data-testid="context-item-link"]','[data-testid="context-item-info-artist"]']:
 ym?['ytmusic-player-bar #play-pause-button','ytmusic-player-bar .previous-button','ytmusic-player-bar .next-button','ytmusic-player-bar .title','ytmusic-player-bar .byline']:
 ['.ytp-play-button','.ytp-prev-button','.ytp-next-button','ytd-watch-metadata h1','#owner #channel-name']
 async function run({op,value}){
  const [toggle,prev,next,title,artist]=selectors.map(s=>document.querySelector(s))
  const m=[...document.querySelectorAll('video,audio')].filter(v=>v.currentSrc||v.srcObject).sort((a,b)=>Number(a.paused)-Number(b.paused))[0]
  const can=b=>!!b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&getComputedStyle(b).display!=='none'
  const seek=!!m&&Number.isFinite(m.duration)&&m.duration>0
  if(op==='toggle'){
   if(can(toggle))toggle.click()
   else if(m){if(m.paused)await m.play();else m.pause()}
   else throw Error()
  }
  if(op==='prev'||op==='next'){
   const b=op==='prev'?prev:next
   if(!can(b))throw Error()
   b.click()
  }
  if(op==='seek'&&seek&&Number.isFinite(value))m.currentTime=m.duration*Math.min(1,Math.max(0,value))
  const playing=m?!m.paused:sc?toggle?.classList.contains('playing'):/pause|пауз|приостанов/i.test(toggle?.getAttribute('aria-label')||toggle?.title||'')
  return {title:(title?.textContent.trim()||document.title).slice(0,160),artist:artist?.textContent.trim().slice(0,120),playing:!!playing,
   ready:can(toggle)||!!m,prev:can(prev),next:can(next),duration:seek?m.duration:0,elapsed:seek?m.currentTime:0}
 }
 chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(sender.id!==chrome.runtime.id||msg?.type!=='kumo-media')return
  run(msg).then(reply,()=>reply({error:true}))
  return true
 })
})()
