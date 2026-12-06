import {automaticStage} from '../dist/campaign-zone-progression.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m15-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {m15WorldCollisions} from '../dist/m15-environment.js';
import {footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';
import {M15_ROOM_FLOORS,m15GroundSound,m15TrailSamples} from '../dist/m15-floor-spec.js';
const t=L.createTraversal(),opened=m15WorldCollisions({open:[L.ACCESS_DOOR.id]});
function place(game,x,z){Object.assign(game.player,{x,z,elevation:L.groundSample(x,z),grounded:true,verticalSpeed:0});}
function walker(obs){const g=new ArenaGame(obs,()=>.5,t);g.nextWave=-1;g.configureWeaponAccess({mode:'campaign',level:15});return g;}
function reach(game,x,z){for(let i=0;i<4600;i++){
 const dx=x-game.player.x,dz=z-game.player.z,dist=Math.hypot(dx,dz);
 if(dist<.27&&Math.abs(game.player.elevation-L.groundSample(x,z))<.32)return true;
 const yaw=Math.atan2(-dx,-dz);game.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
}return false;}
test('M15 all 77 route points and the four outdoor paths pass actual capsule movement',()=>{
 const g=walker(m15WorldCollisions());place(g,L.START.x,L.START.z);
 let visited=0;
 for(const [i,p] of L.INTERACTIONS.entries()){
  for(const {x,z} of [...L.GUIDES[i].slice(1),p]){assert.ok(reach(g,x,z),p.id+' : '+x+', '+z);visited++;}
  if(p.id==='gate')g.replaceObstacles(opened);
 }
 assert.equal(visited,77);
 for(const p of L.EXPLORATION){const g=walker(opened),[x,z]=p.points[0];place(g,x,z);for(const [x,z] of p.points.slice(1))assert.ok(reach(g,x,z),p.id+' : '+x+', '+z);}
});
test('M15 consoles stand on physical floor and remain usable from the correct side',()=>{
 assert.equal(L.OBJECTIVE_STATIONS.length,23);assert.equal(L.FIELD_STATIONS.length,L.OBJECTIVE_STATIONS.filter(s=>!s.station&&!automaticStage(15,s.id)).length);
 for(const s of L.OBJECTIVE_STATIONS){
  if(automaticStage(15,s.id))continue;
  const p=L.INTERACTIONS.find(i=>i.id===s.id),px=s.x+Math.sin(s.yaw)*1.35,pz=s.z+Math.cos(s.yaw)*1.35;
  assert.ok(Math.abs(L.groundSample(px,pz)-p.y)<.22,s.id);
  assert.ok(Math.hypot(px-p.x,pz-p.z)<p.radius,s.id);
  assert.ok(!opened.some(c=>!c.walkableSurface&&bodyOverlapsHeight({elevation:s.y,bodyHeight:1.75},c)&&footprintContains(c,px,pz,.55)),s.id);
 }
});
test('M15 continuous trail sampler shares one corner and sound follows the ground material',()=>{
 const p=m15TrailSamples([[0,0],[3,0],[3,4]],(x,z)=>z*.25,1);
 assert.equal(p.filter(v=>v.x===3&&v.z===0).length,1);assert.ok(Math.abs(p.at(-1).along-(3+Math.sqrt(17)))<1e-10);
 assert.ok(p.every(v=>Number.isFinite(v.nx)&&Number.isFinite(v.nz)));
 assert.deepEqual(new Set(L.ROOMS.map(r=>M15_ROOM_FLOORS[r.id].material)).size,4);
 assert.equal(m15GroundSound(-110,112,L.ROOMS),'tarmac');assert.equal(m15GroundSound(-154,66,L.ROOMS),'gravel');assert.equal(m15GroundSound(125,-100,L.ROOMS),'metal');
});

test('the four new outdoor stops keep the original logs and safe access points',async()=>{
 const {TRAIL_STOPS,stopPoint}=await import('../dist/m15-trail-shelters.js');
 assert.equal(TRAIL_STOPS.length,4);
 assert.equal(opened.filter(o=>o.kind==='abri sentier').length,18);
 assert.ok(opened.some(o=>o.civilBuilding==='supply'&&o.kind==='roof'));
 for(const log of L.EXPLORATION_LOGS){
  const bay=TRAIL_STOPS.find(b=>b.id===log.log),[frontX,frontZ]=stopPoint(bay,0,bay.depth/2+.11);
  if(bay.id==='supply'){
   assert.ok(Math.hypot(frontX-log.x,frontZ-log.z)<=log.radius+.05);
   const p=L.terminalPosition(log);
   assert.ok(!opened.some(o=>o.civilBuilding==='supply'&&footprintContains(o,p.x,p.z,.30)));
   continue;
  }
  const close=opened.filter(o=>o.kind==='abri sentier'&&o.id.startsWith(log.log));
  assert.equal(close.length,6);
  assert.ok(close.every(o=>Math.abs(o.y-L.groundSample(o.x,o.z))<.1));
  assert.ok(!close.some(o=>footprintContains(o,log.x,log.z,.38)));
  assert.ok(!close.some(o=>footprintContains(o,frontX,frontZ,.38)));
  assert.ok(Math.hypot(frontX-log.x,frontZ-log.z)<=log.radius+.05);
 }
});
