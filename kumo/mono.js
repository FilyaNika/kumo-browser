// Applies a reversible monochrome filter, leaving lightness intact on dark pages.
function kumoMono(enabled){
 const root=document.documentElement
 if(!root||!/^https?:$/.test(location.protocol))return
 const id='kumo-mono-1101'
 document.getElementById(id)?.remove()
 if(!enabled)return
 let light=true
 for(const el of [document.body,root]){
  if(!el)continue
  const style=getComputedStyle(el),rgb=style.backgroundColor.match(/[\d.]+/g)?.map(Number)
  if(style.colorScheme==='dark')light=false
  if(!rgb||rgb.length<3||rgb[3]<.5)continue
  light=rgb[0]*.213+rgb[1]*.715+rgb[2]*.072>140
  break
 }
 const sheet=document.createElement('style');sheet.id=id
 sheet.textContent='html{filter:grayscale(1) '+(light?'invert(1)':'')+'!important;color-scheme:'+(light?'light':'dark')+'!important}'+
  (light?'html{background-color:white!important} img,video,canvas,picture>img{filter:invert(1)!important}':'')
 root.append(sheet)
}
