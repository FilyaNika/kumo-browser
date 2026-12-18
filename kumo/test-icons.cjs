const assert=require('node:assert/strict')
module.exports=async function testIcons(p,mobile=false){
 const png=require('node:fs').readFileSync(require('node:path').join(__dirname,'../chrome/icon.png'))
 if(!mobile)await p.route('https://icons.example/favicon.ico',route=>route.fulfill({contentType:'image/png',body:png}))
 await p.evaluate(()=>{
  pref.pins.unshift(['Test','https://icons.example/page?q=private'])
  pins()
 })
 if(mobile){
  assert(await p.evaluate(()=>__kumoTestMessages.includes('siteIcon')))
  await p.evaluate(data=>window.receiveSiteIcon(1,data),'data:image/png;base64,'+png.toString('base64'))
 }
 const img=p.locator('#links button[title="Test"] strong img')
 await img.waitFor({state:'visible',timeout:4500})
 assert.match(await img.evaluate(el=>getComputedStyle(el).filter),/grayscale\(1\)/)
 assert.equal(await img.evaluate(el=>el.referrerPolicy),'no-referrer')
 await p.evaluate(()=>{pref.pins.shift();pins()})
 assert.equal(await img.count(),0)
 console.log('Graphite shortcut icon OK')
}
