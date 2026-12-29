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

// One-shot physical command confirmation, driven by mission state (not input).
// Loading a completed checkpoint restores its final pose without replaying it.
export function createControlFeedback({reduced=false,duration=.64}={}){
 let done=false,armed=false,age=duration,moving=false,from=0,settled=0;
 const sample=()=>{
  const t=unit(age/duration);
  return {latched:from+(settled-from)*smooth(t/.48),
   press:reduced||!moving?0:smooth(t/.19)*(1-smooth((t-.24)/.28)),
   flash:reduced||!moving?0:smooth(t/.16)*(1-smooth((t-.22)/.78))};
 };
 return {
  set(next,active=true){
   next=!!next;
   if(!next&&active)armed=true;
   if(next===done)return false;
   from=sample().latched;done=next;settled=Number(next);
   moving=armed&&!reduced;age=moving?0:duration;
   if(next)armed=false;
   return true;
  },
  tick(dt){if(moving){age=Math.min(duration,age+Math.max(0,Number.isFinite(dt)?dt:0));if(age>=duration)moving=false;}return sample();},
  get moving(){return moving;},get pose(){return sample();}
 };
}

// Authored touchscreen panels already carry the real command display. This
// gives their accepted-command / completion transitions a consistent brief
// feedback pulse, then leaves the text legible after isolation. No per-frame
// texture uploads, no additional light or geometry.
export function createPanelFeedback({reduced=reducedInteractionMotion(),isolates=false}={}){
 let phase=null,start=0,last=null;const duration=.52;
 return {update(next,now=globalThis.performance?.now()/1000){
  if(!Number.isFinite(now))now=last??0;
  if(phase===null){phase=next;start=now-duration;}
  else if(next!==phase){const was=phase;phase=next;start=was==='working'||next==='working'?now:now-duration;}
  if(last!==null&&now<last)start=now-duration;last=now;
  const t=unit((now-start)/duration),motion=reduced?0:smooth(t/.12)*(1-smooth((t-.18)/.82));
  const idle=isolates&&phase==='done'?.44:1;
  return {brightness:phase==='working'?1-.45*motion:idle+(1-idle)*motion,press:phase==='working'?motion:0,working:phase==='working',done:phase==='done'};
 }};
}
