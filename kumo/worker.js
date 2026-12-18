chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true})

// Redirect only the branded local launch page. Never replace restored tabs.
const target=chrome.runtime.getURL('newtab.html')
const isStart=url=>/^file:\/\/\/.*\/(?:Kumo-Start|extension\/newtab)\.html#kumo-start$/i.test(url||'')
const loading=new Set()
// Chromium can create the first tab before registering chrome_url_overrides.
const needsHome=tab=>isStart(tab.pendingUrl||tab.url)||
 (tab.active&&!tab.pendingUrl&&tab.url==='chrome://newtab/'&&tab.title!=='Kumo Browser')
async function loadStart(id){
 if(loading.has(id))return
 loading.add(id)
 try{
  const tab=await chrome.tabs.get(id)
  if(needsHome(tab))await chrome.tabs.update(id,{url:'chrome://newtab/'})
 }catch{/* Tab closed during startup. */}
 finally{loading.delete(id)}
}
async function recover(startup=false){
 for(const tab of await chrome.tabs.query({}))if(startup?needsHome(tab):isStart(tab.pendingUrl||tab.url))loadStart(tab.id)
}
chrome.runtime.onInstalled.addListener(()=>recover(true))
chrome.runtime.onStartup.addListener(()=>recover(true))
chrome.tabs.onUpdated.addListener((id,change,tab)=>{
 if(isStart(change.url||tab?.url))loadStart(id)
})
recover()
chrome.commands?.onCommand.addListener(name=>{
 if(name==='palette')chrome.tabs.create({url:target+'#palette'})
})
if(chrome.alarms){
 const dnr=chrome.declarativeNetRequest
 async function syncFocus(){
  const {focus}=await chrome.storage.local.get('focus')
  const live=focus?.end>Date.now()
  const addRules=live?[{id:25001,priority:10,action:{type:'block'},condition:{requestDomains:focus.hosts,resourceTypes:['main_frame']}}]:[]
  await dnr.updateDynamicRules({removeRuleIds:[25001],addRules})
  if(live)await chrome.alarms.create('focus',{when:focus.end})
  else await chrome.alarms.clear('focus')
 }
 chrome.alarms.onAlarm.addListener(a=>{if(a.name==='focus')syncFocus()})
 chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
  if(msg.type!=='focus')return
  syncFocus().then(()=>reply(true),()=>reply(false));return true
 })
 syncFocus()
}
if(chrome.alarms){
 async function sleepTabs(){
  if(!(await chrome.storage.local.get('sleep')).sleep)return
  const allowed=t=>t&&!t.active&&!t.pinned&&!t.audible&&!t.discarded&&t.autoDiscardable&&t.status==='complete'&&/^https?:/.test(t.url)&&Date.now()-t.lastAccessed>30*60*1000
  for(const tab of await chrome.tabs.query({})){
   if(!allowed(tab))continue
   const current=await chrome.tabs.get(tab.id).catch(()=>null)
   if(allowed(current))await chrome.tabs.discard(tab.id).catch(()=>{})
  }
 }
 chrome.alarms.onAlarm.addListener(a=>{if(a.name==='sleep')sleepTabs()})
 async function schedule(){
  if((await chrome.storage.local.get('sleep')).sleep)await chrome.alarms.create('sleep',{periodInMinutes:5})
  else await chrome.alarms.clear('sleep')
 }
 chrome.storage.onChanged.addListener(d=>{if(d.sleep)schedule()})
 schedule()
}
