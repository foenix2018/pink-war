import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {bunkerApproachPlan,renderBunkerApproach} from '../dist/m18-bunker-approach.js';

test('bunker markers reflect the real missions and the vents stay outside the opening',()=>{
 const p=bunkerApproachPlan(L.WALLS);
 assert.deepEqual([p.x,p.z,p.width],[-112,50,10]);
 assert.ok(p.ducts.every(v=>Math.abs(v-p.z)>p.width/2+1.85));
 const root=new T.Group(),mats=Object.fromEntries(['warm','grate','apronFloor'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=renderBunkerApproach(T,root,L.WALLS,mats,L.groundSample,{compact:true,light(){}});
 assert.equal(r.stats().vents,2);assert.equal(r.stats().signal,'isolated');
 r.update(true,false);assert.equal(r.stats().signal,'online');
 r.update(true,true);assert.equal(r.stats().signal,'released');
 r.update(false,false);assert.equal(r.stats().signal,'isolated');
 assert.ok(r.stats().triangles<16000);
 const s=L.objectiveStations().find(o=>o.id==='s3-0'),gate=L.objectiveStations().find(o=>o.id==='s3-1');
 assert.equal(s.mount,'wall');assert.equal(gate.z,58.55);assert.equal(L.HOLDS[gate.id],22);
 r.dispose();assert.equal(root.children.length,0);
});
test('both sides of the bunker route traverse the original threshold on the same elevation',()=>{
 for(const r of [-1.6,1.6]){
  const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
  game.mode='campaign';game.nextWave=Infinity;
  Object.assign(game.player,{x:-103,z:50+r,elevation:12,grounded:true});
  for(const x of [-113.65,-103]){
   for(let f=0;f<510&&Math.abs(x-game.player.x)>.27;f++){
    const dx=x-game.player.x,yaw=Math.atan2(-dx,0);
    game.step(1/60,{x:0,z:-Math.min(1,Math.abs(dx)*3),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(game.player.x-x)<.31);
   assert.ok(Math.abs(game.player.elevation-12)<.02);
  }
 }
});
