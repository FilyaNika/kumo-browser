// Build the native window palette once, using the exact Chromium shipped with Kumo.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
async function build(){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kumo-colors-'))
 const dir=path.resolve('amoled')
 try{
  const c=await chromium.launchPersistentContext(tmp,{executablePath:path.resolve('Chrome-bin/chrome.exe'),headless:false,chromiumSandbox:true,ignoreDefaultArgs:['--disable-extensions'],args:['--load-extension='+dir,'--no-first-run','--force-dark-mode']})
  try{
   for(let i=0;i<80&&!fs.existsSync(path.join(dir,'Cached Theme.pak'));i++)await new Promise(r=>setTimeout(r,150))
   console.log(fs.readdirSync(dir))
  }finally{await c.close()}
  const theme=JSON.parse(fs.readFileSync(path.join(tmp,'Default','Preferences'))).extensions?.theme
  if(!/^[a-p]{32}$/.test(theme?.id)||!fs.existsSync(path.join(dir,'Cached Theme.pak')))throw Error('Missing native palette '+JSON.stringify(theme))
  fs.writeFileSync(path.join(dir,'theme.id'),theme.id)
 }finally{fs.rmSync(tmp,{recursive:true,force:true,maxRetries:4})}
}
build().catch(e=>{console.error(e);process.exitCode=1})
