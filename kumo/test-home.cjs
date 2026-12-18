const {chromium}=require('playwright-core')
const path=require('node:path'), assert=require('node:assert/strict')
async function run(){
 const c=await chromium.launchPersistentContext('',{
  executablePath:path.resolve(process.argv[2],'Chrome-bin/chrome.exe'),
  headless:false,chromiumSandbox:true,args:[...(process.env.KUMO_TEST_RU?['--lang=ru','--accept-lang=ru-RU,ru']:[]),'--disable-extensions','--no-first-run']
 })
 try{
  const p=c.pages()[0]||await c.newPage()
  p.on('pageerror',err=>console.log('Home error',err.message))
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
  // Inspect the first parsed document, not only the settled title.
  await p.addInitScript(()=>{
   window.firstRoot=null
   if(document.documentElement){window.firstRoot=document.documentElement.hasAttribute("data-kumo-home");return}
   const observer=new MutationObserver(()=>{
    if(!document.documentElement)return
    window.firstRoot=document.documentElement.hasAttribute('data-kumo-home')
    observer.disconnect()
   })
   observer.observe(document,{childList:true})
  })
  for(const url of ['chrome://newtab/','chrome://new-tab-page/','chrome://new-tab-page-third-party/']){
   await p.goto(url)
   console.log('Built-in page',p.url(),await p.title())
   if(process.env.KUMO_TEST_RU){const lang=await p.evaluate(()=>navigator.language);console.log("Locale",lang);assert.match(lang,/^ru/i)}
   await p.waitForSelector('html[data-kumo-home][data-ready=true]',{timeout:8000})
   assert.equal(await p.title(),'Kumo')
   assert.equal(await p.evaluate(()=>window.firstRoot),true)
   assert.equal(await p.locator('ntp-app, cr-most-visited, #backgroundImage').count(),0)
   assert(await p.evaluate(()=>document.querySelector('#clock').getContext('2d').getImageData(0,0,900,378).data.some(x=>x)))
   if(url==='chrome://newtab/'&&process.env.GITHUB_ACTIONS==='true'){
    await p.screenshot({path:path.join(process.env.RUNNER_TEMP,'Home-built-in.png')})
   }
   await p.click('#pause')
   await p.click('#pause')
  }
  await p.route('https://www.google.com/**',r=>r.fulfill({body:'ok'}))
  await p.fill('input','Kumo + 1')
  await p.press('input','Enter')
  await p.waitForURL('https://www.google.com/search?*',{timeout:6000})
  assert.equal(new URL(p.url()).searchParams.get('q'),'Kumo + 1')
  console.log('Native tab works with extensions disabled, search OK')
 }finally{await c.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
