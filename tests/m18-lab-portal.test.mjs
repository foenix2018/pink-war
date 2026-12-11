import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {labPortalPlan,attachLabPortal} from '../dist/m18-lab-portal.js';
const r=L.ROOMS.find(r=>r.id==='sector-5');
test('the portal follows the actual masonry and ceiling, using the existing light pool',()=>{
 const d=labPortalPlan(r,L.WALLS);
 assert.deepEqual([d.x,d.y,d.z,d.edges,d.opening,d.ceiling],[-53,12,-45,[-50,-40],10,20]);
 const root=new T.Group(),mats={blue:new T.MeshStandardMaterial()},lots=[];
 const a=attachLabPortal(T,root,r,L.WALLS,mats,{compact:true,light:(...p)=>lots.push(p)});
 assert.equal(a.stats.jambs,2);assert.ok(a.stats.triangles<9000);
 assert.equal(lots.length,2);
 assert.ok(lots.every(p=>p[2]<-50||p[2]>-40));
 const bounds=new T.Box3().setFromObject(root);
 assert.ok(bounds.max.y<=20.02);
 assert.ok(bounds.min.y>=12);
 a.dispose();assert.equal(root.children.length,0);
});
test('both sides of the actual laboratory threshold can be crossed without a step',()=>{
 for(const z of [-46.7,-43.3]){
  const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
  g.mode='campaign';g.nextWave=Infinity;
  Object.assign(g.player,{x:-58.8,z,elevation:12,grounded:true});
  for(const x of [-51.15,-58.8]){
   for(let f=0;f<450&&Math.abs(g.player.x-x)>.24;f++){
    const dx=x-g.player.x,yaw=Math.atan2(-dx,0);
    g.step(1/60,{x:0,z:-Math.min(1,Math.abs(dx)*4),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(g.player.x-x)<.25,String(g.player.x));
   assert.ok(Math.abs(g.player.elevation-12)<.03);
  }
 }
 assert.equal(L.HOLDS['s5-1'],22);
});
