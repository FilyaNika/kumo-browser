const ambient=(()=>{
 const a={x:3,y:3,dx:3,dy:3,low:0,high:0,wind:0,clear:false,snow:false,typing:0,end:0}
 const read=k=>{try{return localStorage.getItem(k)}catch{return null}}
 a.end=Number(read('kumoTimer'))||0
 let last=0,beat=0,low=0,high=0,flakes
 a.remaining=()=>Math.max(0,Math.ceil((a.end-Date.now())/1000))
 a.weather=data=>{
  const code=data?.code
  a.wind=Math.min(1,Math.max(0,Number(data?.wind)||0)/50)
  a.clear=code===0
  a.snow=(code>=71&&code<=77)||code===85||code===86
 }
 a.audio=(b,h)=>{low=b;high=h;beat=performance.now()}
 a.step=now=>{
  const play=pref.pulse!==false&&now-beat<300
  a.low+=((play?low:0)-a.low)*.22
  a.high+=((play?high:0)-a.high)*.3
  a.typing*=.945
  a.x+=(a.dx-a.x)*.22;a.y+=(a.dy-a.y)*.22
  return (a.clear?.78:1)+a.typing*.52+a.low*.18
 }
 a.paint=(el,t)=>{
  const left=a.remaining()
  const scale=(a.clear?.91:1)*(left?.76+.24*left/1500:1)*(1+.12*a.low)
  el.style.scale=scale.toFixed(3)
  el.style.translate=a.wind?(a.wind*6*Math.sin(.82*t)).toFixed(2)+'% 0':''
  el.style.filter=a.high>.02?'brightness('+(1+a.high*.6).toFixed(2)+')':''
  if(flakes)flakes.hidden=!a.snow||pref.paused||pref.quiet
 }
 addEventListener('DOMContentLoaded',()=>{
  const clock=$('#clock')
  clock.tabIndex=0;clock.setAttribute('role','button')
  const sync=()=>{stamp='';tick();clock.setAttribute('aria-pressed',String(!!a.remaining()))}
  clock.onclick=()=>{
   a.end=a.remaining()?0:Date.now()+1500000
   try{localStorage.setItem('kumoTimer',String(a.end))}catch{}
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)clock.animate([{opacity:.25,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:320})
   sync()
  }
  clock.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();clock.click()}}
  addEventListener('storage',e=>{if(e.key==='kumoTimer'){a.end=Number(e.newValue)||0;sync()}})
  sync()
  const q=$('#q')
  q.addEventListener('input',()=>{
   const now=performance.now()
   a.typing=now-last<280?Math.min(1,a.typing+.38):.1;last=now
  })
  const surface=()=>$('main>canvas:first-child')
  document.addEventListener('pointermove',e=>{
   const el=surface()
   if(!el||pref.paused||e.pointerType==='touch'||modal.open)return
   const r=el.getBoundingClientRect()
   if(!r.width||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){a.dx=a.dy=3;return}
   a.dx=2*(e.clientX-r.left)/r.width-1;a.dy=1-2*(e.clientY-r.top)/r.height
  },{passive:true})
  document.documentElement.addEventListener('pointerleave',()=>a.dx=a.dy=3)
  flakes=document.createElement('div');flakes.id='snowDots';flakes.hidden=true
  flakes.setAttribute('aria-hidden','true')
  for(let n=0;n<13;n++){
   const dot=document.createElement('i')
   dot.style.cssText='left:'+(24+n*37%52)+'%;animation-delay:-'+(n*.71)+'s;animation-duration:'+(3+n%5*.57)+'s'
   flakes.append(dot)
  }
  $('main').append(flakes)
  function position(){
   const el=surface()
   if(el)Object.assign(flakes.style,{left:el.offsetLeft+'px',top:el.offsetTop+'px',width:el.offsetWidth+'px',height:el.offsetHeight+'px'})
  }
  const observer=new ResizeObserver(position)
  observer.observe($('main'));observer.observe($('#search'));position()
  const pad=document.createElement('dialog')
  pad.id='scratch';pad.setAttribute('aria-label','Блокнот')
  pad.innerHTML='<header><b>Блокнот</b><button aria-label="Закрыть">×</button></header><textarea maxlength="32000" placeholder="Мысли и ссылки…" aria-label="Текст заметки"></textarea><small></small>'
  document.body.append(pad)
  const text=pad.querySelector('textarea'),status=pad.querySelector('small')
  pad.querySelector('button').onclick=()=>pad.close()
  pad.addEventListener('click',e=>{if(e.target===pad&&e.clientX<pad.getBoundingClientRect().left)pad.close()})
  text.oninput=()=>{
   try{localStorage.setItem('kumoScratch',text.value);status.textContent='Сохранено на устройстве'}catch{status.textContent='Не удалось сохранить'}
  }
  a.notes=()=>{if(modal.open)dismiss();text.value=read('kumoScratch')||'';status.textContent='Только на этом устройстве';pad.showModal();text.focus()}
  const pen=document.createElement('button')
  pen.id='pen';pen.title='Блокнот';pen.setAttribute('aria-label',pen.title)
  pen.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h9M4 4v16h16v-8M9 15l1-4 9-9 3 3-9 9z"/></svg>'
  pen.onclick=a.notes
  ;($('#options')||$('#quickSites')).after(pen)
  addEventListener('keydown',e=>{if(pad.open){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();pad.close()}}},true)
 })
 return a
})()
