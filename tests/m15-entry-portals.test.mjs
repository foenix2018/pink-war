import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS} from '../dist/m15-layout.js';
import {m15WorldCollisions} from '../dist/m15-environment.js';
import {planM15EntryPortals,attachM15EntryPortals} from '../dist/m15-entry-portals.js';

test('portals differ and their supports land on solid edges of both southern doors',()=>{
 const plans=planM15EntryPortals(ROOMS);
 assert.deepEqual(plans.map(p=>p.room.id),['lab','archives']);
 assert.notDeepEqual(plans[0].outer,plans[1].outer);
 for(const p of plans){
  assert.ok(p.inner.filter(([x])=>Math.abs(x)<5).every(([,y])=>y>6.2));
  assert.ok(p.z+.5<p.room.z2);
  const solid=WALLS.filter(w=>w.id.startsWith(p.room.id+'-n1'));
  assert.equal(solid.length,2);
  for(const [x] of [p.outer[0],p.outer.at(-1),p.inner[0],p.inner.at(-1)])assert.ok(solid.some(w=>Math.abs(w.x-p.room.x-x)<w.w/2));
 }
});

test('portal front normals face arrivals, geometry is batched, and colliders do not change',()=>{
 const root=new T.Group();
 const M=Object.fromEntries(['paint','dark','steel','concrete','blue','pink'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(m15WorldCollisions()),p=attachM15EntryPortals(T,root,ROOMS,M);
 assert.deepEqual(p.stats,{portals:2,triangles:132,batches:6});
 const front=root.children.find(o=>o.material===M.paint).geometry.getAttribute('normal');
 for(let i=0;i<front.count;i++)assert.ok(front.getZ(i)>.85);
 assert.equal(JSON.stringify(m15WorldCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
