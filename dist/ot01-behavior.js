// Distances in metres, timings in simulation seconds. Shared with the animation viewer.
export const OT01=Object.freeze({
 cosHalfView:Math.cos(55*Math.PI/180),walk:1.28,run:4.65,
 guard:2.35,stop:1.17,reach:1.28,impactReach:1.38,
 windup:.34,recovery:.64,followThrough:.26
});

export function calmOT01(e){
 e.awareness='patrol';e.alertedUntil=0;e.lastSeenAt=-999;
 e.lastHeardAt=-999;e.lastKnownX=e.x;e.lastKnownZ=e.z;e.lastKnownHeight=e.elevation||0;
 e.meleeIntent=null;e.chargeProgress=0;e.otGuard=false;e.combatPose='patrol';
 e.searchSweep=null;e.specialistAI=null;e.bridgeDetour=null;
}

export function ot01Order(e,threat){
 const d=Math.hypot(threat.x-e.x,threat.z-e.z),near=d<=OT01.stop;
 return {point:near?{x:e.x,z:e.z}:{x:threat.x,z:threat.z},stopDistance:near?0:OT01.stop,
  speedScale:near?0:1,canFire:true,state:near?'punch-guard':'spectre-stalk'};
}

// A punch is committed to its original direction. A sidestep or a new wall can defeat it.
export function updateOT01Punch(e,{time,player,seen,allowed,blocked}){
 const range=Math.hypot(player.x-e.x,player.z-e.z);
 const bearing=Math.atan2(player.x-e.x,player.z-e.z)+Math.PI;
 const onAxis=yaw=>Math.cos(bearing-yaw);
 const from={x:e.x,y:(e.elevation||0)+1.32,z:e.z};
 const to={x:player.x,y:(player.elevation||0)+(player.crouched?.78:1.21),z:player.z};
 if(!seen||!allowed||e.iemUntil>time||e.stunnedUntil>time||range>OT01.impactReach||
    Math.abs((e.elevation||0)-(player.elevation||0))>.68||blocked(from,to)){
  e.meleeIntent=null;e.chargeProgress=0;
  if(e.combatPose==='melee-windup')e.combatPose=seen?'punch-guard':'patrol';
  return false;
 }
 if(!e.meleeIntent){
  if(e.attackTimer>0||range>OT01.reach||onAxis(e.yaw??bearing)<.94)return false;
  e.punchSide=e.punchSide===1?-1:1;
  e.meleeIntent={start:time,until:time+OT01.windup,yaw:e.yaw??bearing};
 }
 const intent=e.meleeIntent;
 e.combatPose='melee-windup';e.chargeProgress=Math.min(1,(time-intent.start)/OT01.windup);
 if(time<intent.until)return false;
 e.meleeIntent=null;e.chargeProgress=0;e.combatPose='punch-recovery';
 e.lastMeleeAt=time;e.attackTimer=OT01.recovery;
 return onAxis(intent.yaw)>.91;
}
