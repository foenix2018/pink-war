import {touchLook} from './sensitivity-options.js';
import {frameDelta} from './frame-timing.js';
// Continuous mobile camera orbit, independent of pointermove event frequency.
// Hold a finger to either side of its initial right-half contact point to turn.
export const TOUCH_ORBIT_DEADZONE=12;
export const TOUCH_ORBIT_REACH=112;
export const TOUCH_ORBIT_MAX_SPEED=4.2; // radians per second
export const TOUCH_SWIPE_GAIN=1.5;
export const TOUCH_LOOK_YAW=.003;
export const TOUCH_LOOK_PITCH=.0027;
export const TOUCH_LOOK_HOLD=.65;
export function createTouchOrbit({deadzone=TOUCH_ORBIT_DEADZONE,reach=TOUCH_ORBIT_REACH,maxSpeed=TOUCH_ORBIT_MAX_SPEED,swipe=false}={}){
 let pointer=null,startX=0,lastX=0,lastY=0,offset=0,width=Infinity;
 function start(id,x,y,viewportWidth=Infinity){
  if(pointer!==null||!Number.isFinite(x)||!Number.isFinite(y))return false;
  pointer=id;startX=lastX=x;lastY=y;offset=0;width=viewportWidth;return true;
 }
 // The last 12 px at a screen edge used to be a complete dead band: there
 // was no room to move far enough to engage the held yaw. Calibrate each side
 // independently at touchdown, without changing ordinary central gestures.
 function rangeFor(value){
  const available=value<0?Math.max(0,startX):(Number.isFinite(width)?Math.max(0,width-1-startX):Infinity);
  if(!Number.isFinite(available)||available>=reach)return {dead:deadzone,end:reach};
  // Keep the normal dead zone until it would occupy over a quarter of the
  // available drag. At the physical edge, about one CSS pixel is still noise.
  const dead=Math.min(deadzone,Math.max(1.25,available*.25));
  return {dead,end:Math.min(reach,Math.max(dead+1,available))};
 }
 function move(id,x,y){
  if(pointer===null||id!==pointer||!Number.isFinite(x)||!Number.isFinite(y))return {fineX:0,deltaY:0};
  const old=offset,dx=Math.max(-90,Math.min(90,x-lastX)),dy=Math.max(-90,Math.min(90,y-lastY));
  lastX=x;lastY=y;offset=x-startX;
  // Fine flick corrections at center; outside, finger position controls rate.
  const k=touchLook();
  return {fineX:swipe||(Math.abs(old)<=rangeFor(old).dead&&Math.abs(offset)<=rangeFor(offset).dead)?dx*TOUCH_SWIPE_GAIN*k:0,deltaY:dy*TOUCH_SWIPE_GAIN*k};
 }
 function speed(){
  if(pointer===null)return 0;
  // Do not require the user to drag beyond a physical edge to reach normal speed.
  const {dead,end}=rangeFor(offset);
  const x=Math.min(1,Math.max(0,(Math.abs(offset)-dead)/Math.max(1,end-dead)));
  return x>0?Math.sign(offset)*maxSpeed*Math.pow(x,1.2):0;
 }
 // step returns angular displacement (radians), not angular velocity. Match the
 // campaign clock when rendering falls below 20 fps; lifecycle resets still stop drift.
 function step(dt){return speed()*frameDelta(dt)*touchLook();}
 function reset(){pointer=null;startX=lastX=lastY=offset=0;width=Infinity;}
 function end(id){if(pointer===null||id!==pointer)return false;reset();return true;}
 return {start,move,step,end,reset,get active(){return pointer!==null;},get speed(){return speed();}};
}
