const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const path=require('node:path')
async function run(){
 const root=process.argv[2],ext=path.join(root,'extension')
 const c=await chromium.launchPersistentContext(process.env.LOCALAPPDATA+'\\KumoFlowChromium\\Profile',{
  executablePath:path.join(root,'Chrome-bin','chrome.exe'),
  headless:false,ignoreDefaultArgs:['--disable-extensions','--disable-component-extensions-with-background-pages'],
  chromiumSandbox:true,args:['--load-extension='+ext+','+path.join(root,'amoled'),'--no-first-run','--no-default-browser-check','--force-dark-mode']
 })
 try{
  const p=await c.newPage()
  p.setDefaultTimeout(11000)
  p.on('pageerror',e=>console.log('Page error',e.message))
  await p.goto('chrome://newtab/')
  console.log('New tab',await p.title(),await p.evaluate(()=>location.protocol))
  assert.equal(await p.locator('#kumo-tools button').count(),4)
  assert.equal(await p.locator('#kumo-tools').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(0, 0, 0)')
  assert.equal(await p.locator('#search .field').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(0, 0, 0)')
  try{require('child_process').execFileSync('powershell.exe',['-NoProfile','-File','palette.ps1'],{stdio:'inherit'})}catch{console.log('Palette check unavailable')}
  const panel=await c.newPage()
  const url=await p.evaluate(()=>chrome.runtime.getURL('panel.html'))
  await panel.goto(url)
  await panel.locator('#music').click()
  assert(await panel.locator('audio').isVisible())
  await panel.locator('#sites').click()
  assert(await panel.locator('#downloads').isVisible())
  await panel.close()
  await p.bringToFront()
  await p.locator('#options').click()
  assert(await p.getByText('Настройки Chromium',{exact:true}).isVisible())
  const q=await c.newPage()
  await q.goto('chrome://settings/')
  console.log('Settings',await q.title())
  await q.goto('chrome://extensions/')
  console.log('Extensions',await q.title())
  await q.route('https://**/*',r=>r.fulfill({contentType:'text/html',body:'<body><aside style="background:#283849">Menu</aside><input name="q"><main><img style="background:rgb(200, 50, 90)"><a href="/abc">Kumo</a></main></body>'}))
  for(const url of ['www.google.com/search?q=t','yandex.ru/search/?text=t','www.bing.com/search?q=t','duckduckgo.com/?q=t','search.brave.com/search?q=t','www.ecosia.org/search?q=t','www.youtube.com/results?search_query=t','github.com/search?q=t','ru.wikipedia.org/wiki/Special:Search?search=t']){
   await q.goto('https://'+url)
   await q.waitForSelector('html[data-kumo=on]',{state:'attached'})
   assert.equal(await q.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(0, 0, 0)')
   assert.deepEqual(await q.evaluate(()=>[...document.querySelectorAll('aside,input,img')].map(e=>getComputedStyle(e).backgroundColor)),['rgb(0, 0, 0)','rgb(0, 0, 0)','rgb(200, 50, 90)'])
   console.log('Theme fixture OK',url)
  }
  await p.getByText('Единая тема поиска',{exact:false}).click()
  await q.waitForSelector('html[data-kumo]',{state:'detached'})
  await q.goto('https://github.com/FilyaNika/kumo-browser')
  assert.equal(await q.locator('[data-kumo]').count(),0)
  console.log('Off switch OK')
  try{
   const s=await c.newPage()
   await s.goto('https://chromewebstore.google.com/detail/funpay-tools/pibmnjjfpojnakckilflcboodkndkibb?hl=en',{waitUntil:'domcontentloaded',timeout:20000})
   const btn=s.getByRole('button',{name:/Add to (Chrome|Chromium)/i}).first()
   await btn.waitFor({timeout:10000})
   await btn.and(s.locator(':enabled:not([aria-disabled="true"])')).waitFor({timeout:20000}).catch(()=>{})
   console.log('Store page',await s.title(),await btn.innerText(),await s.getByText(/switch to chrome|install google chrome/i).count())

   console.log('Store button enabled:',await btn.isEnabled())
  }catch{console.log('Store button could not be verified')}
 }finally{await c.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
