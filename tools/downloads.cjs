const fs=require('node:fs')
const repo=process.argv[2]||process.env.GITHUB_REPOSITORY
if(!/^[a-z0-9][a-z0-9-]*\/[a-z0-9_.-]+$/i.test(repo||'')) throw Error('Expected OWNER/kumo-browser')
const assets={linux:'KumoFlow-Linux.deb',tar:'KumoFlow-Linux.tar.gz',android:'KumoFlow-Android.apk',windows:'Kumo-Chromium-Setup-x64.exe',chrome:'KumoFlow-Chrome.zip',androidzip:'KumoFlow-Android.zip',preview:'KumoFlow-Preview.html',hashes:'SHA256SUMS.txt'}
const files=['README.md','README.en.md','docs/downloads.md']
for(const file of files){
 let text=fs.readFileSync(file,'utf8')
 for(const [key,name] of Object.entries(assets)){
  const re=new RegExp('^\\['+key+'\\]: .+$','m')
  if(!re.test(text)) throw Error('Missing link '+key+' in '+file)
  text=text.replace(re,'['+key+']: https://github.com/'+repo+'/releases/latest/download/'+name)
 }
 fs.writeFileSync(file,text)
}
