import {liftHeightAt} from './world-layout.js';
import {rangeVentilationPlan} from './range-ventilation.js';

const diffusers=rangeVentilationPlan().diffusers;
const eyeY=p=>(Number.isFinite(p.elevation)?p.elevation:0)+(p.crouched?.82:1.55);

// Read the same kinematic curve as the physical platform. No independent clock
// and no ramp audio while a lift is parked, including on checkpoint restart.
export function movingLiftSource(lifts,time,p){
 if(!p||!Number.isFinite(time))return null;
 let result=null,nearest=30;
 for(const lift of lifts||[]){
  const y=liftHeightAt(lift,time);
  const speed=Math.abs(liftHeightAt(lift,time+.04)-liftHeightAt(lift,time-.04))/.08;
  if(speed<.045)continue;
  const distance=Math.hypot(lift.x-p.x,lift.z-p.z,y-eyeY(p));
  if(distance<nearest){
   nearest=distance;result={x:lift.x,y,z:lift.z,speed,moving:true};
  }
 }
 return result;
}

// One recorded air loop mixed across the exact ceiling diffusers; no four-way
// decoding and no sound beyond the rear/ceiling coverage of these outlets.
export function rangeVentMix(p,yaw=0){
 if(!p)return {gain:0,pan:0};
 let gain=0,pan=0;
 for(const v of diffusers){
  const dx=v.x-p.x,dz=v.z-p.z,d=Math.hypot(dx,dz,v.y-eyeY(p));
  const strength=.033*Math.max(0,1-d/17)**2;
  gain+=strength;
  pan+=strength*Math.sin(Math.atan2(dx,-dz)-yaw)*.72;
 }
 return {gain,pan:gain?pan/gain:0};
}
