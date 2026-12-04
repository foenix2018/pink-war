import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {addCentreRoof,centreRoofSections} from '../dist/m07-centre-roof.js';
test('the three medical centre silhouettes are distinct and inside the real buildings',()=>{
 const tops=new Set();
 for(const [kind,w,d] of [['main',32,22],['servers',14,18],['store',10,8]]){
  const [s]=centreRoofSections(kind,w,d);
  assert.ok(s.z1>-d/2&&s.z2<d/2);
  assert.ok(s.profile.every(([u,y])=>Math.abs(u)<w/2&&y>=.29));
  tops.add(Math.max(...s.profile.map(p=>p[1])));
 }
 assert.equal(tops.size,3);assert.deepEqual(centreRoofSections('archive',10,10),[]);
});
test('each roof is real batched geometry with no light or duplicate façade',()=>{
 const parts=[],materials=Object.fromEntries(['metal','dark','concrete','rust'].map(k=>[k,new T.MeshStandardMaterial()]));
 addCentreRoof(T,{kind:'main',w:32,d:22,x:50,y:11.62,z:-31,materials,parts,low:true});
 assert.ok(parts.length>0&&parts.length<=4);
 let count=0;for(const m of parts){assert.ok(m.isMesh&&!m.isLight);count+=m.geometry.attributes.position.count/3;}
 assert.ok(count>60&&count<430,count);
});
