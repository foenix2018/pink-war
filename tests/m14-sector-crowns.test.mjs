import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS,buildCollisions} from '../dist/m14-layout.js';
import {m14SectorCrownPlan,renderM14SectorCrowns} from '../dist/m14-sector-crowns.js';

test('five sector roofs seat on their own static slabs, over room walls and out of the core and lift',()=>{
 const plans=m14SectorCrownPlan(),colliders=buildCollisions();
 assert.equal(plans.length,5);
 assert.equal(new Set(plans.map(p=>JSON.stringify(p.section))).size,ROOMS.length);
 for(const p of plans){
  const r=p.room,slab=colliders.find(b=>b.kind==='toiture'&&b.x===r.x&&b.z===r.z);
  assert.ok(slab&&p.base>slab.y&&p.base<slab.y+slab.height);
  assert.ok(WALLS.filter(w=>w.id.startsWith(r.id+'-')).every(w=>p.base>w.y+w.h));
  assert.ok(p.section.every(([u,h])=>[-p.depth,p.depth].every(v=>{
   const [x,y,z]=p.toWorld(u,h,v);
   return Math.abs(x-r.x)<r.w/2&&Math.abs(z-r.z)<r.d/2&&y>r.height+r.h+.36;
  })));
  assert.ok(Math.max(...p.section.map(x=>x[1]))<r.height+r.h+3.46);
 }
});

test('static roofs can be batched in five materials with no negative or invalid normals and clean disposal',()=>{
 const scene=new T.Scene(),mats=Object.fromEntries(['steel','dark','ceramic','concrete','paint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=renderM14SectorCrowns(T,scene,mats);
 assert.equal(r.stats.buildings,5);assert.equal(r.stats.batches,5);
 assert.ok(r.stats.triangles<=240&&r.stats.triangles>=200);
 for(const {geometry:g} of scene.children){
  const p=g.attributes.position.array,n=g.attributes.normal.array;
  assert.ok([...p,...n].every(Number.isFinite));
  for(let i=0;i<n.length;i+=3)assert.ok(n[i+1]>=-.001&&Math.hypot(n[i],n[i+1],n[i+2])>.99);
 }
 r.dispose();assert.equal(scene.children.length,0);
});
