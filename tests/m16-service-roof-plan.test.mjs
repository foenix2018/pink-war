import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {chapterSpaces,TERRACES,buildCollisions} from '../dist/m16-layout.js';
import {m16ServiceRoofPlan,renderM16ServiceRoofs} from '../dist/m16-service-roof-plan.js';

test('the three service crowns sit on real ceiling slabs and keep both walkable clearances',()=>{
 const spaces=chapterSpaces(),plans=m16ServiceRoofPlan(spaces),collisions=buildCollisions();
 assert.equal(plans.length,3);
 assert.equal(new Set(plans.map(p=>JSON.stringify(p.section))).size,3);
 for(const p of plans){
  const area=TERRACES.find(a=>a.id===p.site.room),o=collisions.find(c=>c.id===p.slab.id);
  assert.ok(o&&p.base>o.y&&p.base<o.y+o.height);
  for(const [u,h] of p.section)for(const d of [-p.depth,p.depth]){
   const [x,y,z]=p.world(u,h,d);
   assert.ok(x>area.x1&&x<area.x2&&z>area.z1&&z<area.z2);
   assert.ok(Math.abs(x-p.site.x)<p.slab.w*.5&&Math.abs(z-p.site.z)<p.slab.d*.5);
   assert.ok(y>p.site.y+3.6);
  }
  assert.ok(p.base>p.site.y+2.7+.75);
 }
});

test('three compact extruded profiles produce valid normals with original materials and clean disposal',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','ceramic','rust','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=renderM16ServiceRoofs(T,root,mats,chapterSpaces());
 assert.equal(r.stats.buildings,3);assert.ok(r.stats.triangles<120&&r.stats.triangles>75);
 for(const o of root.children){
  const g=o.geometry,n=g.attributes.normal.array;
  assert.equal(o.material.length,2);
  assert.ok([...g.attributes.position.array,...n].every(Number.isFinite));
  for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99);
 }
 r.dispose();assert.equal(root.children.length,0);
});
