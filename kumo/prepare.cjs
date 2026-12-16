const fs=require('node:fs'),path=require('node:path')
fs.rmSync('extension',{recursive:true,force:true})
fs.cpSync('../chrome','extension',{recursive:true})
const manifest=JSON.parse(fs.readFileSync('extension/manifest.json'))
const matches=[
 'www.google.com','www.google.ru','www.google.de','www.google.co.uk','www.google.fr','www.google.kz','www.google.ca',
 'yandex.ru','ya.ru','yandex.com','yandex.kz','yandex.by','www.bing.com','duckduckgo.com','www.duckduckgo.com',
 'search.brave.com','www.ecosia.org','www.youtube.com','github.com','ru.wikipedia.org','en.wikipedia.org'
].map(h=>'https://'+h+'/*')
Object.assign(manifest,{version:'1.5.0',name:'Kumo Flow · Chromium',permissions:['storage','sidePanel'],side_panel:{default_path:'panel.html'},action:{default_title:'Kumo Flow'},background:{service_worker:'worker.js'},
 content_scripts:[{matches,js:['search.js'],css:['search.css'],run_at:'document_start'}]})
fs.writeFileSync('extension/manifest.json',JSON.stringify(manifest,null,2))
for(const file of ['search.css','search.js','bar.js','bar.css','panel.js','panel.html','worker.js'])fs.copyFileSync(file,'extension/'+file)
const page='extension/newtab.html'
fs.writeFileSync(page,fs.readFileSync(page,'utf8').replace('</html>','<link rel="stylesheet" href="bar.css"><script src="bar.js"></script></html>'))
let js=fs.readFileSync('extension/nova.js','utf8')
function replace(a,b){if(!js.includes(a))throw Error(a);js=js.replace(a,()=>b)}
replace('localStorage.kumo=JSON.stringify(pref)','localStorage.kumo=JSON.stringify(pref);chrome.storage.local.set({unified:pref.unified!==false,tint:pref.tint})')
replace(" openPanel('Настройки браузера')",` openPanel('Настройки браузера')
 option('Единая тема поиска · '+(pref.unified===false?'Выкл':'Вкл'),()=>{pref.unified=pref.unified===false;save();browserSettings()},'cloud')
 for(const [name,url] of [['Настройки Chromium','chrome://settings/'],['Расширения','chrome://extensions/'],['Магазин расширений','https://chromewebstore.google.com/'],['Загрузки','chrome://downloads/']]){
  option(name,()=>chrome.tabs.create({url}),'right')
 }`)
replace("option('История',()=>{dismiss();show('history')}", "option('История',()=>chrome.tabs.create({url:'chrome://history/'})")
replace("option('Закладки',()=>{dismiss();show('marks')}", "option('Закладки',()=>chrome.tabs.create({url:'chrome://bookmarks/'})")
js+="\nwindow.addEventListener('storage',e=>{if(e.key==='kumo'&&e.newValue)Object.assign(pref,JSON.parse(e.newValue))})\n"
fs.writeFileSync('extension/nova.js',js)
const lines=[]
function walk(folder){
 for(const f of fs.readdirSync(folder)){
  const item=folder+'/'+f
  if(fs.statSync(item).isDirectory())walk(item)
  else lines.push('Delete "$INSTDIR\\'+item.replaceAll('/','\\')+'"')
 }
 lines.push('RMDir "$INSTDIR\\'+folder.replaceAll('/','\\')+'"')
}
walk('Chrome-bin');walk('extension');walk('amoled')
fs.writeFileSync('remove.nsh',lines.join('\n'))
