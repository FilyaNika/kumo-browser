chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true})

// Chromium can open the built-in page before the unpacked extension registers.
// Only handle the launcher's marker. Do not disturb restored sites or external URLs.
const target=chrome.runtime.getURL('newtab.html')
const isStart=url=>/^chrome(?:-search)?:\/\/(?:newtab|new-tab-page|local-ntp)\/(?:local-ntp.html)?#kumo-start$/.test(url||'')
async function loadStart(id){
 try {
  const tab=await chrome.tabs.get(id)
  if(isStart(tab.pendingUrl||tab.url))await chrome.tabs.update(id,{url:target})
 }catch{/* Closed before navigation. */}
}
async function recover(){
 const tabs=await chrome.tabs.query({})
 for(const tab of tabs)if(isStart(tab.pendingUrl||tab.url))await loadStart(tab.id)
}
chrome.runtime.onInstalled.addListener(recover)
chrome.runtime.onStartup.addListener(recover)
chrome.tabs.onUpdated.addListener((id,change)=>{if(isStart(change.url))loadStart(id)})
recover()
