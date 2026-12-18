
const $=s=>document.querySelector(s),paths={
cloud:'M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8Z',
close:'M6 6l12 12M6 18 18 6',minus:'M5 12h14',focus:'M3 9V5q0-2 2-2h4m6 0h4q2 0 2 2v4m0 6v4q0 2-2 2h-4m-6 0H5q-2 0-2-2v-4',pause:'M9 5v14m6-14v14',play:'M7 4v16l13-8Z',plus:'M5 12h14M12 5v14',left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',reload:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',home:'M3 10l9-7 9 7v10h-7v-6h-4v6H3Z',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',menu:'M4 7h16M4 12h16M4 17h16',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',sliders:'M3 8h4m4 0h10M3 16h10m4 0h4M7 6h4v4H7zm6 8h4v4h-4z',down:'M6 9l6 6 6-6',
YouTube:'M5 5h14q3 0 3 7t-3 7H5q-3 0-3-7t3-7zm5 4v6l5-3z',
GitHub:'M8 21v-3q-6-1-5-8l1-2V4l5 2h6l5-2v4q4 8-4 10v3M8 20q-4 1-6-3',
Reddit:'M21 14a9 6 0 1 1-18 0 9 6 0 1 1 18 0M12 8l2-5 5 1M8 13h1m6 0h1m-6 3q2 2 4 0',
Wikipedia:'M2 5l6 15 7-15M9 5l7 15 6-15'}
Object.assign(paths,{
 spark:'M14 5a7 7 0 1 0 2 9m-1 1 6 6 M19 2l1.2 2.8L23 6l-2.8 1.2L19 10l-1.2-2.8L15 6l2.8-1.2Z',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',
 lens:'M3 9V7a3 3 0 0 1 3-3h3l1-2h4l1 2h3a3 3 0 0 1 3 3v2M3 14v3a3 3 0 0 0 3 3h4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M21 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 pip:'M2 5h20v14H2zM12 11h7v5h-7z'})
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i))
// Fixed halftone screen. Each moving volume contributes light to the dots.
const canvas=$('canvas'),c=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const cells=[]
for(let y=0;y<48;y++)for(let x=0;x<60;x++)cells.push([x+.5,y+.5])
let phase=0,previous=0
function cloud(t){
 const a=Math.sin(t),b=Math.sin(t*.73),d=Math.cos(t*.93)
 const shapes=[[
 [14+2*a,16+2*b,7.4,10.6,-.32,1.22],
 [19+2*d,25+2*a,7.5,8.7,-.68,1.02],
 [28+2*b,35+1.6*d,8.1,6.6,.05,1.08],
 [38+2*a,31-2*b,8.3,5.3,-.59,.77],
 [46-1.6*b,21-2*a,6.9,10.8,.32,1.33],
 [28+2*d,11+2*a,3.8,7.5,.45,.44]
 ],
 [[14,27,8,7,0,1.1],[21,21,8,9,0,1],[29,17,10,10,0,1.22],[39,22,8,8,0,1.1],[46,27,8,7,0,1.1],[30,29,16,6,0,1.12]],
 [[15,18,8,9,0,1],[21,16,8,9,0,1.1],[23,27,7,11,-.68,1.15],[37,27,7,11,.68,1.15],[41,17,10,10,0,1.2],[30,34,6,7,0,1.05]],
 [[14,23,6,10,0,1],[21,14,9,5,-.4,1.15],[38,14,9,5,.4,1.1],[46,24,6,10,0,1],[39,34,9,5,-.4,1.15],[22,34,10,5,.4,1.2]]
 ]
 const step=t/4,idx=Math.floor(step)%shapes.length
 const f=Math.min(1,Math.max(0,(step%1-.34)/.66)),blend=f*f*(3-2*f)
 const lobes=shapes[idx].map((row,i)=>row.map((v,j)=>v+(shapes[(idx+1)%shapes.length][i][j]-v)*blend+(j<2?.78*Math.sin(t+i+j*2):0))).map(([x,y,w,h,r,l])=>[x,y,Math.cos(r)/w,Math.sin(r)/w,-Math.sin(r)/h,Math.cos(r)/h,l])
 c.setTransform(20,0,0,20,0,0);c.clearRect(0,0,60,48)
 for(const [x,y] of cells){
  let light=0
  for(const [u,v,p,q,r,s,gain] of lobes){
   const X=x-u,Y=y-v,k=(X*p+Y*q)**2+(X*r+Y*s)**2
   if(k<4)light+=gain*Math.exp(-.59*k*k)
  }
  if(light<.025)continue
  let f=Math.min(1,light),tone=Math.round(255*Math.pow(f,.77))
  c.fillStyle='rgb('+tone+','+tone+','+tone+')'
  c.beginPath();c.arc(x,y,.055+.365*Math.sqrt(f),0,Math.PI*2);c.fill()
 }
}
const wave=$('#wave'),wc=wave.getContext('2d'),mesh=[],tau=Math.PI*2
function sphere(rows,cols,out){
 for(let j=0;j<rows;j++){
  const v=Math.PI*((j+.5)/rows-.5),r=Math.cos(v),y=Math.sin(v),N=Math.round(cols*r)
  for(let i=0;i<N;i++){
   const u=tau*i/N
   out.push([r*Math.cos(u),y,r*Math.sin(u),r*Math.sin(u*3+2*v),r*Math.cos(3*u+2*v)])
  }
 }
}
sphere(90,172,mesh)
// Keep vertex data on the GPU. Only time changes each frame.
let gpu=null
function createGPU(){
 if(typeof WebGLRenderingContext==='undefined')return null
 const surface=document.createElement('canvas')
 surface.width=850;surface.height=680
 const gl=surface.getContext('webgl',{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec3 pos;
 attribute vec2 folds;
 uniform float t;
 uniform vec2 cursor;
 varying lowp float brightness;
 void main(){
  float x=pos.x,y=pos.y,z=pos.z;
  float a=t*.355+.28,b=.37+.37*sin(.53*t);
  float swell=dot(folds,vec2(cos(.72*t),sin(.72*t)));
  float r=1.+.184*swell+.115*sin(y*5.+z*2.+.91*t)+.07*cos(4.*x-3.*z-.62*t);
  vec3 p=pos*r+vec3(.10*sin(5.*y+t*.68),.12*(x*x-z*z)*cos(.63*t)+.085*sin(4.*z+2.*x+t*.72),.12*cos(5.*y+2.*x+t*.58));
  float rx=cos(a)*p.x+sin(a)*p.z,rz=cos(a)*p.z-sin(a)*p.x;
  float ry=cos(b)*p.y-sin(b)*rz,d=sin(b)*p.y+cos(b)*rz;
  float l=clamp(4.+3.45*d-1.1*ry+1.35*swell+.4*sin(.63*t),0.,9.);
  gl_Position=vec4(vec2(rx*.57667,-ry*.69375)/(1.-d*.115),0.,1.);
  vec2 delta=gl_Position.xy-cursor;
  gl_Position.xy+=delta*.63*max(0.,1.-dot(delta,delta)*11.);
  gl_PointSize=2.65+l*.225;
  brightness=.19+l*.081;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying lowp float brightness;
 void main(){
  float coverage=1.-smoothstep(.26,.5,length(gl_PointCoord-.5));
  gl_FragColor=vec4(vec3(.975,.983,1.)*brightness*coverage,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh.flat()),gl.STATIC_DRAW)
 for(const [name,n,offset] of [['pos',3,0],['folds',2,12]]){
  const i=gl.getAttribLocation(program,name)
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,20,offset)
 }
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
 const clock=gl.getUniformLocation(program,'t'),cursor=gl.getUniformLocation(program,'cursor')
 surface.setAttribute('role','img');surface.setAttribute('aria-label',canvas.getAttribute('aria-label'))
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();gpu=null;if(surface.isConnected)surface.replaceWith(canvas);draw(phase)})
 return {surface,paint(t){gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(clock,t);gl.uniform2f(cursor,ambient.x,ambient.y);gl.drawArrays(gl.POINTS,0,mesh.length)}}
}
try{gpu=createGPU()}catch(e){console.warn('Canvas fallback',e)}
// CPU fallback. A reusable luminance buffer replaces thousands of drawImage calls.
let soft
function software(t){
 if(!soft){
  const pts=[];sphere(58,112,pts)
  const data=new Float32Array(pts.length*15)
  pts.forEach(([x,y,z,h,g],i)=>{
   const a=[x,y,z,h,g]
   for(const f of [5*y+2*z,4*x-3*z,5*y,4*z+2*x,5*y+2*x])a.push(Math.sin(f),Math.cos(f))
   data.set(a,i*15)
  })
  soft={data,pixels:c.createImageData(500,400),buffer:new Uint8ClampedArray(500*400)}
 }
 const {data,pixels,buffer}=soft
 buffer.fill(0)
 const a=t*.355+.28,b=.37+.37*Math.sin(.53*t),cs=Math.cos(a),sn=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
 const m=Math.cos(.72*t),n=Math.sin(.72*t),q=Math.cos(.63*t)
 const C1=Math.cos(.91*t),S1=Math.sin(.91*t),C2=Math.cos(.62*t),S2=Math.sin(.62*t),C3=Math.cos(.68*t),S3=Math.sin(.68*t),C4=Math.cos(.58*t),S4=Math.sin(.58*t)
 for(let i=0;i<data.length;i+=15){
  const x=data[i],y=data[i+1],z=data[i+2],h=data[i+3]*m+data[i+4]*n
  const r=1+.184*h+.115*(data[i+5]*C1+data[i+6]*S1)+.07*(data[i+8]*C2+data[i+7]*S2)
  const X=x*r+.1*(data[i+9]*C3+data[i+10]*S3),Y=y*r+.12*(x*x-z*z)*q+.085*(data[i+11]*m+data[i+12]*n),Z=z*r+.12*(data[i+14]*C4-data[i+13]*S4)
  const rx=cs*X+sn*Z,rz=cs*Z-sn*X,ry=cb*Y-sb*rz,d=sb*Y+cb*rz
  let u=250+144*rx/(1-d*.115),v=200+139*ry/(1-d*.115)
  if(ambient.x<1.3){
   const dx=u-250*(1+ambient.x),dy=v-200*(1-ambient.y)
   const f=.63*Math.max(0,1-(dx*dx+dy*dy)/4500)
   u+=dx*f;v+=dy*f
  }
  const ix=Math.floor(u),iy=Math.floor(v)
  if(ix<2||ix>497||iy<2||iy>397)continue
  const light=Math.max(50,Math.min(255,131+72*d-23*ry+28*h))
  for(let j=iy-1;j<=iy+1;j++){
   const dy=j+.5-v,w=1-dy*dy*.38
   for(let k=ix-1;k<=ix+1;k++){
    const dx=k+.5-u
    buffer[j*500+k]+=Math.max(0,w-dx*dx*.38)*light
   }
  }
 }
 const rgba=pixels.data
 for(let i=0,j=0;i<buffer.length;i++,j+=4){rgba[j]=rgba[j+1]=rgba[j+2]=buffer[i];rgba[j+3]=255}
 c.putImageData(pixels,0,0)
}
function sculpture(t){
 if(gpu){
  if(canvas.isConnected)canvas.replaceWith(gpu.surface)
  gpu.paint(t)
 }else software(t)
}
function ribbon(t){
 wc.setTransform(1,0,0,1,0,0);wc.clearRect(0,0,900,100)
 const color='rgb('+pref.tint+')'
 wc.strokeStyle=color
 for(let row=0;row<10;row++){
  const k=row/9
  wc.beginPath()
  for(let i=0;i<=75;i++){
   const x=i/75,d=Math.sin(x*Math.PI)
   const y=55+d*(1+.35*ambient.low)*(ambient.high*6*Math.sin(x*55+3*t)+17*Math.sin(x*9.1-1.07*t+k*1.7)+8*Math.cos(x*15.3+t*.72-k*2.7)+9*Math.sin(x*5+t*.56+k*2)+(k-.5)*12)
   if(i)wc.lineTo(i*12,y);else wc.moveTo(0,y)
  }
  wc.globalAlpha=row===0?.85:row===9?.45:.095
  wc.lineWidth=row===0?1.5:.85;wc.stroke()
  if(row===0){wc.lineWidth=7;wc.globalAlpha=.045;wc.stroke();wc.lineWidth=17;wc.globalAlpha=.02;wc.stroke()}
 }
 wc.globalAlpha=1
}
function draw(t){
 if(pref.classic){
  if(gpu&&gpu.surface.isConnected)gpu.surface.replaceWith(canvas)
  if(canvas.width!==1200){canvas.width=1200;canvas.height=960}
  cloud(t)
 }else{
  if(!gpu&&canvas.width!==500){canvas.width=500;canvas.height=400}
  sculpture(t)
 }
 if(!pref.plain)ribbon(t)
 ambient.paint(gpu?.surface.isConnected?gpu.surface:canvas,t)
}

function animateAgain(){
 if(!previous){previous=-1;requestAnimationFrame(frame)}
}
function frame(now){
 if(pref.paused||modal.open||$('main').hidden||document.hidden){previous=0;return}
 if(previous===-1)previous=now-32

 if(!previous)previous=now
 if(now-previous>=(gpu&&!pref.classic?15:31)){
  if(!pref.paused&&!modal.open&&!$('main').hidden&&!document.hidden){phase+=ambient.step(now)*Math.min(100,now-previous)*.00072;draw(phase)}
  previous=now
 }
 requestAnimationFrame(frame)
}
function toggleMotion(){
 pref.paused=!pref.paused;save();motionLabel();animateAgain()
}
function motionLabel(){
 $('#theme').innerHTML=icon(pref.paused?'play':'pause')
 $('#theme').title=pref.paused?'Включить анимацию':'Пауза'
}
const engines={Google:'www.google.com/search?q=',Яндекс:'yandex.ru/search/?text=',DuckDuckGo:'duckduckgo.com/?q=',Bing:'www.bing.com/search?q=',Brave:'search.brave.com/search?q=',Ecosia:'www.ecosia.org/search?q=',YouTube:'www.youtube.com/results?search_query=',GitHub:'github.com/search?q=',Wikipedia:'ru.wikipedia.org/wiki/Special:Search?search='}
const native=!!window.ipc,send=(cmd,id=0,url='')=>{if(native)window.ipc.postMessage(JSON.stringify({cmd,id,url}))}
let pref={tint:'225,230,240',pins:[['GitHub','https://github.com'],['YouTube','https://youtube.com'],['Reddit','https://reddit.com'],['Wikipedia','https://wikipedia.org']],engine:'Google',paused:reduce,marks:[],history:[]}
try{Object.assign(pref,JSON.parse((native?window.kumoPrefs:localStorage.kumo)||'{}'))}catch{}
function save(){if(native)return send("save",0,JSON.stringify(pref));try{localStorage.kumo=JSON.stringify(pref)}catch{}}
function button(parent,label,fn,k){let b=document.createElement('button');b.type='button';if(k)b.innerHTML=icon(k);b.append(label);b.onclick=fn;$(parent).append(b);return b}
function select(k){pref.engine=k;$('#engine').innerHTML=k+icon('down');$('#list').hidden=true;save()}
select(pref.engine)
for(let k in engines)button('#list',k,()=>{select(k);$('#q').focus()})
$('#engine').onclick=()=>$('#list').hidden=!$('#list').hidden
function resolve(s){
 s=s.trim();let m=s.match(/^!(g|y|d|yt|gh|wiki|b)\s+(.+)$/i),k=pref.engine
 if(m){k=({g:'Google',y:'Яндекс',d:'DuckDuckGo',yt:'YouTube',gh:'GitHub',wiki:'Wikipedia',b:'Bing'})[m[1].toLowerCase()];s=m[2]}
 else if(/^(https?:\/\/|localhost\b|[^\s/]+\.[^\s/]+)/i.test(s))try{let u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s);if(/^https?:$/.test(u.protocol))return u.href}catch{}
 return 'https://'+engines[k]+encodeURIComponent(s)
}
let tabs=[],id=0,seq=0,current=()=>tabs.find(t=>t.id===id),panel=$('aside')
function render(){
 $('#tabs').replaceChildren()
 for(let t of tabs){
 let b=button('#tabs','',()=>activate(t.id),'cloud'),s=document.createElement('span'),x=document.createElement('i')
 s.textContent=t.url?new URL(t.url).hostname:'Новая вкладка';x.textContent='×';x.onclick=e=>{e.stopPropagation();closeTab(t.id)};b.append(s,x);b.classList.toggle('active',id===t.id)
 }
 if(document.activeElement!==$('#url'))$('#url').value=current().url
 document.body.classList.toggle('start',!current().url);$('main').hidden=!!current().url;$('#star').classList.toggle('active',pref.marks.includes(current().url))
}
function activate(i){animateAgain();id=i;panel.hidden=true;$('#url').blur();render();send('show',id);$('#tabs .active').scrollIntoView({block:'nearest',inline:'nearest'})}
function add(){tabs.push({id:++seq,url:''});activate(seq)}
function closeTab(i){send('close',i);tabs=tabs.filter(t=>t.id!==i);if(!tabs.length)add();else activate(i===id?tabs.at(-1).id:id)}
window.changed=(i,u)=>{let t=tabs.find(t=>t.id===i);if(!t||!/^https?:\/\//i.test(u))return;t.url=u;pref.history=[u,...pref.history.filter(a=>a!==u)].slice(0,100);save();render()}
function go(u){panel.hidden=true;if(!native){pref.history=[u,...pref.history.filter(a=>a!==u)].slice(0,100);save();location.protocol==='chrome-extension:'?location.assign(u):window.open(u,'_blank','noopener');return}$('#url').blur();changed(id,u);send('go',id,u)}
for(let [f,q] of [['#search','#q'],['#bar','#url']])$(f).onsubmit=e=>{e.preventDefault();let s=$(q).value;if(s.trim())go(resolve(s))}
const modal=$('dialog'),find=$('#find'),actions=$('#actions')
let choices=[],pos=0
function dismiss(){modal.close();animateAgain();send('show',id)}
function openPanel(title){
 panel.hidden=true;send('hide');$('#list').hidden=true
 $('#title').textContent=title;find.hidden=true;find.value='';actions.replaceChildren()
 if(!modal.open)modal.showModal()
}
modal.oncancel=e=>{e.preventDefault();dismiss()}
$('#close').onclick=dismiss
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}}
function option(label,fn,k){return button('#actions',label,fn,k)}
function apply(){
 draw(phase)
 document.body.style.setProperty('--t',pref.tint)
 document.body.classList.toggle('quiet',!!pref.quiet)
 document.body.classList.toggle('plain',!!pref.plain)
 $('#focus').classList.toggle('active',!!pref.quiet)
 $('#focus').title=pref.quiet?'Вернуть панели':'Фокус'
 save()
}
function focusMode(){pref.quiet=!pref.quiet;apply()}
function edit(i){
 let item=pref.pins[i];openPanel(item?'Изменить сайт':'Добавить сайт')
 let name=document.createElement('input'),url=document.createElement('input')
 name.placeholder='Название';name.maxLength=18;url.placeholder='Адрес сайта';url.inputMode='url'
 name.value=item?.[0]||'';url.value=item?.[1]||'';actions.append(name,url)
 const ok=option('Сохранить',()=>{
  let u=url.value.trim()
  if(!/^https?:\/\//i.test(u))u='https://'+u
  try{const parsed=new URL(u);if(!parsed.hostname.includes('.')||parsed.username||parsed.password)throw Error()
   const entry=[name.value.trim()||parsed.hostname,parsed.href]
   if(item)pref.pins[i]=entry
   else{pref.pins.unshift(entry);$('#links').scrollTop=0}
   pins();save();dismiss()
  }catch{url.setCustomValidity('Введите адрес сайта, например example.com');url.reportValidity()}
 },'star')
 url.oninput=()=>url.setCustomValidity('')
 url.onkeydown=e=>{if(e.key==='Enter')ok.click()}
 if(item)option('Убрать с главной',()=>{pref.pins.splice(i,1);pins();save();dismiss()},'minus')
 name.focus()
}
function pins(){
 $('#links').replaceChildren()
 pref.pins.forEach(([label,u],i)=>{
  let k=['GitHub','YouTube','Wikipedia','Reddit'].find(k=>new URL(u).hostname.replace(/^www\./,'')===k.toLowerCase()+(k==='Wikipedia'?'.org':'.com'))
  let b=button('#links',label,()=>go(u),k)
  if(!k)siteIcon(b,label,u)
  b.title=label;b.oncontextmenu=e=>{e.preventDefault();edit(i)}
 })
 button('#links','Добавить',()=>edit(pref.pins.length),'plus')

}
function manage(){
 openPanel('Быстрый доступ')
 option('Добавить сайт',()=>edit(pref.pins.length),'plus')
 pref.pins.forEach(([k],i)=>option(k,()=>edit(i),'right'))
}
const mobileClient=!!window.KumoMobile
function notice(text){
 const element=$('#notice')
 element.textContent=text;element.hidden=false
 clearTimeout(notice.timer);notice.timer=setTimeout(()=>element.hidden=true,4200)
}
window.voiceResult=text=>{if(text){$('#q').value=text;$('#q').focus()}}
$('#go').onclick=()=>{
 const query=$('#q').value.trim()
 go(query?'https://www.google.com/search?udm=50&q='+encodeURIComponent(query):'https://www.google.com/ai')
}
$('#voice').onclick=()=>{
 const input=$('#q');input.focus();input.select()
 if(native){send('voice');return}
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech){notice('Используйте диктовку на клавиатуре устройства');return}
 const rec=new Speech();rec.lang=navigator.language||'ru-RU'
 rec.onresult=e=>window.voiceResult(e.results[0][0].transcript)
 rec.onstart=()=>$('#voice').classList.add('listening')
 rec.onend=()=>$('#voice').classList.remove('listening')
 rec.onerror=()=>notice('Диктовка недоступна. Проверьте доступ к микрофону.')
 try{rec.start()}catch{notice('Диктовка недоступна')}
}
window.webLens=()=>go('https://www.google.com/imghp?hl=ru#kumo-lens')
$('#lens').onclick=()=>mobileClient?send('lens'):window.webLens()
function browserSettings(){
 openPanel('Настройки браузера')
 option('Оформление и быстрый доступ',settings,'sliders')
 option('Поисковик · '+pref.engine,()=>{
  openPanel('Поиск по умолчанию')
  for(const name of Object.keys(engines))option(name+(name===pref.engine?'  ✓':''),()=>{select(name);browserSettings()})
 },'search')
 const sync=()=>{save();send('options',0,JSON.stringify({autoPip:pref.autoPip!==false,zoom:pref.zoom||100}));browserSettings()}
 if(native){
  if(!mobileClient)option('Мини-плеер YouTube · '+(pref.autoPip===false?'Выкл':'Авто'),()=>{pref.autoPip=pref.autoPip===false;sync()},'pip')
  option((mobileClient?'Размер текста':'Масштаб страниц')+' · '+(pref.zoom||100)+'%',()=>{
   openPanel('Выберите размер')
   for(const z of [75,90,100,110,125,150,175,200])option(z+'%'+(z===(pref.zoom||100)?'  ✓':''),()=>{pref.zoom=z;sync()})
  },'plus')
  option('Очистить кэш сайтов',()=>{send('cache');dismiss();notice('Запущена очистка кэша')},'reload')
  option('Удалить данные сайтов',()=>{
   openPanel('Удалить данные сайтов?')
   option('Выйти из аккаунтов и удалить локальные данные',()=>{send('siteData');dismiss()})
   option('Отмена',browserSettings)
  },'minus')
 }
 option('История',()=>{dismiss();show('history')},'reload')
 option('Закладки',()=>{dismiss();show('marks')},'star')
}

function settings(){
 openPanel('Оформление')
 option('Быстрый доступ',manage,'star')
 option(pref.plain?'Показать волну':'Скрыть волну',()=>{pref.plain=!pref.plain;apply();settings()},'cloud')
 option(pref.paused?'Включить анимацию':'Пауза',()=>{toggleMotion();settings()},pref.paused?'play':'pause')
 option(pref.classic?'Включить 3D-облако':'Вернуть плоское облако',()=>{pref.classic=!pref.classic;apply();settings()},'cloud')
 for(let [label,rgb] of [['Серебро','225,230,240'],['Лёд','150,210,255'],['Сирень','206,180,255'],['Янтарь','255,206,140']]){
  let b=option(label+(pref.tint===rgb?'  ✓':''),()=>{pref.tint=rgb;apply();settings()})
  b.style.color='rgb('+rgb+')'
 }
}
function entries(){
 return [
 ['Новая вкладка',add,'plus'],['Блокнот',()=>ambient.notes(),'star'],
 ['Таймер · 25 минут',()=>{dismiss();$('#clock').click()},'focus'],
 [pref.paused?'Включить анимацию':'Пауза анимации',()=>{dismiss();toggleMotion()},'play'],['Настройки браузера',browserSettings,'sliders'],['Оформление',settings,'sliders'],['Быстрый доступ',manage,'star'],
 ['Закладки',()=>show('marks'),'star'],['История',()=>show('history'),'reload'],
 [pref.quiet?'Вернуть панели':'Фокус',focusMode,'focus'],
 ...tabs.map((t,i)=>['Вкладка '+(i+1)+' · '+(t.url?new URL(t.url).hostname:'Главная'),()=>activate(t.id),'cloud']),
 ...pref.pins.map(([k,u])=>[k,()=>go(u),'right']),
 ...[...new Set([...pref.marks,...pref.history])].map(u=>[u,()=>go(u),'search'])
 ]
}
function results(){
 const s=find.value.trim();pos=0
 choices=entries().filter(([k])=>k.toLowerCase().includes(s.toLowerCase()))
 if(s)choices.push(['Искать «'+s+'»',()=>go(resolve(s)),'search'])
 actions.replaceChildren()
 choices.forEach(([label,fn,k],i)=>option(label,()=>{dismiss();fn()},k).classList.toggle('selected',i===0))
}
function commands(){openPanel('Команды');find.hidden=false;find.focus();results()}
find.oninput=results
find.onkeydown=e=>{
 if(!choices.length)return
 if(e.key==='Enter'){e.preventDefault();actions.children[pos].click()}
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  e.preventDefault();actions.children[pos].classList.remove('selected')
  pos=(pos+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length
  actions.children[pos].classList.add('selected');actions.children[pos].scrollIntoView({block:'nearest'})
 }
}
$('#cmd').onclick=commands;$('#settings').onclick=browserSettings;$('#focus').onclick=focusMode
apply();pins()
$('#add').onclick=add
$('#home').onclick=()=>{send('close',id);current().url='';$('#q').value='';activate(id)}
for(let k of ['back','forward','reload'])$('#'+k).onclick=()=>{if(native)send(k,id);else if(k==='reload')location.reload();else history[k]()}
$('#star').onclick=()=>{let u=current().url;if(!u)return show('marks');pref.marks=pref.marks.includes(u)?pref.marks.filter(a=>a!==u):[u,...pref.marks];save();render()}
function hide(){panel.hidden=true;send('show',id)}
function show(page){
 send('hide');panel.hidden=false;panel.replaceChildren()
 button('aside','Закрыть',hide,'left')
 if(page){button('aside','Очистить '+(page==='marks'?'закладки':'историю'),()=>{pref[page]=[];save();render();hide()});for(let u of pref[page])button('aside',u,()=>go(u))}
 else for(let [k,v] of Object.entries({marks:'Закладки',history:'История'}))button('aside',v,()=>show(k))
}
$('#menu').onclick=()=>panel.hidden?show():hide();$('#theme').onclick=toggleMotion
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#search'))$('#list').hidden=true;if(!panel.hidden&&!e.target.closest('aside,#menu'))hide()})
onkeydown=e=>{if(modal.open)return;if(e.key==='Escape'){hide();$('#list').hidden=true}if(e.ctrlKey||e.metaKey){let fn={KeyK:commands,KeyT:add,KeyW:()=>closeTab(id),KeyL:()=>$(current().url?'#url':'#q').select(),KeyH:()=>show('history')}[e.code];if(fn){e.preventDefault();fn()}}}
// Seven rows per character, five bits per row.
const glyphs=[
[14,17,17,17,17,17,14],[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],[30,1,1,14,1,1,30],
[2,6,10,18,31,2,2],[31,16,16,30,1,1,30],[14,16,16,30,17,17,14],[31,1,2,4,8,8,8],
[14,17,17,14,17,17,14],[14,17,17,15,1,1,14]]
function clockText(d){
 const two=v=>String(v).padStart(2,'0')
 const left=ambient.remaining()
 if(left)return [two(Math.floor(left/60))+':'+two(left%60),two(d.getHours())+'.'+two(d.getMinutes())]
 return [two(d.getHours())+':'+two(d.getMinutes()),two(d.getDate())+'.'+two(d.getMonth()+1)+'.'+d.getFullYear()]
}
let stamp=''
function tick(){
 const [hh,dd]=clockText(new Date()),el=$('#clock'),ctx=el.getContext('2d')
 if(stamp===hh+dd)return
 if(!ambient.remaining()&&ambient.end){ambient.end=0;notice('25 минут прошли. Пора сделать перерыв')}
 el.setAttribute('aria-pressed',String(!!ambient.remaining()))
 stamp=hh+dd;el.title=hh+' · '+(ambient.remaining()?'Остановить таймер':'Таймер на 25 минут');el.setAttribute('aria-label',el.title)
 ctx.setTransform(3,0,0,3,0,0);ctx.clearRect(0,0,300,126)
 function dots(str,y,pitch,color){
  let x=0;ctx.fillStyle=color;ctx.beginPath()
  for(let ch of str){
   let rows=ch===':'?[0,0,1,0,1,0,0]:ch==='.'?[0,0,0,0,0,0,1]:glyphs[+ch]
   for(let r=0;r<7;r++)for(let col=0;col<5;col++)if(rows[r]&(16>>col)){
    let px=x+((ch===':'||ch==='.')?0:col)*pitch+pitch*.5,py=y+(r+.5)*pitch
    ctx.moveTo(px+pitch*.38,py);ctx.arc(px,py,pitch*.38,0,Math.PI*2)
   }
   x+=pitch*((ch===':'||ch==='.')?2:6)
  }
  ctx.fill()
 }
 dots(hh,0,11.8,'#fafafa');dots(dd,87,5.55,'#acacb4')
}
if(native)window.ipc.onChange((i,u)=>window.changed(i,u))
add();tick();setInterval(tick,1000);motionLabel();draw(0);animateAgain();document.addEventListener("visibilitychange",animateAgain)

$('#options').onclick=browserSettings
