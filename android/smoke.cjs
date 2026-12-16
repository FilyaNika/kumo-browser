const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.KUMO_CHROMIUM})
 try{
  const p=await b.newPage({viewport:{width:360,height:800}})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>console.log(e.message))
  await p.addInitScript(()=>{window.commands=[];window.KumoMobile={preferences:()=>'{}',postMessage:s=>commands.push(JSON.parse(s).cmd)}})
  await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('android/assets/start.html')).href)
  for(const id of ['music','downloads','quickSites'])await p.locator('#'+id).click()
  assert(await p.locator('dialog').isVisible())
  assert.deepEqual(await p.evaluate(()=>commands.filter(c=>['music','downloads'].includes(c))),['music','downloads'])
  const script=require('node:child_process').execFileSync('node',['theme.cjs'],{cwd:'android',encoding:'utf8'})
  await p.route('https://**/*',r=>r.fulfill({contentType:'text/html',body:'<body><main>Test</main></body>'}))
  for(const [url,allowed] of [['www.google.com/search?q=t',true],['m.youtube.com/results?search_query=t',true],['github.com/home',false],['www.google.com.example.org/search',false]]){
   await p.goto('https://'+url)
   await p.evaluate(script+'(true)')
   assert.equal(await p.locator('[data-kumo]').count(),Number(allowed))
   if(allowed)assert.equal(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(0, 0, 0)')
   await p.evaluate(script+'(false)')
   assert.equal(await p.locator('[data-kumo]').count(),0)
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
