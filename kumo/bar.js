// Keep the native toolbar as the only toolbar. Open Kumo tools from Settings.
let kumoWindow
globalThis.chrome?.windows?.getCurrent().then(w=>kumoWindow=w.id)
function panelActions(){
 for(const [label,page] of [['Музыка','music'],['Боковая панель','sites']]){
  option(label,async()=>{
   dismiss()
   try{
    await Promise.all([chrome.sidePanel.open({windowId:kumoWindow}),chrome.storage.local.set({panel:page})])
   }catch{await chrome.tabs.create({url:chrome.runtime.getURL('panel.html')})}
  },'right')
 }
}
