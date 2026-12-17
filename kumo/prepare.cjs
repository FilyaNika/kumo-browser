const fs=require('node:fs'),path=require('node:path')
fs.rmSync('extension',{recursive:true,force:true})
fs.cpSync('../chrome','extension',{recursive:true})
const manifest=JSON.parse(fs.readFileSync('extension/manifest.json'))
fs.writeFileSync('extension/rules.json',JSON.stringify(require('./rules.cjs')))
const matches=require('./hosts.json').map(h=>'https://'+h+'/*')
Object.assign(manifest,{version:'1.10.0',name:'Kumo Browser',author:'FilyaNika',host_permissions:['https://api.github.com/*','https://geocoding-api.open-meteo.com/*','https://api.open-meteo.com/*'],declarative_net_request:{rule_resources:[{id:'shield',enabled:false,path:'rules.json'}]},optional_host_permissions:['<all_urls>'],permissions:['scripting','alarms','declarativeNetRequest','storage','sidePanel','tabs','bookmarks'],side_panel:{default_path:'panel.html'},action:{default_title:'Kumo Browser'},background:{service_worker:'worker.js'},
 content_scripts:[{matches:['https://www.youtube.com/*','https://music.youtube.com/*','https://open.spotify.com/*','https://soundcloud.com/*'],js:['stream.js'],run_at:'document_idle'},{matches,js:['search.js'],css:['search.css'],run_at:'document_start'}]})
for(const file of ['weather.js','stream.js','search.css','search.js','bar.js','bar.css','panel.js','tools.js','qrcode.js','panel.html','worker.js'])fs.copyFileSync(file,'extension/'+file)
const page='extension/newtab.html'
fs.writeFileSync(page,fs.readFileSync(page,'utf8').replace(/<title>[^<]*<\/title>/,'<title>Kumo Browser</title>').replace('</html>','<link rel="stylesheet" href="bar.css"><script src="bar.js"></script><script src="weather.js"></script></html>'))
let js=fs.readFileSync('extension/nova.js','utf8')
function replace(a,b){if(!js.includes(a))throw Error(a);js=js.replace(a,()=>b)}
replace('localStorage.kumo=JSON.stringify(pref)','localStorage.kumo=JSON.stringify(pref);chrome.storage.local.set({unified:pref.unified!==false,tint:pref.tint})')
replace(" openPanel('Настройки браузера')",` openPanel('Настройки браузера')
 option('Единая тема поиска · '+(pref.unified===false?'Выкл':'Вкл'),()=>{pref.unified=pref.unified===false;save();browserSettings()},'cloud')
 for(const [name,url] of [['Системные настройки','chrome://settings/'],['Расширения','chrome://extensions/'],['Магазин расширений','https://chromewebstore.google.com/'],['Загрузки','chrome://downloads/']]){
  option(name,()=>chrome.tabs.create({url}),'right')
 }`)
replace("option('История',()=>{dismiss();show('history')}", "option('История',()=>chrome.tabs.create({url:'chrome://history/'})")
replace("option('Закладки',()=>{dismiss();show('marks')}", "option('Закладки',()=>chrome.tabs.create({url:'chrome://bookmarks/'})")
js+="\nwindow.addEventListener('storage',e=>{if(e.key==='kumo'&&e.newValue)Object.assign(pref,JSON.parse(e.newValue))})\n"
const lines=[]
function walk(folder){
 for(const f of fs.readdirSync(folder)){
  const item=folder+'/'+f
  if(fs.statSync(item).isDirectory())walk(item)
  else lines.push('Delete "$INSTDIR\\'+item.replaceAll('/','\\')+'"')
 }
 lines.push('RMDir "$INSTDIR\\'+folder.replaceAll('/','\\')+'"')
}
if(fs.existsSync('Chrome-bin'))walk('Chrome-bin')
walk('extension');walk('amoled')
fs.writeFileSync('remove.nsh',lines.join('\n'))
replace('function resolve(s){','function resolve(s){const hit=shortcut(s);if(hit)return hit;')
replace(" openPanel('Настройки браузера')",` openPanel('Настройки браузера')
 panelActions();extraSettings()`)
js+='\n'+fs.readFileSync('features.js','utf8')
replace('chrome.declarativeNetRequest.getEnabledRulesets().then','globalThis.chrome?.declarativeNetRequest?.getEnabledRulesets().then')
js="if(location.protocol==='file:')document.title='Kumo';\n"+js
// Take prefixes of a deterministic permutation so reduced counts cover the full surface.
replace('sphere(90,172,mesh)',`function scatter(points){
 let seed=12345
 for(let i=points.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const j=seed%(i+1),v=points[i];points[i]=points[j];points[j]=v
 }
}
sphere(90,172,mesh);scatter(mesh);scatter(cells)`)
replace('0,mesh.length)','0,Math.min(mesh.length,pref.dots||mesh.length))')
replace('sphere(58,112,pts)','sphere(58,112,pts);scatter(pts)')
replace('i<data.length;i+=15','i<Math.min(data.length,(pref.dots||9860)*15);i+=15')
replace('for(const [x,y] of cells){','for(let i=0;i<Math.min(cells.length,pref.dots||9860);i++){const [x,y]=cells[i]')
replace('*.00072;draw(phase)','*.00072*(pref.speed||1);draw(phase)')
replace('if(!pref.plain)ribbon(t)','if(!pref.plain)ribbon(t);musicPulse()')
replace('motionLabel();animateAgain()','motionLabel();musicPulse();animateAgain()')
// Initialise audio state before the first draw.
replace('let bass=0,lastPulse=0','')
js='let bass=0,lastPulse=0;\n'+js
replace('if(pref.classic){',`if(!pref.classic&&pref.shape&&pref.shape!=='original'){particleScene(t)}else if(pref.classic){`)
replace("...tabs.map((t,i)=>['Вкладка '+(i+1)+' · '+(t.url?new URL(t.url).hostname:'Главная'),()=>activate(t.id),'cloud']),","...(palette.list||[]),")
replace("if(s)choices.push","choices=choices.slice(0,60);if(s)choices.push")
replace("['Новая вкладка',add,'plus']","['Новая вкладка',()=>chrome.tabs.create({}),'plus']")
replace("['Закладки',()=>show('marks'),'star'],['История',()=>show('history'),'reload']","['Закладки',()=>chrome.tabs.create({url:'chrome://bookmarks/'}),'star'],['История',()=>chrome.tabs.create({url:'chrome://history/'}),'reload']")
replace("$('#cmd').onclick=commands","$('#cmd').onclick=palette")
manifest.commands={palette:{suggested_key:{default:'Ctrl+Shift+K'},description:'Палитра Kumo'}}

fs.writeFileSync('extension/manifest.json',JSON.stringify(manifest,null,2))
fs.writeFileSync('extension/nova.js',js)
