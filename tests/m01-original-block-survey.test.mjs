import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {LEVEL1_MAP} from '../dist/level1-layout.js';
import {m01UpperBlockProfiles,addM01UpperBlockProfiles} from '../dist/m01-original-block-survey.js';

test('both upper façades use solid authored pieces only and do not cross glazing or the repaired lower level',()=>{
 const rows=m01UpperBlockProfiles(),l=LEVEL1_MAP;
 assert.equal(rows.length,28);assert.equal(rows.filter(p=>p.west).length,18);
 for(const p of rows){
  const q=p.p;
  assert.ok(l.buildingParts.includes(q));assert.equal(!!q.window,false);
  assert.ok(p.y1>9.9&&p.y1>q.y-q.h/2&&p.y2<q.y+q.h/2);
  assert.ok(p.z1>q.z-q.d/2&&p.z2<q.z+q.d/2);
  assert.ok(q.x===-13&&p.side===1||q.x===15&&p.side===-1);
  assert.ok(l.buildingParts.filter(w=>w.window&&Math.abs(w.x-q.x)<.4).every(w=>
   w.z+w.d/2<=p.z1||w.z-w.d/2>=p.z2||w.y+w.h/2<=p.y1||w.y-w.h/2>=p.y2));
 }
});

test('projected faces have valid normals and are grouped by four available materials',()=>{
 const mats=Object.fromEntries(['brick','mineral','cap','underside'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=addM01UpperBlockProfiles(T,m01UpperBlockProfiles(),mats,(g)=>{
  const n=g.attributes.normal.array;
  for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99);
  g.dispose();
 });
 assert.equal(r.members,28);assert.equal(r.materials,4);assert.ok(r.triangles<800);
});
