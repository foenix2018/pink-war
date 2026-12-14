// xr-standard: axes 2/3 are the thumbstick, not the touchpad.
// Older two-axis layouts use 0/1. Apply one radial dead zone, not one per axis.
export const XR_STICK_DEADZONE=.16;
const clamp01=n=>Math.max(0,Math.min(1,n));
const idle=()=>({x:0,z:0,runBlend:0,sprint:false,sprintGrip:false});
export function xrStickMotion(axes,{tracked=true,grip=false}={}){
 const i=axes?.length>=4?2:0;
 const x=Number(axes?.[i])||0,z=Number(axes?.[i+1])||0;
 const raw=Math.hypot(x,z);
 if(!tracked||!Number.isFinite(raw)||raw<=XR_STICK_DEADZONE)return idle();
 const power=clamp01((raw-XR_STICK_DEADZONE)/(1-XR_STICK_DEADZONE));
 const f=clamp01((power-.42)/.55);
 // A forward diagonal can run too. Side steps and reverse retain their stance.
 const ahead=clamp01(((-z/raw)-.24)/.42),blend=f*f*(3-2*f)*ahead;
 return {x:x/raw*power,z:z/raw*power,runBlend:blend,sprint:!!grip||blend>=.69,sprintGrip:!!grip};
}
export function createXRStickMotion(){
 let needsNeutral=true;
 return {reset(){needsNeutral=true;},read(axes,{tracked=true,grip=false}={}){
  if(!tracked){needsNeutral=true;return idle();}
  const m=xrStickMotion(axes,{grip});
  if(needsNeutral){if(!m.x&&!m.z)needsNeutral=false;return idle();}
  return m;
 }};
}
export function xrTravelSpeed(walk,sprint,blend,grip=false,aiming=false){
 if(aiming)return walk;
 return grip?sprint:walk+(sprint-walk)*clamp01(Number(blend)||0);
}
