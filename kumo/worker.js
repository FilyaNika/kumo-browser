chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:true})

// Chromium can open the built-in page before the unpacked extension registers.
// Handle only the marker or the built-in new tab. Do not disturb restored sites or external URLs.
const target=chrome.runtime.getURL('newtab.html')
const isStart=url=>url==='about:blank#kumo-start'||/^chrome(?:-search)?:\/\/(?:newtab|new-tab-page|local-ntp)\/(?:local-ntp.html)?(?:#kumo-start)?$/.test(url||'')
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
function ready(){recover();setTimeout(recover,1200);setTimeout(recover,3200)}
chrome.runtime.onInstalled.addListener(ready)
chrome.runtime.onStartup.addListener(ready)
chrome.tabs.onUpdated.addListener((id,change)=>{if(change.url==='about:blank#kumo-start')loadStart(id)})
ready()
