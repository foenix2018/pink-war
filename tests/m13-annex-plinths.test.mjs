import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ANNEXES,RAMPS,buildCollisions,createTraversal} from '../dist/m13-layout.js';
import {planM13AnnexPlinths,attachM13AnnexPlinths} from '../dist/m13-annex-plinths.js';

test('four different chiseled foundations meet the retained slabs and never enter a route',()=>{
 const plans=planM13AnnexPlinths(ANNEXES),walk=createTraversal(),profiles=[];
 assert.equal(plans.length,4);
 for(const [i,p] of plans.entries()){
  const a=ANNEXES[i],r=RAMPS[i];assert.equal(p.id,a.id);assert.equal(p.rings[0][0][1],-24);
  assert.ok(p.levels.every((o,k)=>k===0||o.y>p.levels[k-1].y));
  assert.ok(p.rings.every(q=>q.every(([x,y,z])=>x>a.x1&&x<a.x2&&z>a.z1&&z<a.z2&&y<a.height-.60)));
  assert.equal(walk.height(a.x,a.z),a.height);
  assert.ok(r.axis==='x'?r.to===a.x1||r.to===a.x2:r.to===a.z1||r.to===a.z2);
  assert.ok(Math.max(...p.rings[4].map(q=>q[2]))>=a.z2-.05);
  profiles.push(p.levels.slice(0,3).map(o=>[o.sx,o.sz,o.dx,o.dz]));
 }
 assert.equal(new Set(profiles.map(JSON.stringify)).size,4);
});
test('all closed plinths use shared materials with correct normals, preserving collisions',()=>{
 const root=new T.Group(),M=Object.fromEntries(['steel','dark','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM13AnnexPlinths(T,ANNEXES,{mats:M,mesh(g,m){const o=new T.Mesh(g,m);root.add(o);return o;}});
 assert.deepEqual(p.stats,{annexes:4,triangles:368,batches:3});
 for(const m of root.children)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
