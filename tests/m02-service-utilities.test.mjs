import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {DOORS,ROOMS} from '../dist/m02-extension-layout.js';
import {addServiceCableTray,addServicePipes} from '../dist/m02-service-utilities.js';

const M=Object.fromEntries(['steel','wire','pipe'].map(k=>[k,new T.MeshStandardMaterial()]));
const indicators=[new T.MeshBasicMaterial(),new T.MeshBasicMaterial(),new T.MeshBasicMaterial()];
const corridor=ROOMS.find(r=>r.id==='couloir');
const openings=DOORS.filter(o=>['dispensaire','radio'].includes(o.id));
const geometry=(put,low)=>{
 const a=new Assembly(),g=new T.Group();put(T,a,M,{low,indicators});
 const parts=a.items.map(({geometry})=>new T.Box3().setFromBufferAttribute(geometry.attributes.position));a.build(g);
 const points=[],triangles=g.children.reduce((sum,m)=>{
  const p=m.geometry.attributes.position;
  for(let i=0;i<p.count;i++)points.push(new T.Vector3().fromBufferAttribute(p,i));
  return sum+(m.geometry.index?.count??p.count)/3;
 },0);
 return {points,parts,triangles,materials:g.children.length};
};
test('service wiring stays below the roof and clears both 2.4m door openings',()=>{
 assert.equal(openings.length,2);
 for(const low of [true,false]){
  const {points,parts,triangles,materials}=geometry(addServiceCableTray,low);
  for(const d of openings){
   const clear=new T.Box3(new T.Vector3(d.centre-d.width/2,0,89.94),new T.Vector3(d.centre+d.width/2,d.height,90.37));
   assert.ok(parts.every(box=>!box.intersectsBox(clear)),d.id);
  }
  for(const p of points){
   assert.ok(p.x>corridor.x1&&p.x<corridor.x2&&p.y>1.82&&p.y<corridor.ceiling&&p.z>=90&&p.z<90.37,p.toArray());
   if(p.y<2.402)for(const d of openings)assert.ok(Math.abs(p.x-d.centre)>d.width/2+.02,JSON.stringify({d,p}));
  }
  assert.ok(triangles>=850 && triangles<=1550,triangles);
  assert.ok(materials<=6);
 }
});
test('opposite wall plumbing leaves the corridor clear and scales tessellation',()=>{
 const results=[true,false].map(low=>geometry(addServicePipes,low));
 for(const {points,triangles,materials} of results){
  for(const p of points)assert.ok(p.x>12&&p.x<40&&p.y>2.05&&p.y<2.51&&p.z>=93.70&&p.z<=94.065,p.toArray());
  assert.ok(triangles>=1100 && triangles<=2700,triangles);
  assert.ok(materials<=3);
 }
 assert.ok(results[0].triangles<results[1].triangles);
});
