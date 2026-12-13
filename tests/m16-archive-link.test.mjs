import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveLinkColliders, LINK_WAY,archiveLinkSupersedes,ARCHIVE_LINK_VIEWS} from '../dist/m16-archive-link-plan.js';
import {buildCollisions,createTraversal,objectiveStations,signaturePlan} from '../dist/m16-layout.js';
import {ARCH_MODELS} from '../dist/m16-archive-models.js';
import {ArenaGame} from '../dist/game-logic.js';

test('le couloir et ses portes restent parcourables dans les deux sens sans sauter',()=>{
 const solids=buildCollisions({gateOpen:true});
 for(const c of archiveLinkColliders())assert.deepEqual(solids.find(o=>o.id===c.id),c);
 assert.ok(signaturePlan().frames.every(f=>!archiveLinkSupersedes(f.id)));
 const t=createTraversal(),g=new ArenaGame(solids,()=>.5,t);g.state='playing';g.mode='campaign';g.nextWave=g.spawnTimer=Infinity;
 const points=[...LINK_WAY,[-105,12,65],...LINK_WAY.slice().reverse()];
 Object.assign(g.player,{x:-150,z:81.95,elevation:12,grounded:true});
 for(const [x,y,z] of points){
  for(let frames=0;frames<1200;frames++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.26)break;
   const yaw=Math.atan2(-dx,-dz);g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  assert.ok(Math.hypot(g.player.x-x,g.player.z-z)<.29, JSON.stringify([x,z,g.player.x,g.player.z]));
  assert.ok(Math.abs(g.player.elevation-y)<.10);
 }
});
test('les postes de lecture et les objectifs n’ont pas été déplacés',()=>{
 const stations=objectiveStations();
 assert.deepEqual(stations.find(p=>p.id==='gate').face,{x:-150.33,z:84});
 assert.deepEqual(stations.find(p=>p.id==='archives').face,{x:-105,z:70});
 assert.deepEqual(stations.find(p=>p.id==='memory-log').face,{x:-105,z:59.67});
 for(const o of Object.values(ARCH_MODELS)){
  assert.ok(o.index.length>200);assert.ok(o.index.every(i=>i<o.position.length/3));
 }
 assert.equal(ARCHIVE_LINK_VIEWS.length,3);
});
