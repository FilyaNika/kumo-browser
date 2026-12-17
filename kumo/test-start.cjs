const assert=require("node:assert/strict")
const tabs=[
 {id:0,url:"file:///C:/Kumo%20Browser/Kumo-Start.html#kumo-start"},
 {id:1,url:"https://example.org/#kumo-start"},
 {id:2,url:"chrome://newtab/"},
 {id:3,url:"chrome://newtab/#kumo-start",pendingUrl:"https://example.org/"},
 {id:4,url:"chrome://settings/"},
 {id:5,url:"https://example.org/page"},
 {id:6,url:"file:///C:/Kumo%20Browser/extension/newtab.html#kumo-start"},
 {id:7,url:"file:///C:/Kumo%20Browser/extension/newtab.html"},
 {id:8,url:"https://example.org/extension/newtab.html#kumo-start"},
]
const updated=[]
const listener={addListener(){}}
global.chrome={
 sidePanel:{setPanelBehavior(){}},
 runtime:{getURL:file=>"chrome-extension://test/"+file,onInstalled:listener,onStartup:listener},
 tabs:{query:async()=>tabs,get:async id=>tabs[id],update:async(id,{url})=>updated.push([id,url]),onUpdated:listener}
}
require("./worker.js")
setImmediate(()=>{
 assert.deepEqual(updated,[[0,"chrome-extension://test/newtab.html"],[6,"chrome-extension://test/newtab.html"]])
 console.log("Only local startup pages were replaced.")
})
