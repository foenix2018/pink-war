import {frameDelta} from './frame-timing.js';
import {clipAscent,stopAtCeiling} from './player-ceiling.js?v=1';
import {m02bisReboundWalls} from './m02bis-structure.js';
import {ARMOR_STAGES,suitCapabilities} from './armor-progression.js';
import {JETPACK_RULES,SLIDE_RULES,tryJump,updateJetpack,canSlide,startSlide,endSlide,slideVelocity,tickSlideCooldown} from './locomotion.js';
import {transitSurface} from './m02bis-transit.js?v=transit-1-sas-lateral-1';

const RADIUS=.27;
export const CROUCH_DROP=.55;
export const bodyHeight=crouched=>crouched?1.24:1.80;
export const createM02bisMobility=()=>({elevation:0,verticalSpeed:0,grounded:true,crouched:false,airJumps:0,jumpHeld:false,lastGroundedAt:-99,jetpackArmed:false,jetpackActive:false,jetpackElapsed:0,velocity:{x:0,z:0},elapsed:0,lastRunAt:-99,sliding:false,slideTime:0,slideCooldown:0,slideTravel:null,mantle:null,mantleBlocked:0,nextMantleCheck:0,jumpImpulseX:0,jumpImpulseZ:0,jumpKind:null});
export function resetM02bisMobility(a){Object.assign(a,createM02bisMobility());}
export function rehearsalSuit(query){
 const n=Number(query.get('essai-tenue'));
 return query.get('debug')==='1'&&Number.isInteger(n)&&n>=2&&n<=ARMOR_STAGES.length?n:1;
}
const inside=(n,lo,hi)=>lo-RADIUS<=n&&n<=hi+RADIUS;
// Heights below the actual Blender lintels and structural panels. The
// transit ground and deck remain separate, even when their plan views overlap.
export function mobilityCeiling(x,z,floor,stage){
 if(z>=79.1&&x>=11.63-RADIUS)return 2.56;
 if(z>=79.1)return 4.12;
 if(z< -82){
  if(inside(x,-13.1,-11.8)||inside(x,12.7,14.4))return 2.83;
  return 4.95;
 }
 if(z< -60.3)return 3.53;
 if(inside(x,-13.4,-2.62)&&inside(z,47.76,58.24))return 2.80;
 if(inside(x,-12.05,-8.22)&&inside(z,10.35,18.3))return 3.40;
 if(stage>=9&&z<10&&floor<=.085){
  let limit=Infinity;
  for(const [a,b] of [[0,0],[RADIUS,0],[-RADIUS,0],[0,RADIUS],[0,-RADIUS]]){
   const deck=transitSurface(x+a,z+b,0);
   if(deck!==null&&deck>2.0)limit=Math.min(limit,deck-.30);
  }
  return limit;
 }
 return Infinity;
}
export function updateM02bisMobility(a,p,dt,{jump=false,jumpPressed=false,crouchToggle=false,physicalCrouch=null,blocked=false,sprinting=false,stage=0,suit=1,verified=null,ceilingProbe=null}={}){
 // Use the same elapsed time for cooldowns, jump and thrust; the caller
 // passes the smaller XR budget. The vertical solver still sweeps at 120 Hz.
 dt=frameDelta(dt);
 const down=!blocked&&(jump||jumpPressed),edge=!blocked&&(jumpPressed||down&&!a.jumpHeld);
 a.jumpHeld=down;
 const cap=suitCapabilities(suit);
 a.doubleJumpEnabled=verified?verified.doubleJump:cap.doubleJump;
 a.jetpackEnabled=verified?verified.jetpack:cap.jetpack;
 a.jetpackDuration=verified?verified.jetpackDuration:ARMOR_STAGES[suit-1]?.jetpackDuration??0;
 a.elapsed+=Math.max(0,dt);
 tickSlideCooldown(a,dt);
 if(sprinting||Math.hypot(a.velocity.x,a.velocity.z)>=SLIDE_RULES.runSpeed)a.lastRunAt=a.elapsed;
 const clearance=mobilityCeiling(p.x,p.z,p.y,stage)-p.y;
 if(blocked){endSlide(a);a.velocity.x=a.velocity.z=a.jumpImpulseX=a.jumpImpulseZ=0;}
 if(a.sliding&&edge&&SLIDE_RULES.duration-a.slideTime>=SLIDE_RULES.jumpCancelAfter)endSlide(a);
 else if(a.sliding&&crouchToggle)endSlide(a);
 else if(!blocked&&a.grounded&&physicalCrouch===null&&crouchToggle&&canSlide(a,a.velocity,sprinting,a.elapsed))startSlide(a,a.velocity);
 else if(!blocked&&a.grounded&&!a.sliding){
  const next=physicalCrouch??(crouchToggle?!a.crouched:a.crouched);
  if(next||clearance>=bodyHeight(false))a.crouched=next;
 }
 a.slideTravel=slideVelocity(a,dt);
 if(clearance<bodyHeight(false)&&!a.sliding)a.crouched=true;
 let kind=null;
 if(edge){
  a.x=p.x;a.z=p.z;
  // The canonical test reads absolute top/bottom heights. Flight and
  // checkpoint positions still use distinct offsets from the deck.
  a.elevation+=p.y;
  kind=tryJump(a,a.doubleJumpEnabled&&!a.grounded?m02bisReboundWalls(p,stage):[],0);
  a.elevation-=p.y;
  if(kind)a.jumpKind=kind;
 }
 const ceiling=Math.max(0,clearance-bodyHeight(a.crouched));
 if(kind&&ceiling<=.015){a.verticalSpeed=a.jumpImpulseX=a.jumpImpulseZ=0;a.grounded=true;a.jetpackArmed=a.jetpackActive=false;return null;}
 let remaining=dt;
 while(remaining>1e-8){
  const step=Math.min(remaining,1/120);remaining-=step;
  updateJetpack(a,step,down);
  if(a.grounded)continue;
  const gravity=a.jetpackActive&&a.jetpackElapsed>JETPACK_RULES.boostWindow?0:18;
  a.verticalSpeed=Math.max(-18,a.verticalSpeed-gravity*step);
  const before=p.y+a.elevation,requested=before+a.verticalSpeed*step;
  const next=clipAscent(before,requested,{x:p.x,z:p.z,bodyHeight:bodyHeight(a.crouched),radius:RADIUS,probe:ceilingProbe});
  a.elevation=next-p.y;
  if(next<requested||a.elevation>ceiling){a.elevation=Math.min(ceiling,a.elevation);stopAtCeiling(a);}
  if(a.elevation<=0&&a.verticalSpeed<=0){
   a.elevation=a.verticalSpeed=a.airJumps=a.jetpackElapsed=a.jumpImpulseX=a.jumpImpulseZ=0;
   a.grounded=true;a.jetpackArmed=a.jetpackActive=false;
  }
 }
 return kind;
}
export function m02bisImpulse(a,dt){
 if(!a.jumpImpulseX&&!a.jumpImpulseZ)return null;
 const decay=Math.exp(-Math.max(0,dt)*5),travel=(1-decay)/5;
 const x=a.jumpImpulseX*travel,z=a.jumpImpulseZ*travel;
 a.jumpImpulseX*=decay;a.jumpImpulseZ*=decay;
 return {x,z};
}
export function recordM02bisTravel(a,dx,dz,dt){
 a.velocity.x=dt>0?dx/dt:0;a.velocity.z=dt>0?dz/dt:0;
 if(a.sliding&&Math.hypot(a.velocity.x,a.velocity.z)<.12){endSlide(a);a.slideTravel=null;}
}
export function m02bisMoveClear(a,stage,x,z,floor,ceilingProbe){
 if(a.elevation>Math.max(0,mobilityCeiling(x,z,floor,stage)-floor-bodyHeight(a.crouched))+.00001)return false;
 if(!ceilingProbe||a.elevation<=.04)return true;
 const feet=floor+a.elevation;
 return !Number.isFinite(ceilingProbe(x,z,feet+.07,feet+bodyHeight(a.crouched)-.024,RADIUS));
}
export function xrCrouch(previous,height){
 return Number.isFinite(height)&&height>.35?(previous?height<1.38:height<1.12):previous;
}
