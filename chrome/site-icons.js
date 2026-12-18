// The letter stays visible until a usable image loads. No icon aggregators.
const siteIcon = (() => {
 const style=document.createElement('style')
 style.textContent=`
 #links strong img{display:block;width:55%;height:55%;object-fit:contain;
   filter:grayscale(1) contrast(.86) brightness(1.25) drop-shadow(0 1px 2px #000)}
 #links strong:has(img){background:linear-gradient(145deg,#454548,#232325);border-color:#ffffff20}
 #links button:hover strong:has(img){background:linear-gradient(145deg,#56565a,#303033)}
 `
 document.head.append(style)
 const mobile=new Map()
 let seq=0
 if(window.KumoMobile)window.receiveSiteIcon=(key,data)=>{
  const finish=mobile.get(key)
  if(finish){mobile.delete(key);finish(data)}
 }
 return function(button,label,address){
  const box=document.createElement('strong')
  box.textContent=Array.from(label||'?')[0].toUpperCase()
  box.setAttribute('aria-hidden','true')
  button.prepend(box)
  const page=new URL(address)
  if(!/^https?:$/.test(page.protocol)||page.username||page.password)return
  const img=new Image()
  img.alt=''
  img.referrerPolicy='no-referrer'
  img.decoding='async'
  img.onload=()=>{
   if(box.isConnected&&img.naturalWidth>1&&img.naturalHeight>1)box.replaceChildren(img)
  }
  const src='https://'+page.hostname+'/favicon.ico'
  if(window.KumoMobile){
   const key=++seq
   mobile.set(key,data=>{if(data&&box.isConnected)img.src=data})
   setTimeout(()=>mobile.delete(key),12000)
   send('siteIcon',key,src)
   return
  }
  img.onerror=()=>{
   img.onerror=null
   if(location.protocol==='chrome-extension:'&&box.isConnected){
    const cached=new URL(chrome.runtime.getURL('/_favicon/'))
    cached.searchParams.set('pageUrl',page.href)
    cached.searchParams.set('size','64')
    img.src=cached.href
   }
  }
  img.src=src
 }
})()
