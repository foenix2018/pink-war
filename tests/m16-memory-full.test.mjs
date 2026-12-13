import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {MEMORY_SEATS} from '../dist/m16-memory-seats.js';
import {MEMORY_BAYS,MEMORY_CONNECTOR,MEMORY_WINDOW_WALLS,MEMORY_VIEWS,fullMemoryColliders,suppressMemorySignature,suppressMemoryDensity} from '../dist/m16-memory-full-plan.js';

test('de la clinique aux deux souvenirs, puis vers la maintenance, le passage ne demande aucun saut',()=>{
 const solids=L.buildCollisions();
 for(const a of fullMemoryColliders())assert.deepEqual(solids.find(o=>o.id===a.id),a);
 for(const a of MEMORY_CONNECTOR.filter(p=>p.id.startsWith('cloison')))assert.ok(Math.abs(a.x+45)-a.w*.5>4.5);
 assert.ok(L.signaturePlan().frames.every(p=>!suppressMemorySignature(p.id)));
 assert.ok(L.densityPlan().islands.every(p=>!suppressMemoryDensity(p)));
 const g=new ArenaGame(solids,()=>.5,L.createTraversal());
 Object.assign(g,{state:'playing',mode:'campaign',nextWave:Infinity,spawnTimer:Infinity});
 Object.assign(g.player,{x:-45,z:70,elevation:12,grounded:true});
 const w=[[-45,70],[-45,56],[-45,37],[-45,18],[-45,0],[-51,0],[-39,0],[-45,0],[-19,0],[1,0]];
 for(const [x,z] of [...w,...w.slice().reverse()]){
  for(let n=0;n<1600;n++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.24)break;
   const yaw=Math.atan2(-dx,-dz);g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  assert.ok(Math.hypot(g.player.x-x,g.player.z-z)<.27,JSON.stringify([x,z,g.player.x,g.player.z]));
  assert.ok(Math.abs(g.player.elevation-12)<.10);
 }
});
test('les fauteuils sont séparés, les coques Blender sont valides et les souvenirs gardent leurs points',()=>{
 assert.deepEqual(MEMORY_BAYS.map(r=>r.id),['gab','car']);
 const solids=L.buildCollisions(), northPanels=L.WALLS.filter(p=>MEMORY_WINDOW_WALLS.includes(p.id));
 assert.equal(northPanels.length,2);
 for(const p of northPanels)assert.ok(solids.some(o=>o.kind==='wall'&&o.x===p.x&&o.z===p.z&&o.height===p.h));
 assert.deepEqual(L.objectiveStations().filter(p=>['memory','gab','car','truth'].includes(p.id)).map(p=>[p.id,p.face.x,p.face.z]),[['memory',-45,0],['gab',-51,0],['car',-39,0],['truth',-45,0]]);
 assert.equal(MEMORY_VIEWS.length,4);
 for(const o of Object.values(MEMORY_SEATS)){
  assert.ok(o.i.length>100&&o.i.length%3===0);assert.ok(o.i.every(i=>i<o.p.length/3));
  assert.ok(o.p.every(Number.isFinite));
 }
});
