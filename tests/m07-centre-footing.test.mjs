import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {terrainHeight} from '../dist/foret.js';
import {planM07Footing,buildM07Footing} from '../dist/m07-centre-footing.js';
test('centre footings follow the actual site datum and clear the original two thresholds',()=>{
 const rows=planM07Footing(terrainHeight);
 assert.equal(rows.length,6);
 for(const {a,b,axis,fixed,direction,knots} of rows){
  if(axis==='x'&&fixed===-20)assert.ok(b<=48||a>=52);
  if(axis==='x'&&fixed===-24)assert.ok(b<=73.3||a>=76.7);
  for(const p of knots){
   const u=p[0][axis==='x'?0:2],grade=terrainHeight(axis==='x'?u:fixed,axis==='x'?fixed:u);
   assert.ok(Math.abs(grade-.025-p[0][1])<1e-6);
   for(const v of p){
    const depth=direction*(v[axis==='x'?2:0]-fixed);
    assert.ok(depth>=0&&depth<.20);
   }
  }
 }
});
test('the masonry and insert are merged into two finite, low-cost render meshes',()=>{
 const parts=[],m=new T.MeshStandardMaterial();
 const a=buildM07Footing(T,terrainHeight,{parts,concrete:m,metal:m});
 assert.deepEqual(a,{runs:6,triangles:328});
 assert.equal(parts.length,2);
 for(const {geometry:g} of parts){
  const n=g.attributes.normal;
  for(let i=0;i<n.count;i++)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.99);
 }
});
