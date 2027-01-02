// Local interlude actors. Surveillance uses existing fictional enemy simulation,
// player damage, meshes and events rather than a separate decorative model.
import {configureUnit} from './ligne9-mission.js';
import {moveProbe,PROBE} from './aerial-probes.js';
import {probeRotorMaxHp,probeFlightState} from './probe-damage.js';
import {segmentBox} from './world-collision.js';
export const PRISON_PROBES=Object.freeze([
 Object.freeze({name:'S-19 / toiture',x:0,z:115.7,y:10.15,phase:.35,sector:0}),
 Object.freeze({name:'S-19 / surveillance',x:1.8,z:100.4,y:10.45,phase:2.2,sector:2}),
]);
export function patrolPose(s,t){return {x:s.x+Math.sin(t*.42+s.phase)*2.25,z:s.z+Math.cos(t*.32+s.phase)*1.5,heading:Math.sin(t*.65+s.phase)*1.1+(s.sector===0?0:Math.PI)};}
export function alertPrisonProbe(game,e){if(!e||!game.enemies.includes(e)||e.hp<=0||!e.stepCustom)return false;delete e.stepCustom;e.awareness='search';e.lastKnownX=game.player.x;e.lastKnownZ=game.player.z;e.lastKnownHeight=game.player.elevation;e.alertedUntil=game.time+3;return true;}
export function spawnPrisonProbe(game,s){
 // Allocate through the existing campaign actor lifecycle, not its training mode.
 const oldPortals=game.activePortals,oldSpawn=game.toSpawn;
 game.wave=13;game.spawned=0;game.activePortals=[{id:800+game.nextId,x:s.x,z:s.z,yaw:0,openedAt:game.time}];game.toSpawn=1;game.spawnEnemy();
 const e=game.enemies.at(-1),p=patrolPose(s,game.time);configureUnit(e,{...s,form:'probe'},13);
 Object.assign(e,{x:p.x,z:p.z,elevation:s.y,homeHeight:s.y-PROBE.hover,lastKnownHeight:s.y-PROBE.hover,worldBounds:game.traversal?.bounds,worldCanWalk:game.traversal?.canWalk,prisonProbe:true,prisonSector:s.sector,rotorHp:Array(4).fill(probeRotorMaxHp(13,false)),rotorDestroyed:[false,false,false,false],yaw:-p.heading+Math.PI,awareness:'patrol'});
 e.stepCustom=(g,dt)=>{
  if(probeFlightState(e).lost>0||e.hp<e.maxHp||(e.lastHeardAt>=0&&['sprint','land','jump','shot'].includes(e.heardKind))){alertPrisonProbe(g,e);return;}
  const target=patrolPose(s,g.time),beforeX=e.x,beforeZ=e.z;
  moveProbe(g,e,target.x-e.x,0,target.z-e.z,segmentBox);
  e.yaw=-target.heading+Math.PI;e.motionX=(e.x-beforeX)/Math.max(dt,.001);e.motionZ=(e.z-beforeZ)/Math.max(dt,.001);
 };
 game.activePortals=oldPortals;game.toSpawn=oldSpawn;
 return e;
}
// Guards already use campaign navigation and physical doors. Keep a contact
// alive through the authored evacuation phase; never bypass navigation or walls.
export function prisonEvacuationUnits(units){return units.map((u,i)=>i===1?({...u,form:'scuttler'}):u);}
export function beginPrisonEvacuation(game){game.contactMemory=18;for(const e of game.enemies){if(e.prisonProbe||e.hp<=0)continue;e.awareness='search';e.lastKnownX=game.player.x;e.lastKnownZ=game.player.z;e.lastKnownHeight=game.player.elevation;e.alertedUntil=game.time+18;e.lastHeardAt=game.time;}}
export function retireContainedEnemies(game,stage,sealClosed){if(stage<9||!sealClosed||game.player.z>=-59)return;game.enemies=game.enemies.filter(e=>e.z<-46.7);game.bullets=game.bullets.filter(b=>b.z<-46.7);}
