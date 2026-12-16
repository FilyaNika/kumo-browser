(()=>{
 const dock=document.createElement('div')
 dock.id='kumo-tools'
 dock.setAttribute('role','group')
 dock.setAttribute('aria-label','Инструменты Kumo')
 document.body.append(dock)
 const launch=url=>chrome.tabs.create({url})
 const tools=[
  ['Расширения','M4 5h5a3 3 0 1 1 6 0h4v5a3 3 0 1 1 0 6v4h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 0 0-6Z',()=>launch('chrome://extensions/')],
  ['Загрузки','M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',()=>launch('chrome://downloads/')],
  ['Музыка','M9 17V6l11-3v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0m11-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0',()=>panel('music')],
  ['Боковая панель','M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm10 0v16',()=>panel('sites')]
 ]
 let windowId
 chrome.windows.getCurrent().then(w=>windowId=w.id)
 async function panel(page){
  const id=windowId??(await chrome.windows.getCurrent()).id
  await Promise.all([chrome.sidePanel.open({windowId:id}),chrome.storage.local.set({panel:page})])
 }
 tools.forEach(([label,path,click])=>{
  const b=document.createElement('button')
  b.title=label;b.setAttribute('aria-label',label)
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'
  b.onclick=()=>click().catch(()=>chrome.tabs.create({url:chrome.runtime.getURL('panel.html')}))
  dock.append(b)
 })
})()
