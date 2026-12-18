// Built-in Chromium page. No extension APIs, remote code or dynamic markup.
const $=s=>document.querySelector(s)
const modal={open:false}
const ambient={x:3,y:3,low:0,high:0,step:()=>1,remaining:()=>0,paint(){}}
// KUMO_RENDERER
const pref={paused:reduce,tint:'225,230,240'}
const pause=$('#pause')
function label(){
 pause.textContent=pref.paused?'▶':'Ⅱ'
 pause.ariaLabel=pref.paused?'Продолжить':'Пауза'
}
pause.onclick=()=>{pref.paused=!pref.paused;label();animateAgain()}
const engines=['https://www.google.com/search?q=','https://yandex.ru/search/?text=','https://duckduckgo.com/?q=','https://www.bing.com/search?q=','https://search.brave.com/search?q=']
$('form').onsubmit=e=>{
 e.preventDefault()
 const q=$('input').value.trim()
 if(q)location.assign(engines[$('select').selectedIndex]+encodeURIComponent(q))
}
label();tick();setInterval(tick,1000);draw(0);animateAgain()
document.addEventListener('visibilitychange',animateAgain)
document.documentElement.dataset.ready='true'
