import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DEPOT,FACTORY,extraObstacles} from '../dist/m03-layout.js';
import {m03PorticoPlan} from '../dist/m03-building-porticos.js';
import {m03FreightUpperPlans,m03FreightUpperFaces,attachM03FreightUpperFaces} from '../dist/m03-freight-upper-faces.js';

const plans=m03FreightUpperPlans(), roofs=m03PorticoPlan();
for(const [i,p] of plans.entries()){
 const r=roofs[i],b=i===0?DEPOT:FACTORY,faces=m03FreightUpperFaces(p),points=faces.flatMap(o=>o.points);
 test(p.id+' : the skirt is clear of the existing portico and roof',()=>{
  const existingHigh=Math.max(...r.roof.map(q=>q[1]))+(i===0?0:.64);
  assert.ok(Math.min(...points.map(q=>q[1]))>=existingHigh+.1);
  assert.ok(Math.max(...points.map(q=>q[1]))<b.height-.5);
 });
 test(p.id+' : the panel ends dock into the existing wall',()=>{
  const j=i===0?0:2,side=i===0?b.x1:b.z2,n=i===0?-1:1;
  const offset=q=>(q[j]-side)*n;
  assert.ok(offset(points[0])<0);assert.ok(Math.max(...points.map(offset))>.6);
  assert.ok(Math.min(...points.map(offset))>=-.10);
 });
 test(p.id+' : the silhouette differs by function and does not become a box',()=>{
  assert.equal(new Set(p.section.slice(1).map(a=>a[0])).size,p.section.length-1);
  assert.ok(faces.length>=25);
 });
 test(p.id+' : stays within its own façade wing',()=>{
  const j=i===0?2:0,min=i===0?b.z1:b.x1,max=i===0?b.z2:b.x2;
  assert.ok(points.every(q=>q[j]>min+1&&q[j]<max-1));
 });
}
test('static opaque batches have outward normals and no collision volumes',()=>{
 const M=Object.fromEntries(['clad','inner','steel'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group(),before=JSON.stringify(extraObstacles());
 const stats=attachM03FreightUpperFaces(T,root,{M});
 assert.equal(stats.facades,2);assert.equal(stats.batches,3);
 assert.ok(stats.triangles<=148);
 for(const mesh of root.children[0].children){
  const n=mesh.geometry.attributes.normal.array,pos=mesh.geometry.attributes.position.array;
  for(let k=0;k<n.length;k+=3){
   assert.ok(Math.abs(Math.hypot(n[k],n[k+1],n[k+2])-1)<1e-4);
   assert.ok(pos[k]>0?n[k]<0:n[k+2]>0);
  }
 }
 assert.equal(JSON.stringify(extraObstacles()),before);
});
