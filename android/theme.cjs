const fs=require('node:fs')
const hosts=require('../kumo/hosts.json').concat('m.youtube.com')
const css=fs.readFileSync('../kumo/search.css','utf8')
const js=fs.readFileSync('../kumo/search.js','utf8')
const scope=js.slice(js.indexOf('function scope()'),js.indexOf("// Google's")).replace("h==='www.youtube.com'","(h==='www.youtube.com'||h==='m.youtube.com')")
if(!scope.includes('function scope()'))throw Error('Missing search scope')
const mono=fs.readFileSync('../kumo/mono.js','utf8')
console.log(`((enabled,allSites)=>{
 ${mono}
 kumoMono(allSites)
 const h=location.hostname, root=document.documentElement
 if(!root || location.protocol!=='https:' || !${JSON.stringify(hosts)}.includes(h))return
 ${scope}
 const on=enabled && scope()
 root.toggleAttribute('data-kumo-google',on&&h.startsWith('www.google.'))
 if(!on){root.removeAttribute('data-kumo');return}
 if(!document.getElementById('kumo-search-css')){
  const sheet=document.createElement('style')
  sheet.id='kumo-search-css'
  sheet.textContent=${JSON.stringify(css)}
  root.appendChild(sheet)
 }
 root.setAttribute('data-kumo','on')
})`)
