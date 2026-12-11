import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {archiveApproachPlan,renderArchiveApproach} from '../dist/m18-archives-approach.js';

test('archives windows sit inside the original walls, outside the unchanged entrance',()=>{
 const p=archiveApproachPlan(L.WALLS);
 assert.deepEqual([p.x,p.z,p.width],[-50,68,10]);
 assert.equal(p.bays.length,6);
 for(const b of p.bays){
  const wall=p.frontage.find(w=>Math.abs(w.x-b.x)+b.w/2<w.w/2);
  assert.ok(wall);
  assert.ok(b.z<wall.z+wall.d/2-.20);
  assert.ok(Math.abs(b.x-p.x)-b.w/2>p.width/2);
 }
 const root=new T.Group();
 const mats=Object.fromEntries(['copper','apronFloor','warm','grate'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=renderArchiveApproach(T,root,L.WALLS,mats,L.groundSample,{compact:true,light(){}});
 assert.equal(r.stats.windows,6);assert.equal(r.stats.shoulderBays,20);
 assert.ok(r.stats.triangles<18000);
 r.dispose();assert.equal(root.children.length,0);
});
test('archives approach keeps both sides of the actual route clear from the street into the building',()=>{
 const cols=L.buildCollisions();
 for(const off of [-1.6,1.6]){
  const g=new ArenaGame(cols,()=>.5,L.createTraversal());
  g.mode='campaign';g.nextWave=Infinity;
  Object.assign(g.player,{x:-50+off,z:93,elevation:12,grounded:true});
  for(const z of [65.5,93]){
   for(let f=0;f<800&&Math.abs(z-g.player.z)>.27;f++){
    const dz=z-g.player.z,yaw=Math.atan2(0,-dz);
    g.step(1/60,{x:0,z:-Math.min(1,Math.abs(dz)*3),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(g.player.z-z)<.31);
   assert.ok(Math.abs(g.player.elevation-12)<.03);
  }
 }
});
