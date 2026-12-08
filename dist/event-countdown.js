// Display seconds rounded up so that a live event never reads 00:00 early.
// The caller supplies authoritative simulation time; no wall-clock timer runs here.
export function countdownText(remaining){
 const whole=Number.isFinite(remaining)&&remaining>0?Math.max(1,Math.ceil(remaining-1e-9)):0;
 return String(Math.floor(whole/60)).padStart(2,'0')+':'+String(whole%60).padStart(2,'0');
}
