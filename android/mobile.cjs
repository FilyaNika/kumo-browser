const fs=require('node:fs')
let html=fs.readFileSync('assets/start.html','utf8')
html=html.replace('function pins(){',()=>fs.readFileSync('../chrome/site-icons.js','utf8')+'\nfunction pins(){')
html=html.replace('<script>',()=>'<style>'+fs.readFileSync('../chrome/ambient.css','utf8')+'</style><script>'+fs.readFileSync('../chrome/ambient.js','utf8')+'\n')
let css=fs.readFileSync('../kumo/bar.css','utf8')
css=css.slice(css.indexOf('#weather{'))
let weather=fs.readFileSync('../kumo/weather.js','utf8')
weather=weather.replace(/ async function request\(url\)[^]*? async function update/, `
 const pending=new Map()
 let seq=0
 window.receiveWeather=(key,data)=>{
  const done=pending.get(key);if(!done)return
  pending.delete(key);done(data)
 }
 function request(url){
  return new Promise((resolve,reject)=>{
   const key=++seq
   pending.set(key,data=>data?resolve(data):reject(Error()))
   send('weather',key,url)
   setTimeout(()=>window.receiveWeather(key,null),13000)
  })
 }
 async function update`).replace("chrome.tabs.create({url:'https://open-meteo.com/'})","(dismiss(),go('https://open-meteo.com/'))")
html=html.replace('</style>',css+'\n@media(max-height:460px){#weather{display:none}}.k-field{display:grid;gap:6px;margin:10px}.k-field input{padding:10px;border:1px solid #444;border-radius:12px;width:100%;font-size:16px}</style>')
html=html.replace('</script></html>',()=>weather+'\n</script></html>')
if(!html.includes('window.receiveWeather')||html.includes('await fetch(url,{signal:'))throw Error('Weather bridge failed')
fs.writeFileSync(process.argv[2],html)
