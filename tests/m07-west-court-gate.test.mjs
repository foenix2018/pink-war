import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {WEST_COURT_GATE as G,westGateBodies,westCourtPaverPlan,westCourtPaved,buildM07WestCourtGate} from '../dist/m07-west-court-gate.js';
import {terrainHeight} from '../dist/foret.js';
import {createTraversal,buildCollisions} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';

test('gate goes on the original wall ends with the original eight metre opening clear',()=>{
 const b=westGateBodies(terrainHeight);assert.deepEqual([G.z1,G.z2],[-1,7]);
 assert.equal(b.length,4);assert.ok(b.every(a=>a.z+a.hz<=G.z1||a.z-a.hz>=G.z2));
 const obs=buildCollisions(),walk=createTraversal();
 for(const z of [.33,3,5.63]){
  const w=[24.8,33.64];
  for(const [a,b] of [w,[...w].reverse()]){
   const p={x:a,z,elevation:walk.height(a,z),grounded:true};
   for(let j=1;j<=60;j++){
    const x=a+(b-a)*j/60;
    p.elevation=walk.height(p.x,z);moveInArena(p,x-p.x,0,.55,obs);
    assert.ok(Math.abs(x-p.x)<.09,`gate clearance: ${x},${z}`);
   }
  }
 }
});
test('approach paving links to the court without shared surface and stays light',()=>{
 assert.equal(G.approach.x2,30.76);
 assert.ok(westCourtPaved(30.70,-2.14));assert.equal(westCourtPaved(31.48,-2.14),false);
 const stones=westCourtPaverPlan();assert.equal(stones.length,6);
 for(const [i,t] of stones.entries())assert.ok(stones.slice(i+1).every(u=>Math.min(t.x2,u.x2)<=Math.max(t.x1,u.x1)||Math.min(t.z2,u.z2)<=Math.max(t.z1,u.z1)));
 const terrain={geometry:new T.PlaneGeometry(16,26,10,14).rotateX(-Math.PI/2).translate(29,0,3)};
 const p=terrain.geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,terrainHeight(p.getX(i),p.getZ(i)));
 const parts=[],fact=buildM07WestCourtGate(T,{terrain,parts,materials:{courtFloor:new T.MeshStandardMaterial()},low:true});
 assert.equal(fact.leaves,2);
 assert.ok(fact.batches<=8&&fact.triangles<2570);
 assert.ok(parts.every(m=>m.geometry.attributes.position.array.every(Number.isFinite)));
});
