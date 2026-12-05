import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {EQUIPMENT,TERRACES,buildCollisions,createTraversal} from '../dist/m14-layout.js';
import {planM14YardShelters,attachM14YardShelters} from '../dist/m14-yard-shelters.js';
const plans=planM14YardShelters(EQUIPMENT);
test('each of four canopy supports stays in the already occupied equipment footprint',()=>{
 assert.equal(plans.length,4);assert.deepEqual(plans.map(p=>p.power),[false,false,true,true]);
 for(const p of plans){
  const area=TERRACES.find(a=>p.p.id.startsWith(a.id));
  assert.ok(p.section[0][0]>area.x1&&p.section.at(-1)[0]<area.x2&&p.z1>area.z1&&p.z2<area.z2);
  assert.ok(p.base-(p.power?.18:0)-.145>p.p.y+p.p.h+.2);
  for(const [x,y,z] of p.feet){
   assert.ok(Math.abs(x-p.p.x)+.11<p.p.w/2&&Math.abs(z-p.p.z)+.11<p.p.d/2);
   assert.equal(createTraversal().height(x,z),y);
  }
  assert.equal(p.section.length,p.power?7:6);
 }
});
test('folded covers and bracing are batched without editing the station colliders',()=>{
 const root=new T.Group(),M=Object.fromEntries(['steel','dark','paint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),beam=[],box=[];
 const p=attachM14YardShelters(T,EQUIPMENT,{mats:M,mesh(g,m){const obj=new T.Mesh(g,m);root.add(obj);return obj;},beam(...a){beam.push(a);},box(...a){box.push(a);}});
 assert.equal(p.stats.canopies,4);assert.equal(p.stats.batches,3);
 assert.equal(beam.length,32);assert.equal(box.length,16);
 assert.ok(p.stats.triangles<=220);
 for(const [a,b] of beam)assert.ok(a.every(Number.isFinite)&&b.every(Number.isFinite)&&b[1]>a[1]);
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
