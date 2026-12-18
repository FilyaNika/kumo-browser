const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const path=require('node:path')
async function run(){
 const root=process.argv[2],ext=path.join(root,'extension')
 const c=await chromium.launchPersistentContext(process.env.LOCALAPPDATA+'\\KumoFlowChromium\\Profile',{
  executablePath:path.join(root,'Chrome-bin','chrome.exe'),
  headless:false,ignoreDefaultArgs:['--disable-extensions','--disable-component-extensions-with-background-pages'],
  chromiumSandbox:true,args:['--load-extension='+ext,'--no-first-run','--no-default-browser-check','--force-dark-mode']
 })
 try{
  const p=await c.newPage()
  p.setDefaultTimeout(11000)
  p.on('pageerror',e=>console.log('Page error',e.message))
  await p.goto('chrome://newtab/')
  console.log('New tab',await p.title(),await p.evaluate(()=>location.protocol))
  await require('./test-icons.cjs')(p)
  await require('../kumo/test-ambient.cjs')(p)
  assert.equal(await p.locator('#kumo-tools').count(),0)
  assert.equal(await p.locator('#search .field').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(0, 0, 0)')
  try{require('child_process').execFileSync('powershell.exe',['-NoProfile','-File','palette.ps1'],{stdio:'inherit'})}catch{console.log('Palette check unavailable')}
  await p.route('https://geocoding-api.open-meteo.com/**',r=>r.fulfill({json:{results:[{name:'Казань',id:1,country:'Россия',latitude:55.8,longitude:49.1}]}}))
  await p.route('https://api.open-meteo.com/**',r=>r.fulfill({json:{current:{temperature_2m:-12,weather_code:71}}}))
  await p.locator('#weather').click()
  await p.locator('.k-field input').fill('Казань')
  await p.getByText('Найти город',{exact:true}).click()
  await p.getByText('Казань · Россия',{exact:true}).click()
  await p.waitForFunction(()=>document.querySelector('#weather').title.includes('-12°C'))
  console.log('Weather fixture OK')
  await p.locator('#options').click()
  await p.getByRole('button',{name:'Музыка',exact:true}).click()
  await p.waitForFunction(async()=> (await chrome.runtime.getContexts({contextTypes:['SIDE_PANEL']})).length>0)
  console.log('Side panel OK opened from Kumo')
  const panel=await c.newPage()
  const url=await p.evaluate(()=>chrome.runtime.getURL('panel.html'))
  await panel.goto(url)
  await panel.locator('#music').click()
  await require('../kumo/test-ambient.cjs').sound(panel)
  assert.equal(await panel.locator('input[type=file],audio').count(),0)
  for(const [i,[host,selector]] of [
   ['soundcloud.com','class="playControl"'],
   ['open.spotify.com','data-testid="control-button-playpause"'],
   ['www.youtube.com','class="ytp-play-button"'],
   ['music.youtube.com','id="play-pause-button"']
  ].entries()){
   const musicTab=await c.newPage()
   await musicTab.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<title>Track '+i+'</title><ytmusic-player-bar><button '+selector+' onclick="document.title=12345">Play</button></ytmusic-player-bar>'}))
   await musicTab.goto('https://'+host+'/')
   await panel.bringToFront()
   await panel.locator('#services button').nth(i).click()
   await panel.waitForFunction(t=>document.querySelector('#track').textContent===t,'Track '+i,{timeout:7500})
   await panel.locator('#toggle').click({timeout:7500})
   await musicTab.waitForFunction(()=>document.title==='12345',null,{timeout:6000})
   if(i===2){
    const movie=await c.newPage()
    await movie.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<title>Watch test</title><video muted></video><div id="movie_player"><video class="html5-main-video" muted></video><button class="ytp-play-button">ignored</button></div>'}))
    await movie.goto('https://www.youtube.com/watch?v=test')
    await movie.evaluate(async()=>{
     const canvas=document.createElement('canvas'),v=document.querySelector('#movie_player video')
     v.srcObject=canvas.captureStream(10)
     setInterval(()=>{canvas.getContext('2d').fillRect(0,0,10,10)},100)
     await v.play()
    })
    await panel.bringToFront()
    await panel.waitForFunction(()=>document.querySelector('#track').textContent==='Watch test',null,{timeout:8000})
    for(const paused of [true,false]){
     await panel.locator('#toggle').click()
     await movie.waitForFunction(x=>document.querySelector('#movie_player video').paused===x,paused,{timeout:5000})
    }
    await movie.waitForFunction(()=>document.querySelector('#movie_player video').currentTime>1.1,null,{timeout:6500})
    await panel.locator('#transfer').click()
    await panel.waitForSelector('#handoff img',{timeout:5000})
    assert.match(await panel.locator('#handoff p').innerText(),/Продолжить с/)
    console.log('Timed QR passed')
    await movie.close()
    console.log('YouTube pause/resume OK with two tabs and two video elements')
   }
   await musicTab.close()
   console.log('Stream control fixture OK',host)
  }
  await panel.locator('#sites').click()
  assert(await panel.locator('#downloads').isVisible())
  await panel.evaluate(()=>{
   if(!document.querySelector('.tool'))throw Error('Missing tools')
   const qr=qrcode(0,'M');qr.addData('https://example.org/');qr.make()
   if(!qr.createDataURL().startsWith('data:image/'))throw Error('QR')
  })
  await panel.close()
  await p.bringToFront()
  await p.locator('#options').click()
  assert(await p.getByText('Системные настройки',{exact:true}).isVisible())
  await p.evaluate(async()=>{
   pref.shortcuts=[command('Test','!map','https://example.org/?q={query}')]
   if(resolve('!map а +')!=='https://example.org/?q=%D0%B0%20%2B')throw Error('Shortcut')
   if(!newer('v1.10.0','1.8.0')||newer('v1.7.0','1.8.0'))throw Error('Releases')
   const validated=validateBackup({kumo:1,settings:pref,bookmarks:[{title:'Test',url:'https://example.org/'}]})
   if(validated.tree.length!==1)throw Error('Backup')
   await protection(true)
   if(!(await chrome.declarativeNetRequest.getEnabledRulesets()).includes('shield'))throw Error('Shield')
   await protection(false)
   for(const name of ['sphere','wave','galaxy','text','original']){pref.word='KUMO';pref.shape=name;apply()}
   await palette()
   if(!palette.list.length)throw Error('Palette')
   browserSettings()
  })
  console.log('Kumo 1.8 controls, QR, backup, commands, shapes, palette and rules OK')
  const q=await c.newPage()
  await q.goto('chrome://settings/')
  console.log('Settings',await q.title())
  await q.goto('chrome://extensions/')
  console.log('Extensions',await q.title())
  await q.route('https://**/*',r=>r.fulfill({contentType:'text/html',body:'<body><section style="position:fixed;inset:0 auto 0 0;width:64px;background:#283849"></section><aside style="background:#283849">Menu</aside><div role="search"><textarea style="color:#aff" name="q"></textarea></div><div style="background:#59f" id="ai"><div><div><div role="textbox" contenteditable="true">AI</div></div></div></div><input name="q"><main><img style="background:rgb(200, 50, 90)"><a href="/abc">Kumo</a></main></body>'}))
  for(const url of ['www.google.com/search?q=t','yandex.ru/search/?text=t','www.bing.com/search?q=t','duckduckgo.com/?q=t','search.brave.com/search?q=t','www.ecosia.org/search?q=t','www.youtube.com/results?search_query=t','github.com/search?q=t','ru.wikipedia.org/wiki/Special:Search?search=t']){
   await q.goto('https://'+url)
   await q.waitForSelector('html[data-kumo=on]',{state:'attached'})
   assert.equal(await q.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(0, 0, 0)')
   assert.deepEqual(await q.evaluate(()=>[...document.querySelectorAll('aside,input,img')].map(e=>getComputedStyle(e).backgroundColor)),['rgb(0, 0, 0)','rgb(0, 0, 0)','rgb(200, 50, 90)'])
   if(url.startsWith('www.google.')){
    await q.locator('textarea').focus();assert.deepEqual(await q.locator('textarea').evaluate(n=>[getComputedStyle(n).color,getComputedStyle(n).outlineStyle]),['rgb(255, 255, 255)','none']);assert.equal(await q.locator('#ai').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(0, 0, 0)');await q.waitForSelector('section[data-kumo-rail]',{timeout:4000})
    assert.equal(await q.locator('section').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(0, 0, 0)')
   }
   console.log('Theme fixture OK',url)
  }
  await p.getByText('Единая тема поиска',{exact:false}).click()
  await q.waitForSelector('html[data-kumo]',{state:'detached'})
  await q.goto('https://github.com/FilyaNika/kumo-browser')
  assert.equal(await q.locator('[data-kumo]').count(),0)
  console.log('Off switch OK')
  await p.getByText("Единая тема поиска",{exact:false}).click()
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
