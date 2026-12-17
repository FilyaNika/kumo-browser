chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true})

// Redirect only the branded local launch page. Never replace restored tabs.
const target=chrome.runtime.getURL('newtab.html')
const isStart=url=>/^file:\/\/\/.*\/Kumo-Start\.html#kumo-start$/i.test(url||'')
const loading=new Set()
async function loadStart(id){
 if(loading.has(id))return
 loading.add(id)
 try{
  const tab=await chrome.tabs.get(id)
  if(isStart(tab.pendingUrl||tab.url))await chrome.tabs.update(id,{url:target})
 }catch{/* Tab closed during startup. */}
 finally{loading.delete(id)}
}
async function recover(){
 for(const tab of await chrome.tabs.query({}))if(isStart(tab.pendingUrl||tab.url))loadStart(tab.id)
}
chrome.runtime.onInstalled.addListener(recover)
chrome.runtime.onStartup.addListener(recover)
chrome.tabs.onUpdated.addListener((id,change,tab)=>{
 if(isStart(change.url||tab?.url))loadStart(id)
})
recover()
