// Pink Wars · game feel V80. Flat-screen input follows the exact N19
// gold-standard camera equation. Controller and touch are already calibrated
// upstream, so there is no second gain, and look deltas are consumed once.
// No dependency on a scene, renderer, animation rig, HUD, or physics engine.
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
export const GOLD_LOOK_LIMIT=1.34;
export const GOLD_POINTER_GAIN=.003;
const number=v=>Number.isFinite(v)?v:0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function campaignGoldLook(yaw,pitch,{controls={},touch={},orbit=0,dt=0,sensitivity=1}={}){
 const gain=number(sensitivity),elapsed=number(dt);
 const result={
  yaw:number(yaw)-(number(controls.lookX)*elapsed+number(touch.lookDX)*TOUCH_LOOK_YAW+number(orbit)*TOUCH_LOOK_HOLD)*gain,
  pitch:clamp(number(pitch)-(number(controls.lookY)*elapsed+number(touch.lookDY)*TOUCH_LOOK_PITCH)*gain,-GOLD_LOOK_LIMIT,GOLD_LOOK_LIMIT)
 };
 touch.lookDX=touch.lookDY=0;return result;
}
export function campaignGoldPointer(yaw,pitch,dx,dy,sensitivity=1){
 const gain=GOLD_POINTER_GAIN*number(sensitivity);
 return {yaw:number(yaw)-number(dx)*gain,pitch:clamp(number(pitch)-number(dy)*gain,-GOLD_LOOK_LIMIT,GOLD_LOOK_LIMIT)};
}
export function campaignGoldMove(controls={},touch={}){
 return {x:clamp(number(controls.moveX)+number(touch.x),-1,1),z:clamp(number(controls.moveZ)+number(touch.z),-1,1)};
}
