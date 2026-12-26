import {SP09} from './sp09-profile.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Fictional energy-bolt tuning: separate cadence from damage and warning time.
const TEMPO=Object.freeze({
 stalker:[1.58,.78],sp09:[1.36,.84],probe:[1.50,.77],seer:[1.43,.74],
 synth:[1.43,.76],listener:[1.37,.81],scuttler:[1.5,.75],trooper:[1.48,.8],
 bulwark:[1.50,.80],brute:[1.38,.83],sentinel:[1.47,.82],se04:[1.46,.82],
});
export function hostileShotProfile(wave=1,form='stalker'){
  const level=Math.max(1,wave),probe=form==='probe';
  const base=form==='stalker'?{speed:31,interval:1.15,lead:.08}:
    form==='sp09'?{speed:62,interval:SP09.interval,lead:.38}:
    {speed:Math.min(66,(probe?29:36)+level*.8),interval:Math.max(probe?.95:.88,(probe?2.15:2.1)-level*.055),lead:form==='seer'?.28:form==='listener'?.24:probe?.18:.20};
  const [speed,interval]=TEMPO[form]||[1.4,.80];
  return {...base,speed:base.speed*speed,interval:base.interval*interval};
}
// An intercept chosen once, using visible motion. Bullets never follow the target.
export function predictShot(origin,target,velocity,speed,maxLead=.2){
  const distance=Math.hypot(target.x-origin.x,target.y-origin.y,target.z-origin.z);
  const t=Math.min(maxLead,distance/Math.max(1,speed));
  return {x:target.x+clamp(velocity?.x||0,-12,12)*t,
    y:target.y+clamp(velocity?.y||0,-12,12)*t,z:target.z+clamp(velocity?.z||0,-12,12)*t};
}
