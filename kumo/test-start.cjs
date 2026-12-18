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
tabs.push({id:9,url:tabs[6].url,pendingUrl:"https://example.org/"})
tabs.push({id:10,url:"chrome://newtab/",active:true,title:"New Tab"},
 {id:11,url:"chrome://newtab/",active:true,title:"Kumo Browser"},
 {id:12,url:"chrome://newtab/",active:true,pendingUrl:"https://example.org/"})
const updated=[]
const listener={addListener(){}}
let startup,onUpdate
global.chrome={
 sidePanel:{setPanelBehavior(){}},
 runtime:{getURL:file=>"chrome-extension://test/"+file,onInstalled:listener,onStartup:{addListener:fn=>startup=fn}},
 tabs:{query:async()=>tabs,get:async id=>tabs[id],update:async(id,{url})=>updated.push([id,url]),onUpdated:{addListener:fn=>onUpdate=fn},onRemoved:listener}
}
require("./worker.js")
startup()
setImmediate(()=>{
 assert.deepEqual(updated,[[0,"chrome://newtab/"],[6,"chrome://newtab/"],[10,"chrome://newtab/"]])
 const late={id:13,url:"chrome://new-tab-page/",title:"Kumo",active:true}
 tabs.push(late)
 onUpdate(13,{status:'complete'},late)
 setImmediate(()=>{
  assert.deepEqual(updated.at(-1),[13,'chrome://newtab/'])
  onUpdate(13,{status:'complete'},late)
  onUpdate(13,{status:'complete'},{...late,pendingUrl:'https://example.org/'})
  onUpdate(5,{status:'complete'},{...late,id:5,url:'https://www.google.com/'})
  setImmediate(()=>{assert.equal(updated.length,4);console.log('Late home recovered once, unrelated pages untouched')})
 })
})
