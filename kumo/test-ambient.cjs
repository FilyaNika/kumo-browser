const assert=require('node:assert/strict')
module.exports=async function(p){
 await p.click('#clock')
 assert(await p.evaluate(()=>ambient.remaining()>1490&&ambient.remaining()<=1500))
 await p.click('#clock')
 assert.equal(await p.evaluate(()=>ambient.remaining()),0)
 await p.click('#pen')
 await p.fill('#scratch textarea','test note')
 await p.keyboard.press('Escape')
 await p.click('#pen')
 assert.equal(await p.inputValue('#scratch textarea'),'test note')
 await p.fill('#scratch textarea','')
 await p.keyboard.press('Escape')
 await p.evaluate(()=>{
  ambient.weather({code:71,wind:35})
  ambient.audio(.8,.3)
  ambient.step(performance.now())
  draw(0)
 })
 assert(await p.evaluate(()=>ambient.wind===.7&&ambient.snow&&ambient.low>0&&ambient.high>0))
 await p.evaluate(()=>ambient.weather(null))
 await p.keyboard.press('Control+k')
 await p.fill('#find','Блокнот')
 await p.keyboard.press('Enter')
 await p.locator('#scratch').waitFor({state:'visible',timeout:3000})
 await p.keyboard.press('Escape')
 console.log('Timer, scratchpad, palette and motion checks OK')
}

module.exports.sound=async function(panel){
 // Feed real Web Audio nodes from two test tones, without granting screen access.
 await panel.evaluate(()=>{
  const ch=new BroadcastChannel('kumo-beat')
  ch.onmessage=e=>{window.bands=e.data}
  navigator.mediaDevices.getDisplayMedia=async()=>{
   const ctx=window.testAudio=new AudioContext()
   await ctx.resume()
   const dest=ctx.createMediaStreamDestination()
   const osc=window.tone=ctx.createOscillator()
   osc.frequency.value=90
   osc.connect(dest);osc.start()
   dest.stream.getVideoTracks=()=>[{getSettings:()=>({displaySurface:'browser'}),stop(){}}]
   return dest.stream
  }
  window.endTest=()=>{ch.close();testAudio.close();delete navigator.mediaDevices.getDisplayMedia}
 })
 await panel.click('#visualizer')
 await panel.waitForFunction(()=>window.bands?.low>.15&&bands.low>bands.high)
 await panel.evaluate(()=>tone.frequency.value=6000)
 await panel.waitForFunction(()=>bands.high>.045&&bands.high>bands.low)
 await panel.click('#visualizer')
 await panel.waitForFunction(()=>bands.high===0&&bands.low===0)
 await panel.evaluate(()=>endTest())
 console.log('Spectrum and stop checks OK')
}
