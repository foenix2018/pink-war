// Civilian prequel: physical-distance cadence and the same bounded clock as
// the playable campaign. No new geometry, story triggers or equipment.
import {frameDelta,simulationSlices} from './frame-timing.js';
import {movePlayer} from './m00-walk-collision.js';
import {footfallLength} from './player-footfall-cadence.js?v=allure-1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const PREQUEL_FOOT_SURFACES=Object.freeze(['tarmac','concrete','stone','wood']);
// Actual Vesper road layers: ±6.37 m centre, 5.75 m wide. The median and
// sidewalks are concrete. The room surfaces refer to the current authored
// floors: apartment parquet, lobby terrazzo, Tilleuls ceramic, caserne
// stone tiles, refuge / radio station concrete and capsule-site asphalt.
export function prequelFloor(space,{x=0}={}){
 if(space==='city'){const ax=Math.abs(x);return ax>=3.495&&ax<=9.245?'tarmac':'concrete';}
 return ({apartment:'wood',lobby:'stone',lab:'stone',caserne:'stone',capsules:'tarmac',farewell:'concrete',refuge:'concrete','radio-salvage':'concrete'})[space]||'concrete';
}
export function prequelDamping(fractionAt60,elapsed){
 return 1-Math.pow(1-clamp(fractionAt60,0,1),frameDelta(elapsed)*60);
}
export function prequelClock(elapsed){return frameDelta(elapsed);}
export function prequelViewSlices(elapsed){return simulationSlices(elapsed);}
export function prequelMove(collision,p,dt,dx,dz,sprint=false,runBlend=0){
 const time=prequelClock(dt),x=clamp(dx,-1,1),z=clamp(dz,-1,1),len=Math.max(1,Math.hypot(x,z));
 const speed=2.55+(4.2-2.55)*(sprint?1:clamp(Number(runBlend)||0,0,1)),sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
 if(time<=0)return {distance:0,speed:0,moving:false};
 collision.updateDynamic?.(p);
 const distance=movePlayer(collision,p,(x*cos+z*sin)*time*speed/len,(-x*sin+z*cos)*time*speed/len);
 return {distance,speed:distance/time,moving:Math.hypot(x,z)>.05};
}
// Change step length with actual speed and the character's age/height. Keep
// fractional distance, not just a single event per render frame. A full stop,
// pause or transfer discards the partial step rather than playing a late burst.
export function prequelStepLength(speed,hero='ghju',adult=false){
 const stature=(hero==='lylu'?1.045:1)*(adult?1.12:1);
 return footfallLength(speed)*.87*stature;
}
export function createPrequelCadence(){
 let phase=0,foot=0,still=0,total=0;
 function reset(){phase=0;still=0;}
 function advance(dt,{distance=0,speed=0,moving=false,hero='ghju',adult=false}={}){
  const t=prequelClock(dt);if(!t||!Number.isFinite(distance)||!Number.isFinite(speed)||distance<0||distance>t*4.2+.08){reset();return null;}
  if(!moving){reset();return null;}
  if(speed<.10){still+=t;if(still>=.18)reset();return null;}
  still=0;phase+=distance/prequelStepLength(speed,hero,adult);
  if(phase+1e-8<1)return null;
  phase=(phase+1e-8)%1;total++;return {foot:foot++%2,speed,volume:adult?.085:.066,rate:adult?1.01:1.07};
 }
 return {advance,reset,stats:()=>({steps:total,phase,foot})};
}
