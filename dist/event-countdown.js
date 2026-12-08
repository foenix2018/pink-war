// Display seconds rounded up so that a live event never reads 00:00 early.
// The caller supplies authoritative simulation time; no wall-clock timer runs here.
export function countdownText(remaining){
 const whole=Number.isFinite(remaining)&&remaining>0?Math.max(1,Math.ceil(remaining-1e-9)):0;
 return String(Math.floor(whole/60)).padStart(2,'0')+':'+String(whole%60).padStart(2,'0');
}
export function paintEventCountdown(node,remaining){
 const text=countdownText(remaining);
 if(node.textContent!==text)node.textContent=text;
 return text;
}
export function createEventCountdown(doc,label){
 const time=doc.createElement('span');
 time.className='pw-event-countdown';
 time.dataset.eventCountdown='';
 time.setAttribute('role','timer');
 time.setAttribute('aria-label',label);
 time.hidden=true;
 paintEventCountdown(time,0);
 return time;
}
