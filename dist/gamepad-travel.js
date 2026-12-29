// A radial, re-scaled dead zone for the LEFT stick only.
// Keep camera/keyboard/touch/XR policy outside this module.
import {PAD_NEUTRAL_DEADZONE} from './gamepad-neutral.js';
export const GAMEPAD_WALK_DEADZONE=PAD_NEUTRAL_DEADZONE;
const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
export function gamepadRunBlend(x,z){
 // No boost for pure strafing; preserve the existing backwards speed cap. Keep the longitudinal
 // component so pushing diagonally is naturally less fast than straight.
 const forward=Math.abs(Number(z)||0);
 const t=clamp((forward-.43)/.48);return t*t*(3-2*t);
}
export function gamepadTravelMotion(x,z){
 const raw=Math.hypot(x,z);
 if(!Number.isFinite(raw)||raw<=GAMEPAD_WALK_DEADZONE)return {x:0,z:0,runBlend:0};
 // Gentle walking starts at the end of the dead zone; halfway is human
 // walking pace, full tilt calls the normal analog running speed.
 const magnitude=Math.pow((Math.min(raw,1)-GAMEPAD_WALK_DEADZONE)/(1-GAMEPAD_WALK_DEADZONE),.72);
 const u=x/raw*magnitude,v=z/raw*magnitude;
 return {x:u,z:v,runBlend:gamepadRunBlend(u,v)};
}
// Presentation/step sound must follow speed, not the instantaneous button.
export function gamepadRunning(active,previous,{speed=0,runBlend=0,crouched=false,covered=false}={}){
 return !!active&&!crouched&&!covered&&(previous?speed>2.86&&runBlend>.10:speed>3.32&&runBlend>.40);
}
