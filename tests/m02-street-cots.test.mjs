import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M02_STREET_OBJECTIVES} from '../dist/m02-street.js';
import {buildStreetCots,STREET_COTS} from '../dist/m02-street-cots.js';

const materials=Object.fromEntries(['iron','black','dark','warning','plaster'].map(n=>[n,new T.MeshStandardMaterial()]));
test('field cots reuse the old physical footprints and leave the objective clear',()=>{
 assert.deepEqual(STREET_COTS,Array.from({length:3},(_,i)=>({x:-5+i*1.3,z:58,hx:.55,hz:1,y:0,height:.44,surface:'concrete'})));
 for(const cot of STREET_COTS){
  const first=M02_STREET_OBJECTIVES[0];
  assert.ok(Math.abs(cot.x-first.x)>cot.hx+1||Math.abs(cot.z-first.z)>cot.hz+1);
 }
});
test('folding frames rest on the ground, with tightly batched cloth and steel',()=>{
 const counts=[];
 for(const low of [true,false]){
  const root=new T.Group();buildStreetCots(T,root,{M:materials,low});
  assert.equal(root.children.length,5);
  const aabb=new T.Box3().setFromObject(root);
  assert.ok(aabb.min.y>=0&&aabb.min.y<.003);
  assert.ok(aabb.max.y>=.42&&aabb.max.y<=.44);
  let triangles=0;
  root.traverse(o=>{
   if(!o.isMesh)return;const p=o.geometry.attributes.position;
   triangles+=(o.geometry.index?.count??p.count)/3;
   for(let i=0;i<p.count;i++){
    const [x,z]=[p.getX(i),p.getZ(i)];
    assert.ok(STREET_COTS.some(c=>Math.abs(x-c.x)<=c.hx+.001 && Math.abs(z-c.z)<=c.hz+.001),[x,z]);
   }
  });
  assert.ok(triangles>=1200&&triangles<2600,triangles);counts.push(triangles);
 }
 assert.ok(counts[0]<counts[1],counts);
});
