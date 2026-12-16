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
 let state={}
 function paint(){
  const el=document.documentElement
  if(!el)return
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
