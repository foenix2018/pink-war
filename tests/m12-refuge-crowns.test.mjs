import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {BUILDINGS,buildCollisions} from '../dist/m12-layout.js';
import {RESONANCE_DOME} from '../dist/m12-refuge-dome.js';
import {REFUGE_CAMP,ENTRY_CONTROL_SUPERSTRUCTURE} from '../dist/m12-refuge-shell-plan.js';
import {refugeFacilityCrownPlan,renderRefugeFacilityCrowns} from '../dist/m12-refuge-crowns.js';

test('six silhouette families fit all 14 original blocks without advancing over the playable path',()=>{
 const plans=refugeFacilityCrownPlan(),obstacles=buildCollisions();
 assert.equal(plans.length,14);
 assert.equal(new Set(plans.map(p=>p.style)).size,6);
 for(const p of plans){
  const [x,z,y,w,d,h]=BUILDINGS[p.i];
  if(p.i===0){
   const s=ENTRY_CONTROL_SUPERSTRUCTURE;
   assert.ok(obstacles.some(o=>o.kind==='volume technique supérieur'&&o.x===x&&o.z===z&&o.y===s.y));
   assert.ok(Math.abs(s.y+s.h-y-h)<.001,'crown still bears on the upper utility room');
  }else assert.ok(obstacles.some(o=>o.kind==='building'&&o.x===x&&o.z===z&&o.y===y&&o.hx===w/2&&o.hz===d/2&&o.height===h));
  assert.ok(p.base<y+h&&p.base>y+h-.05);
  for(const [u,k] of p.section)for(const e of [-p.reach,p.reach]){
   const [px,py,pz]=p.world(u,k,e);
   assert.ok(px>x-w/2&&px<x+w/2&&pz>z-d/2&&pz<z+d/2);
   assert.ok(py>y+h&&py<y+h+2.5);
  }
  assert.ok(Math.hypot(x-RESONANCE_DOME.x,z-RESONANCE_DOME.z)>15);
  for(const site of REFUGE_CAMP)assert.ok(Math.abs(site.x-x)>site.w/2+w/2||Math.abs(site.z-z)>site.d/2+d/2);
 }
});

test('indexed roof normals face outwards with four shared materials and bounded cost',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','concrete','white','dark'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=renderRefugeFacilityCrowns(T,root,mats);
 assert.equal(r.buildings,14);assert.equal(r.batches,4);assert.ok(r.triangles<560&&r.triangles>400);
 let upward=0,vertical=0;
 for(const {geometry:g} of root.children){
  const ns=g.attributes.normal.array;
  for(let i=0;i<ns.length;i+=3){
   const [x,y,z]=ns.slice(i,i+3);
   assert.ok(Math.hypot(x,y,z)>.99&&y>=-.0001);
   if(y>.2)upward++;else vertical++;
  }
  g.dispose();
 }
 assert.ok(upward>200&&vertical>500);
});
