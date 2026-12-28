// One recorded contact per physical step, measured in metres after collision.
// The island's established walk/crouch/sprint cadence is the reference.
// Presentation only: does not emit game-AI noise or change movement.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function footfallLength(speed,crouched=false){
 return crouched?.62:.80+.45*clamp((speed-3.15)/(6-3.15),0,1);
}
export function createFootfallCadence(){
 let last=null,phase=0,foot=0,fall=0,still=0;
 function reset(){last=null;phase=0;fall=0;still=0;}
 function step(dt,p,{active=true,moving=true,grounded=p?.grounded??true,crouched=p?.crouched??false,onLift=p?.onLift,suppressed=false}={}){
  if(!active||!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||!Number.isFinite(dt)||dt<=0||dt>.20){reset();return null;}
  const blocked=suppressed||!!onLift||!!p.sliding||!!p.jetpackActive||!!p.mantle;
  const previous=last;last={x:p.x,z:p.z,grounded,blocked};
  if(blocked){phase=0;fall=0;return null;}
  if(!previous||previous.blocked){phase=0;fall=0;return null;}
  const distance=Math.hypot(p.x-previous.x,p.z-previous.z);
  // No delayed burst on checkpoint jumps, zone transfers or tab resuming.
  if(distance>Math.max(.45,dt*11+.10)){phase=0;fall=0;return null;}
  if(!grounded){phase=0;fall=Math.min(fall,Number.isFinite(p.verticalSpeed)?p.verticalSpeed:0);return null;}
  if(!previous.grounded){const landing=fall<-3.2;const impact=fall;phase=0;fall=0;
   return landing?{kind:'landing',foot:foot++%2,speed:clamp(-impact*.65,3,7),crouched}:null;}
  fall=0;
  if(!moving){phase=0;still=0;return null;}
  const speed=distance/dt;
  if(speed<.10){still+=dt;if(still>=.18)phase=0;return null;} // pushing a wall is silent
  still=0;
  phase+=distance/footfallLength(speed,crouched);
  if(phase+1e-8<1)return null;
  phase=(phase+1e-8)%1;
  return {kind:'step',foot:foot++%2,speed,crouched};
 }
 return {step,reset};
}
