;(()=>{
 const widget=document.createElement('button'),face=document.createElement('canvas'),caption=document.createElement('span')
 widget.id='weather';face.width=900;face.height=258
 widget.append(face,caption);document.querySelector('#clock').after(widget)
 const ctx=face.getContext('2d')
 const cloud=[0,14,17,49,65,65,62],sun=[8,42,28,119,28,42,8],rain=[14,17,49,65,62,0,42],snow=[8,42,28,127,28,42,8]
 const letters={'°':[6,9,9,6,0,0,0],'-':[0,0,0,31,0,0,0],'+':[0,4,4,31,4,4,0]}
 const read=k=>{try{return JSON.parse(localStorage[k])}catch{return null}}
 let city=read('weatherCity'),sample=read('weatherSample'),busy=false,lastAttempt=0
 function paint(){
  const data=city&&sample?.key===city.key?sample:null
  ambient.weather(data&&Date.now()-data.at<7200000?data:null)
  const code=data?.code
  const snowy=(code>=71&&code<=77)||code===85||code===86
  const icon=code===0?sun:snowy?snow:code>=51?rain:cloud
  const desc=code===0?'Ясно':snowy?'Снег':code>=95?'Гроза':code>=51?'Дождь':code>=45?'Туман':'Облачно'
  const value=data?String(Math.round(data.temp))+'°':city?'--°':'+'
  const pitch=value.length===4?9:11.8
  ctx.setTransform(3,0,0,3,0,0);ctx.clearRect(0,0,300,86);ctx.fillStyle='#fafafa'
  function draw(rows,n,x){
   rows.forEach((bits,y)=>{for(let c=0;c<n;c++)if(bits&(1<<(n-c-1))){
    ctx.beginPath();ctx.arc(x+(c+.5)*pitch,(y+.5)*pitch,pitch*.38,0,Math.PI*2);ctx.fill()
   }})
  }
  let x=300-(value.length*6-1)*pitch
  if(x>=96)draw(icon,7,x-96)
  for(const ch of value){draw(letters[ch]||glyphs[+ch],5,x);x+=pitch*6}
  const stale=data&&Date.now()-data.at>3600000
  caption.textContent=!city?'Выбрать город':city.name+' · '+(data?(stale?'Сохранено':desc):busy?'Обновление':'Нет данных')
  widget.title=(data?value+'C · '+desc+' · '+new Date(data.at).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+' · ':'')+caption.textContent
  widget.setAttribute('aria-label','Погода · '+widget.title)
 }
 async function request(url){
  const r=await fetch(url,{signal:AbortSignal.timeout(9000),credentials:'omit'})
  if(!r.ok)throw Error()
  return r.json()
 }
 async function update(force=false){
  if(!city||busy||document.hidden||(!force&&(Date.now()-lastAttempt<300000||(sample?.key===city.key&&Date.now()-sample.at<1800000))))return paint()
  const current=city;lastAttempt=Date.now();busy=true;paint()
  try{
   const {current:v}=await request('https://api.open-meteo.com/v1/forecast?latitude='+current.lat+'&longitude='+current.lon+'&current=temperature_2m,weather_code,wind_speed_10m')
   if(city?.key===current.key&&Number.isFinite(v?.temperature_2m)&&Number.isFinite(v.weather_code)){
    sample={key:current.key,temp:v.temperature_2m,code:v.weather_code,wind:v.wind_speed_10m,at:Date.now()}
    localStorage.weatherSample=JSON.stringify(sample)
   }
  }catch{}finally{busy=false;paint();if(city&&city.key!==current.key)update(true)}
 }
 function settings(){
  openPanel('Погода')
  const input=field('Город',city?.name||'')
  input.placeholder='Введите название';input.maxLength=80
  const search=option('Найти город',async()=>{
   const q=input.value.trim()
   if(q.length<2){input.focus();return}
   search.disabled=true;results.textContent='Поиск…'
   try{
    const data=await request('https://geocoding-api.open-meteo.com/v1/search?language=ru&count=6&name='+encodeURIComponent(q))
    results.textContent=''
    for(const c of data.results||[]){
     if(!Number.isFinite(c.latitude)||!Number.isFinite(c.longitude))continue
     const b=document.createElement('button');b.textContent=[c.name,c.admin1,c.country].filter(Boolean).join(' · ')
     b.onclick=()=>{city={name:c.name,key:c.id,lat:c.latitude,lon:c.longitude};localStorage.weatherCity=JSON.stringify(city);dismiss();update(true)}
     results.append(b)
    }
    if(!results.children.length)results.textContent='Город не найден'
   }catch{results.textContent='Нет связи с Open-Meteo. Попробуйте ещё раз.'}
   finally{search.disabled=false}
  },'search')
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search.click()}}
  const results=document.createElement('div');actions.append(results)
  if(city){
   option('Обновить погоду',()=>{dismiss();update(true)},'reload')
   option('Убрать город',()=>{city=sample=null;delete localStorage.weatherCity;delete localStorage.weatherSample;dismiss();paint()})
  }
  option('Данные · Open-Meteo ↗',()=>chrome.tabs.create({url:'https://open-meteo.com/'}))
  input.focus();input.select()
 }
 widget.onclick=settings
 addEventListener('storage',e=>{if(e.key?.startsWith('weather')){city=read('weatherCity');sample=read('weatherSample');paint()}})
 document.addEventListener('visibilitychange',()=>update())
 setInterval(()=>update(),300000);paint();update()
})()
