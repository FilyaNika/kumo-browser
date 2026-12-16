const assert=require('node:assert')
const els={}
class E {
 constructor(){this.style={setProperty(){}};this.classList={toggle(){}};this.value='';this.children=[]}
 setAttribute(){} prepend(n){this.children.unshift(n)} append(...nodes){this.children.push(...nodes)}
 replaceChildren(){this.children=[]}
 showModal(){this.open=true} close(){this.open=false} scrollIntoView(){} focus(){} blur(){} getContext(){return new Proxy({},{get:(o,k)=>k==='createImageData'?((w,h)=>({data:new Uint8ClampedArray(w*h*4)})):()=>{}})}
}
global.requestAnimationFrame=()=>{};global.window=global;global.document={body:new E(),querySelector:s=>els[s]??=new E(),querySelectorAll:()=>[],createElement:()=>new E(),addEventListener(){}}
global.matchMedia=()=>({matches:false});global.localStorage={};global.setInterval=()=>{}
let script=require('fs').readFileSync('Preview.html','utf8').split('<script>')[1].split('</script>')[0]
eval(script+`
assert.equal(resolve('!yt rust tutorial'),'https://www.youtube.com/results?search_query=rust%20tutorial')
assert.equal(resolve('example.com'),'https://example.com/')
select('DuckDuckGo');assert(resolve('привет мир').startsWith('https://duckduckgo.com/?q=%'))
add();assert.equal(tabs.length,2);changed(id,'https://example.org');$('#star').onclick();assert.equal(pref.marks.length,1);closeTab(id);assert.equal(tabs.length,1);toggleMotion();assert(pref.paused);assert.equal(cells.length,2880);draw(2)
commands();assert(modal.open);find.value='github';results();assert.equal(choices[0][0],'GitHub');dismiss()
focusMode();assert(pref.quiet);focusMode();assert(!pref.quiet)
settings();assert.equal(actions.children.length,8);actions.children[5].onclick();assert.equal(JSON.parse(localStorage.kumo).tint,'150,210,255')
edit(0);actions.children[0].value='Wiki';actions.children[1].value='wikipedia.org';actions.children[2].onclick();assert.equal(pref.pins[0][0],'Wiki')
assert.deepEqual(clockText(new Date(2026,0,3,7,5)),["07:05","03.01.2026"]);for(let i=0;i<12;i++){edit(pref.pins.length);actions.children[1].value="site"+i+".org";actions.children[2].onclick();draw(i*1.5)}assert.equal(pref.pins.length,16);assert.equal(JSON.parse(localStorage.kumo).pins.length,16)
assert(mesh.length>9500);settings();actions.children[3].onclick();assert(pref.classic);draw(1);actions.children[1].onclick();assert(pref.plain)
console.log(cells.length,'cells; tests OK')`)
