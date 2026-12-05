import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS,buildCollisions} from '../dist/m20-layout.js';
import {planM20WatchFacades,attachM20WatchFacades} from '../dist/m20-watch-facades.js';
test('six wall faces belong only to approach buildings, leaving the two narrative rooms alone',()=>{
 const plans=planM20WatchFacades(WALLS,ROOMS);
 assert.equal(plans.length,6);
 assert.deepEqual([...new Set(plans.map(p=>p.room.id))],['sector-1','sector-2','sector-5']);
 for(const p of plans){
  const a=p.at(.018,5,.3),b=p.at(.982,5,.3);
  assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])<p.length);
  assert.equal(a[1],p.w.y+5);
  const c=p.at(.5,3,.0);
  assert.ok(Math.hypot(c[0]-p.room.x,c[2]-p.room.z)>p.room.w/2);
 }
});
test('the approach walls preserve the collision graph and share lightweight meshes',()=>{
 const root=new T.Group();
 const M=Object.fromEntries(['bunker','aegis','steel','dark','bluePanel'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM20WatchFacades(T,root,WALLS,ROOMS,M);
 assert.deepEqual(p.stats,{walls:6,triangles:360,batches:5});
 assert.equal(p.outerSide.size,6);
 for(const o of root.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
