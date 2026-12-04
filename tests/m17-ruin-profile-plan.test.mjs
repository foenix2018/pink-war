import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DECKS,groundSample} from '../dist/m17-layout.js';
import {createM17RuinRoofBatch,m17RuinRoofProfile} from '../dist/m17-ruin-profile-plan.js';

const district=[...Array.from({length:28},(_,i)=>[-230+i*17,i%2?-205:205,i%3]),
 ...Array.from({length:12},(_,i)=>[i%2?-207:207,-158+i*29,i%3])];

test('the 40 outline profiles fit their actual building spine and never enter a playable deck',()=>{
 const shapes=new Set();
 for(const [x,z,kind] of district){
  for(const [w,d,h] of [[9,9,18],[17,16,51]]){
   const f=m17RuinRoofProfile({x,z,kind,w,d,h,y:groundSample(x,z),front:z>0?-1:1});
   shapes.add(f.section.length);
   for(const [px,py] of f.section)for(const pz of [f.z1,f.z2]){
    assert.ok(px>x-w*.5&&px<x+w*.5&&pz>z-d*.5&&pz<z+d*.5);
    assert.ok(py>f.top+.14&&py<f.top+5.25);
    assert.ok(DECKS.every(d=>px<d.x1||px>d.x2||pz<d.z1||pz>d.z2));
   }
  }
 }
 assert.equal(shapes.size,3);
});

test('district uses four material batches with finite valid normals and disposes cleanly',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','rust','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const batch=createM17RuinRoofBatch(T,root,mats);
 for(const [x,z,kind] of district)batch.add(m17RuinRoofProfile({x,z,kind,w:14,d:12,h:30,y:0}));
 const r=batch.build();
 assert.equal(r.count,40);assert.deepEqual(r.families,[14,13,13]);assert.equal(r.batches,4);assert.ok(r.triangles<1650);
 for(const o of root.children){
  const n=o.geometry.attributes.normal.array;
  for(let i=0;i<n.length;i+=3)assert.ok(n[i+1]>=-.001&&Math.hypot(n[i],n[i+1],n[i+2])>.99);
 }
 batch.dispose();assert.equal(root.children.length,0);
});
