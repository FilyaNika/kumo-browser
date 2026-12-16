// Exercise the main-process player lifecycle with local Electron API doubles.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const code=fs.readFileSync('main.cjs','utf8')
let player
class Mini {
 constructor(){this.contentView={addChildView:v=>this.view=v,removeChildView:()=>this.view=null};this.events={}}
 removeMenu(){} getContentSize(){return [400,225]} on(k,fn){this.events[k]=fn} showInactive(){this.shown=true}
 isDestroyed(){return !!this.dead} destroy(){this.dead=true}
}
const events=[],win={isDestroyed:()=>false,getBounds:()=>({}),contentView:{addChildView(){},removeChildView(){}},getContentSize:()=>[1200,820]}
const ctx={win,console,session:{fromPartition:()=>({})},BrowserWindow:Mini,require:()=>({screen:{getDisplayMatching:()=>({workArea:{x:0,y:0,width:1280,height:800}})}})}
vm.runInNewContext(code.slice(code.indexOf(' const sites='),code.indexOf(" win.on('resize'"))+';this.api={display,restore,active:()=>mini,disable:()=>auto=false}',ctx)
const a=ctx.api
let isPlaying=true,site='https://www.youtube.com/watch?v=test'
const view={setBounds(){},webContents:{isDestroyed:()=>false,getURL:()=>site,executeJavaScript:async s=>{events.push(s);return isPlaying},insertCSS:async()=>1,removeInsertedCSS:async()=>events.push('removed')}}
const next=()=>new Promise(r=>setImmediate(r))
;(async()=>{
 a.display(view);a.display(null,true);await next();assert.equal(a.active().view,view)
 a.display(view,true);assert.equal(a.active(),null);assert(events.includes('removed'))
 isPlaying=false;a.display(null,true);await next();assert.equal(a.active(),null)
 isPlaying=true;a.display(view);a.display(null,true);a.display(view,true);await next();assert.equal(a.active(),null)
 a.display(null,true);await next();a.active().w.events.close({preventDefault(){}});assert(events.some(x=>x.includes('v.pause()')))
 site='https://example.org/';a.display(view);a.display(null,true);await next();assert.equal(a.active(),null)
 site='https://www.youtube.com/';a.disable();a.display(view);a.display(null,true);await next();assert.equal(a.active(),null)
 console.log('Mini player lifecycle OK')
})().catch(err=>{console.error(err);process.exitCode=1})
