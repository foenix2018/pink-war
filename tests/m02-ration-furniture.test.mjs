import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {addRationFurniture} from '../dist/m02-ration-furniture.js';
import {enclaveLifeSolids,RATION_TABLE_Z,RATION_BENCH_Z} from '../dist/m02-life-layout.js';

const x=-18.5;
const M=Object.fromEntries(['seat','plank','steel','white','can','crateDark','crate'].map(k=>[k,new T.MeshStandardMaterial()]));
for(const low of [true,false]){
 test('ration furniture is grounded, batched and stays inside its inherited footprints; low='+low,()=>{
  const batch=new Assembly(),root=new T.Group();
  addRationFurniture(T,batch,M,{x,tableZ:RATION_TABLE_Z,benchZ:RATION_BENCH_Z,low});
  batch.build(root);
  const c=enclaveLifeSolids().filter(o=>o.x===x);
  const bands=new Map(c.map(o=>[o.z,[]]));
  let triangles=0;
  for(const mesh of root.children){
   const g=mesh.geometry,p=g.attributes.position;
   triangles+=(g.index?.count??p.count)/3;
   for(let i=0;i<p.count;i++){
    const v=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrix);
    const o=c.find(o=>Math.abs(v.z-o.z)<o.hz+.002);
    assert.ok(o && Math.abs(v.x-o.x)<o.hx+.002 && v.y>=-.002,JSON.stringify(v));
    bands.get(o.z).push(v);
   }
  }
  assert.equal(root.children.length,7);
  assert.ok(triangles>=1200&&triangles<=3300,triangles);
  for(const [z,pts] of bands){
   const bounds=new T.Box3().setFromPoints(pts);
   assert.ok(bounds.min.y<.003);
   assert.ok(bounds.max.y>=(z===RATION_TABLE_Z?1.07:.54));
   assert.ok(bounds.max.y<(z===RATION_TABLE_Z?1.1:.551));
  }
 });
}
test('the approach to the cache still avoids the market furniture solid shapes',()=>{
 const solids=enclaveLifeSolids(),clear=(x,z)=>solids.every(o=>Math.abs(x-o.x)>o.hx+.30||Math.abs(z-o.z)>o.hz+.30);
 for(let z=86.4;z<=88.25;z+=.05)assert.ok(clear(-20,z),z);
});
