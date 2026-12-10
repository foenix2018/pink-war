import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createBlenderTriageCots,TRIAGE_MODEL} from '../dist/m12-triage-blender.js';
import {buildCollisions,createTraversal} from '../dist/m12-layout.js';

const mats={steel:new T.MeshStandardMaterial(),rubber:new T.MeshStandardMaterial()};
const stored=readFileSync(TRIAGE_MODEL);
const result=async()=>({ok:true,arrayBuffer:async()=>stored.buffer.slice(stored.byteOffset,stored.byteOffset+stored.byteLength)});
test('the two Blender cots fit the proven civil-shell colliders at floor height',async()=>{
 const root=new T.Group(),c=createBlenderTriageCots(T,root,mats,{fetchImpl:result});await c.ready;
 assert.equal(c.stats().mode,'blender');
 assert.equal(c.stats().batches,5);
 assert.ok(c.stats().triangles<2000&&c.stats().bytes<50_000);
 const boxes=buildCollisions().filter(o=>o.id?.startsWith('civil-m12-triage/cot-base'));
 assert.equal(boxes.length,2);
 const used=new Set();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const a=o.geometry.getAttribute('position');
  for(let i=0;i<a.count;i++){
   const [x,y,z]=[a.getX(i),a.getY(i),a.getZ(i)];
   const p=boxes.find(o=>Math.abs(x-o.x)<=o.hx+.005&&Math.abs(z-o.z)<=o.hz+.005&&y>=4-.005&&y<=4.8);
   assert.ok(p,[x,y,z].join(','));
   assert.equal(createTraversal().height(x,z,0,4.1),4);
   used.add(p.id);
  }
 });
 assert.equal(used.size,2);
 c.dispose();assert.equal(root.children.length,0);
});
test('failed loading falls back without an invisible bed or leaked meshes',async()=>{
 const root=new T.Group(),c=createBlenderTriageCots(T,root,mats,{fetchImpl:async()=>({ok:false})});
 await c.ready;assert.equal(c.stats().mode,'native');
 let meshes=0;root.traverse(o=>{if(o.isMesh)meshes++;});assert.ok(meshes>0);
 c.dispose();assert.equal(root.children.length,0);
});
