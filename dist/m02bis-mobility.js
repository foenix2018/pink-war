import {ARMOR_STAGES,suitCapabilities} from './armor-progression.js';
import {JETPACK_RULES,tryJump,updateJetpack} from './locomotion.js';
import {transitSurface} from './m02bis-transit.js?v=transit-1';

const RADIUS=.27;
export const CROUCH_DROP=.55;
export const bodyHeight=crouched=>crouched?1.24:1.80;
export const createM02bisMobility=()=>({elevation:0,verticalSpeed:0,grounded:true,crouched:false,airJumps:0,jumpHeld:false,lastGroundedAt:-99,jetpackArmed:false,jetpackActive:false,jetpackElapsed:0});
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
 if(stage>=12&&z<10&&floor<=.085){
  let limit=Infinity;
  for(const [a,b] of [[0,0],[RADIUS,0],[-RADIUS,0],[0,RADIUS],[0,-RADIUS]]){
   const deck=transitSurface(x+a,z+b,0);
   if(deck!==null&&deck>2.0)limit=Math.min(limit,deck-.30);
  }
  return limit;
 }
 return Infinity;
}
export function updateM02bisMobility(a,p,dt,{jump=false,jumpPressed=false,crouchToggle=false,physicalCrouch=null,blocked=false,stage=0,suit=1}={}){
 const down=!blocked&&(jump||jumpPressed),edge=!blocked&&(jumpPressed||down&&!a.jumpHeld);
 a.jumpHeld=down;
 const cap=suitCapabilities(suit);
 a.doubleJumpEnabled=cap.doubleJump;a.jetpackEnabled=cap.jetpack;
 a.jetpackDuration=ARMOR_STAGES[suit-1]?.jetpackDuration??0;
 const clearance=mobilityCeiling(p.x,p.z,p.y,stage)-p.y;
 if(!blocked&&a.grounded){
  const next=physicalCrouch??(crouchToggle?!a.crouched:a.crouched);
  if(next||clearance>=bodyHeight(false))a.crouched=next;
 }
 const kind=edge?tryJump(a,[],0):null;
 const ceiling=Math.max(0,clearance-bodyHeight(a.crouched));
 if(kind&&ceiling<=.015){a.verticalSpeed=0;a.grounded=true;a.jetpackArmed=a.jetpackActive=false;return null;}
 let remaining=Math.min(.066,Math.max(0,dt));
 while(remaining>1e-8){
  const step=Math.min(remaining,1/120);remaining-=step;
  updateJetpack(a,step,down);
  if(a.grounded)continue;
  const gravity=a.jetpackActive&&a.jetpackElapsed>JETPACK_RULES.boostWindow?0:18;
  a.verticalSpeed=Math.max(-18,a.verticalSpeed-gravity*step);
  a.elevation+=a.verticalSpeed*step;
  if(a.elevation>ceiling){a.elevation=ceiling;a.verticalSpeed=Math.min(0,a.verticalSpeed);}
  if(a.elevation<=0&&a.verticalSpeed<=0){
   a.elevation=a.verticalSpeed=a.airJumps=a.jetpackElapsed=0;
   a.grounded=true;a.jetpackArmed=a.jetpackActive=false;
  }
 }
 return kind;
}
export function m02bisMoveClear(a,stage,x,z,floor){
 return a.elevation<=Math.max(0,mobilityCeiling(x,z,floor,stage)-floor-bodyHeight(a.crouched))+.00001;
}
export function xrCrouch(previous,height){
 return Number.isFinite(height)&&height>.35?(previous?height<1.38:height<1.12):previous;
}
