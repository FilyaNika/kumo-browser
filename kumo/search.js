(()=>{
 const h=location.hostname
 function scope(){
  const p=location.pathname
  if(h==='github.com')return p==='/search'
  if(h==='www.youtube.com')return p==='/results'
  if(h.endsWith('.wikipedia.org'))return p.startsWith('/wiki/Special:Search')||(p==='/w/index.php'&&new URLSearchParams(location.search).has('search'))
  if(h.includes('google.'))return /^\/(search|webhp|imghp|images)?\/?$/.test(p)
  if(h.includes('yandex.')||h==='ya.ru')return p==='/'||/^\/(search|images|video)(\/|$)/.test(p)
  return p==='/'||/^\/(search|images|videos|news|web|chat|html)(\/|$)/.test(p)
 }
 // Google's left navigation can be a plain fixed container with no ARIA role.
 // Sample its visible edge only at navigation/layout changes, never on a timer.
 function rail(){
  document.querySelectorAll('[data-kumo-rail]').forEach(n=>n.removeAttribute('data-kumo-rail'))
  if(!document.documentElement?.hasAttribute('data-kumo-google')||innerWidth<720)return
  const hits=new Set()
  for(const node of document.elementsFromPoint(10,Math.floor(innerHeight/2))){
   for(let p=node;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){
    if(hits.has(p))continue
    hits.add(p)
    if(!p.matches('div,nav,aside,section,header,g-scrolling-carousel'))continue
    const box=p.getBoundingClientRect()
    if(box.left>=-2&&box.left<24&&box.width>=32&&box.width<=210&&box.height>innerHeight*.65){
     p.setAttribute('data-kumo-rail','')
    }
   }
  }
 }
 let frame=0
 function queueRail(){
  if(!h.startsWith('www.google.')||frame)return
  frame=requestAnimationFrame(()=>{frame=0;rail()})
 }
 window.addEventListener('load',queueRail)
 window.addEventListener('resize',queueRail)
 document.addEventListener('DOMContentLoaded',queueRail)
 let state={}
 function paint(){
  const el=document.documentElement
  if(!el)return
  queueRail()
  if(scope()&&state.unified!==false){
   el.setAttribute('data-kumo','on')
   el.toggleAttribute('data-kumo-google',h.startsWith('www.google.'))
   el.style.setProperty('--k-accent','rgb('+(state.tint||'225,230,240')+')')
  }else{
   el.removeAttribute('data-kumo');el.removeAttribute('data-kumo-google');el.style.removeProperty('--k-accent')
  }
 }
 if(!document.documentElement){
  const first=new MutationObserver(()=>{if(document.documentElement){first.disconnect();paint()}})
  first.observe(document,{childList:true})
 }
 paint()
 chrome.storage.local.get(['unified','tint']).then(x=>{state=x;paint()})
 chrome.storage.onChanged.addListener((delta,area)=>{
  if(area!=='local')return
  for(const key of ['unified','tint'])if(delta[key])state[key]=delta[key].newValue
  paint()
 })
 for(const event of ['pageshow','popstate','yt-navigate-finish','turbo:load'])window.addEventListener(event,paint)
 window.navigation?.addEventListener('currententrychange',paint)
})()
