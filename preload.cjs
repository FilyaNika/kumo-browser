const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('kumoPrefs',ipcRenderer.sendSync('initial'))
contextBridge.exposeInMainWorld('ipc',{
 postMessage:data=>ipcRenderer.send('command',data),
 onChange:fn=>ipcRenderer.on('location',(_,id,url)=>fn(id,url))
})
