export const PLAYER_SPEEDS=Object.freeze({walk:2.2,sprint:4.8,crouch:1.1,side:.75,strafeMax:2.2,back:.75});
export const GAMEPAD_SPEED_MULTIPLIER=1.25;
export const TOUCH_SPEED_MULTIPLIER=1.25;
// UNE seule règle de vitesse de déplacement pour tous les niveaux (arène, chapitres 1 à 20, forêt, ligne 9, hélice…) :
// `playerTravelSpeed` donne la vitesse de base (marche, course, accroupi, stick analogique, VR) et `travelScale` le facteur
// tactile / manette. Les moteurs qui calculent leur propre déplacement (M01 bis, M02 bis) l'appellent au lieu d'avoir leurs constantes.
export const ANALOG_RUN_SPEED=3.5;
import {xrTravelSpeed} from './xr-stick-motion.js';
// En vol au jetpack : nettement plus vite qu'à pied, et presque autant de côté que vers l'avant (les appuis ne limitent plus rien).
// La VR garde ses vitesses au sol, pour le confort.
export const JETPACK_TRAVEL=Object.freeze({cruise:4.4,analog:6,sprint:7.6,side:.95,strafeMax:7.2,back:.85});
export const flightRatios=player=>player?.jetpackActive?JETPACK_TRAVEL:PLAYER_SPEEDS;
export function playerTravelSpeed({crouched=false,sprint=false,runBlend=0,xr=null,jetpack=false}={}){
  if(jetpack&&!xr&&!crouched)return sprint?JETPACK_TRAVEL.sprint:JETPACK_TRAVEL.cruise+(JETPACK_TRAVEL.analog-JETPACK_TRAVEL.cruise)*Math.max(0,Math.min(1,Number(runBlend)||0));
  if(crouched)return PLAYER_SPEEDS.crouch;
  if(xr)return xrTravelSpeed(PLAYER_SPEEDS.walk,PLAYER_SPEEDS.sprint,xr.runBlend,xr.sprintGrip,xr.aim);
  if(sprint)return PLAYER_SPEEDS.sprint;
  const blend=Math.max(0,Math.min(1,Number(runBlend)||0));
  return PLAYER_SPEEDS.walk+(ANALOG_RUN_SPEED-PLAYER_SPEEDS.walk)*blend;
}
export const travelScale=({touch=false,gamepad=false}={})=>touch?TOUCH_SPEED_MULTIPLIER:gamepad?GAMEPAD_SPEED_MULTIPLIER:1;
export const touchAnalogSprint=(x,z)=>Math.hypot(Number(x)||0,Number(z)||0)>=.88;
export const JUMP_RULES=Object.freeze({ground:7.25,air:6.65,wall:7.0,wallPush:6.2,wallReach:.82,coyote:.10});
// The second airborne press arms the compact thrusters for a short, finite hold.
// Hold the second press to hover for the equipped duration; releasing stops the thrusters at once and they do not recharge in the air.
export const NPS03_PULSE_DURATION=.27;
export const JETPACK_RULES=Object.freeze({maxDuration:2,boostWindow:.16,brake:14,settleSpeed:.08,lowFuel:.2});
// Fuel left, from 1 (full) to 0 (empty): drives the gauge on the pack and the sputter of the thrusters.
// The forge supplies the equipped duration including tank upgrades and wear.
export const jetpackDuration=player=>player?.jetpackDuration>0?player.jetpackDuration:JETPACK_RULES.maxDuration;
export const jetpackFuel=player=>player?.jetpackArmed?Math.max(0,Math.min(1,1-(player.jetpackElapsed||0)/jetpackDuration(player))):0;
export function updateJetpack(player,dt,held){
  player.nps03Pulse=player.grounded||player.doubleJumpEnabled!==true?0:Math.max(0,(player.nps03Pulse||0)-dt);
  if(player.jetpackEnabled!==true||player.grounded||!held||!player.jetpackArmed){player.jetpackArmed=false;player.jetpackActive=false;return false;}
  player.jetpackElapsed=(player.jetpackElapsed||0)+Math.max(0,dt);
  // Allow for sub-nanosecond rounding when summing frame times at e.g. 30 Hz.
  if(player.jetpackElapsed+1e-9>=jetpackDuration(player)){player.jetpackArmed=false;player.jetpackActive=false;return false;}
  player.jetpackActive=true;
  if(player.jetpackElapsed>JETPACK_RULES.boostWindow){
    const alpha=1-Math.exp(-JETPACK_RULES.brake*dt);
    player.verticalSpeed+=(JETPACK_RULES.settleSpeed-player.verticalSpeed)*alpha;
  }
  return true;
}

export function nearbyJumpWall(player,obstacles){
  let closest=null;
  for(const wall of obstacles){
    if(wall.walkableSurface||wall.height<1.1||player.elevation>=(wall.y||0)+wall.height-.2
      ||player.elevation+1.7<(wall.y||0)+.2)continue;
    const x=Math.max(wall.x-wall.hx,Math.min(wall.x+wall.hx,player.x));
    const z=Math.max(wall.z-wall.hz,Math.min(wall.z+wall.hz,player.z));
    const dx=player.x-x,dz=player.z-z,distance=Math.hypot(dx,dz);
    if(distance>JUMP_RULES.wallReach||distance<.001||closest&&distance>=closest.distance)continue;
    closest={x:dx/distance,z:dz/distance,distance,wall};
  }
  return closest;
}
export function tryJump(player,obstacles,time){
  if(player.crouched)return null;
  const ground=player.grounded||(time-(player.lastGroundedAt??-99)<JUMP_RULES.coyote&&!player.airJumps);
  if(ground){player.grounded=false;player.verticalSpeed=JUMP_RULES.ground*(player.jumpMul||1);player.airJumps=0;player.lastGroundedAt=-99;player.jetpackArmed=false;player.jetpackActive=false;player.jetpackElapsed=0;player.nps03Pulse=0;return 'ground';}
  // NOX-1 (and any hero with `maxAirJumps`) chains more air jumps; everyone else keeps exactly one.
  if(player.doubleJumpEnabled!==true||(player.airJumps||0)>=(player.maxAirJumps||1))return null;
  const wall=nearbyJumpWall(player,obstacles);
  player.airJumps=(player.airJumps||0)+1;player.verticalSpeed=(wall?JUMP_RULES.wall:JUMP_RULES.air)*(player.jumpMul||1);
  player.nps03Pulse=wall?0:NPS03_PULSE_DURATION;
  player.jetpackArmed=!wall&&player.jetpackEnabled===true&&player.airJumps===1;player.jetpackActive=player.jetpackArmed;player.jetpackElapsed=0;
  if(wall){player.jumpImpulseX=wall.x*JUMP_RULES.wallPush;player.jumpImpulseZ=wall.z*JUMP_RULES.wallPush;}
  return wall?'wall':player.airJumps>1?'triple':'double';
}

// Exact integration of a damped horizontal velocity: acceleration and braking
// have the same travelled distance at 30, 60, 90 and 120 Hz.
export function inertialMove(state,targetX,targetZ,dt,{grounded=true,crouched=false}={}){
 if(!(dt>0))return{x:0,z:0};
 state.x=Number.isFinite(state.x)?state.x:0;state.z=Number.isFinite(state.z)?state.z:0;
 const stopping=Math.hypot(targetX,targetZ)<.01,rate=grounded?(stopping?12:crouched?14:8):7;
 const decay=Math.exp(-rate*dt),integral=(1-decay)/rate;
 const x=targetX*dt+(state.x-targetX)*integral,z=targetZ*dt+(state.z-targetZ)*integral;
 state.x=targetX+(state.x-targetX)*decay;state.z=targetZ+(state.z-targetZ)*decay;
 if(stopping&&Math.hypot(state.x,state.z)<.008)state.x=state.z=0;
 return{x,z};
}

// Slide: pressing crouch while sprinting throws the player low along the run direction, feet first. The speed is a burst
// that eases out over the slide, the body stays crouched (low hitbox and camera), and a cooldown stops it being chained.
export const SLIDE_RULES=Object.freeze({duration:.8,boost:1.45,minSpeed:2.9,runSpeed:3.6,runGrace:.5,maxSpeed:8.2,cooldown:1.3,jumpCancelAfter:.18});
export function canSlide(player,velocity,sprinting,time=0){
  if(!player||!player.grounded||player.crouched||(player.slideTime||0)>0||(player.slideCooldown||0)>0)return false;
  const speed=Math.hypot(velocity?.x||0,velocity?.z||0);
  // A run is what counts, not the exact stick position at the instant of the press: a thumb that slips off full tilt while
  // reaching for the button, or a sprint released a moment ago, still slides while the body is carrying the speed.
  const recentRun=time-(player.lastRunAt??-99)<=SLIDE_RULES.runGrace;
  return speed>=SLIDE_RULES.minSpeed&&(!!sprinting||speed>=SLIDE_RULES.runSpeed||recentRun);
}
export function startSlide(player,velocity){
  const speed=Math.hypot(velocity.x,velocity.z);
  player.sliding=true;player.slideTime=SLIDE_RULES.duration;player.crouched=true;
  player.slideSpeed=Math.min(SLIDE_RULES.maxSpeed,speed*SLIDE_RULES.boost);
  player.slideDirX=velocity.x/speed;player.slideDirZ=velocity.z/speed;
  return player.slideSpeed;
}
export function endSlide(player){
  if(!player.sliding)return;
  player.sliding=false;player.slideTime=0;player.slideSpeed=0;player.crouched=false;player.slideCooldown=SLIDE_RULES.cooldown*(player.slideCooldownMul||1);
}
// Advance the slide by dt: returns the planar velocity to apply, or null when it is over (the player stands up).
export function slideVelocity(player,dt){
  if(!player.sliding)return null;
  player.slideTime=Math.max(0,player.slideTime-dt);
  if(player.slideTime<=0||!player.grounded){endSlide(player);return null;}
  const k=player.slideTime/SLIDE_RULES.duration,speed=player.slideSpeed*(.25+.75*k*k);
  return{x:player.slideDirX*speed,z:player.slideDirZ*speed};
}
export function tickSlideCooldown(player,dt){if((player.slideCooldown||0)>0)player.slideCooldown=Math.max(0,player.slideCooldown-dt);}
// Accroupissement AUTOMATIQUE à couvert derrière un objet bas, et relevé automatique en le quittant (un accroupi demandé à la main
// n'est jamais relevé). `holder` retient l'état (`coverCrouch`), `crouched` est l'état actuel ; retourne le nouvel état accroupi.
export function autoCoverCrouch(holder,coverMove,{crouched=false,lowCeiling=false,toggled=false}={}){
 if(coverMove?.low){
  if(typeof holder.coverEntryCrouch!=='boolean')holder.coverEntryCrouch=!!crouched;
  if(toggled)holder.coverEntryCrouch=!holder.coverEntryCrouch;
  // Record whether the present crouch was forced by cover. Aim may temporarily
  // raise the avatar, but must not erase a manually chosen stance.
  holder.coverCrouch=!holder.coverEntryCrouch;
  return !coverMove.stand||lowCeiling;
 }
 if(typeof holder.coverEntryCrouch==='boolean'){
  const restore=holder.coverEntryCrouch;delete holder.coverEntryCrouch;
  holder.coverCrouch=false;return restore||!!lowCeiling;
 }
 if(coverMove){
  // High cover is a real stance; crouch toggles do not detach or initiate a slide.
  holder.coverCrouch=false;
  return lowCeiling||(toggled?!crouched:crouched);
 }
 if(toggled)holder.coverCrouch=false;
 if(holder.coverCrouch){holder.coverCrouch=false;return !!lowCeiling;}
 return crouched;
}
