// ÉCLIPSE-01 is a fictional single-target phase disruption, not damage.
export const ECLIPSE_SLOT=5;
export const ECLIPSE_LAB_COST=100;
export const ECLIPSE_PICKUP_RADIUS=.95;
export const ECLIPSE=Object.freeze({name:'ÉCLIPSE-01',legacySlot:'aurora',range:16,speed:22,stun:3,recharge:8,close:1.26});
export function eclipseProjectile(id,origin,direction,elevation=0){
 if(!origin||!direction||![origin.x,origin.y,origin.z,direction.x,direction.y,direction.z].every(Number.isFinite))return null;
 const n=Math.hypot(direction.x,direction.y,direction.z);
 if(n<.001)return null;
 const speed=ECLIPSE.speed/n;
 return {id,x:origin.x,y:origin.y,z:origin.z,vx:direction.x*speed,vy:direction.y*speed,vz:direction.z*speed,
  originX:origin.x,originY:origin.y,originZ:origin.z,originElevation:elevation,life:ECLIPSE.range/ECLIPSE.speed,
  damage:0,splash:0,power:1,weapon:'eclipse',phaseKnife:true,color:0xff56c7,hostile:false}; 
}
export function eclipseImpact(game,target,zone,at){
 if(!target||target===game.player||zone==='shield'||target.defenceTurret||target.boss||target.arrivalPending||target.hp<=0)return false;
 const end=game.time+ECLIPSE.stun;
 target.iemAt=game.time;target.iemUntil=Math.max(target.iemUntil||0,end);target.stunnedUntil=Math.max(target.stunnedUntil||0,end);
 target.motionX=target.motionZ=0;target.shotIntent=null;target.lockedTarget=null;target.burstRemaining=target.chargeProgress=0;
 game.event('iem-stun',{id:target.id,until:target.iemUntil,weapon:'eclipse',...at});return true;
}

// Exploration adapters run their own projectile clock without ArenaGame.step.
export function recoverStationEclipse(game,occluded){
 const d=game.eclipseDrop,p=game.player;
 if(!d||!p||game.time<d.placedAt+.22||Math.hypot(p.x-d.x,p.z-d.z)>ECLIPSE_PICKUP_RADIUS||
    Math.abs((p.elevation||0)-d.y)>.75)return false;
 const a={x:p.x,y:(p.elevation||0)+.56,z:p.z},b={x:d.x,y:d.y+.14,z:d.z};
 return !occluded(a,b)&&game.recoverEclipse(p);
}
