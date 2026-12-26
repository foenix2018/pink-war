// Cannon frame shared by native-bone posing and the authoritative projectile origin.
export const REMPART=Object.freeze({sensorY:1.77,sensorZ:-.37,headTop:1.88,coverTop:2.13,crouchDrop:.52,
 proportions:Object.freeze({LeftArm:2.6,RightArm:2.6,LeftShoulder:1.45,RightShoulder:1.45,LeftUpLeg:2.15,RightUpLeg:2.15,Neck:.8}),
 cannonPivot:Object.freeze([-.52,1.20,.025]),cannonMuzzle:Object.freeze([-.52,1.12,.82]),minPitch:-1.05,maxPitch:1.1,barrelCount:8,barrelRadius:.094});
// The visual driver publishes the torso's weapon offset in game-local coordinates.
// Keeping it outside the enemy record avoids serialising rendering state in saves.
const weaponMotion=new WeakMap();
export function setRempartWeaponMotion(enemy,offset){weaponMotion.set(enemy,offset);}
export function getRempartWeaponMotion(enemy){return weaponMotion.get(enemy);}
export function clearRempartWeaponMotion(enemy,offset){if(weaponMotion.get(enemy)===offset)weaponMotion.delete(enemy);}
export function rempartMuzzleLocal(pitch=0,yaw=0,crouch=0,motion=null,shot=null){
 const p=Math.max(REMPART.minPitch,Math.min(REMPART.maxPitch,pitch||0)),r=.795*Math.cos(p)+.08*Math.sin(p);
 const a=shot?.angle, bx=Number.isFinite(a)?REMPART.barrelRadius*Math.cos(a):0,by=Number.isFinite(a)?REMPART.barrelRadius*Math.sin(a):0;
 const c=Math.cos(yaw||0),s=Math.sin(yaw||0),cp=Math.cos(p),sp=Math.sin(p);
 return {x:.52-bx*c+by*sp*s-Math.sin(yaw||0)*r+(motion?.x||0),y:1.20+by*cp-.08*Math.cos(p)+.795*Math.sin(p)-REMPART.crouchDrop*(crouch||0)+(motion?.y||0),z:-.025+bx*s+by*sp*c-Math.cos(yaw||0)*r+(motion?.z||0)};
}

// Simulation-owned rotor clock. The exact same phase selects the firing tube and
// drives its mechanical bone; rendering never advances the authoritative clock.
const TAU=Math.PI*2,STEP=TAU/REMPART.barrelCount;
const wrap=a=>(a%TAU+TAU)%TAU;
export function updateRempartRotor(enemy,time,active=false){
 const r=enemy.rempartRotor??(enemy.rempartRotor={time,phase:0,speed:0});
 const dt=Math.max(0,time-r.time),target=active?26:0,k=active?18:7,decay=Math.exp(-k*dt);
 r.phase=wrap(r.phase+target*dt+(r.speed-target)*(1-decay)/k);
 r.speed=target+(r.speed-target)*decay;if(!active&&r.speed<.015)r.speed=0;
 r.time=time;return r;
}
export function rempartShotTube(enemy){
 const phase=enemy.rempartRotor?.phase||0,index=((Math.round((Math.PI/2-phase)/STEP)%REMPART.barrelCount)+REMPART.barrelCount)%REMPART.barrelCount;
 return {index,angle:wrap(phase+index*STEP),phase};
}
export function recordRempartShot(enemy,time,shot,origin){
 enemy.rempartShot={...shot,time,origin:{...origin}};
 return enemy.rempartShot;
}
