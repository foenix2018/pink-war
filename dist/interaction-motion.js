// Presentation-only motion curves: no state-machine or collision writes.
export const unit=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
export const smooth=x=>{x=unit(x);return x*x*(3-2*x);};
let query,match;
export function reducedInteractionMotion(){const media=globalThis.matchMedia;if(typeof media!=='function')return false;if(match!==media){match=media;query=media.call(globalThis,'(prefers-reduced-motion: reduce)');}return query?.matches===true;}
export function createInteractionLatch({duration=.22,reduced=false,initial=0}={}){
 let value=unit(initial),target=value,from=value,age=duration;
 return {set(next){next=unit(next);if(next===target)return;target=next;from=value;age=0;if(reduced){value=target;age=duration;}},tick(dt){age=Math.min(duration,age+Math.max(0,Number.isFinite(dt)?dt:0));value=age>=duration?target:from+(target-from)*smooth(age/duration);return value;},get moving(){return age<duration;},get value(){return value;}};
}
export function doorHardwarePose(amount,locked=false,reduced=false){
 const p=unit(amount),unlock=smooth(p/.12),release=smooth((p-.12)/.12);
 return {handle:locked||reduced?0:-.28*unlock*(1-release),bolt:unlock};
}
export function gatherVisualPose(age,{duration=.65,reduced=false}={}){
 const t=unit(age/duration),travel=reduced?smooth(t):smooth((t-.05)/.93);
 return {travel,scatter:reduced?0:.18*(1-travel)**1.4,spin:reduced?0:4*travel,scale:(.003+.009*(1-travel))*(1-smooth((t-.80)/.20)),opacity:1-smooth((t-.78)/.22)};
}
