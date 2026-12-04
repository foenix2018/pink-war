import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {enclaveLifeSolids,DOCK_PALLETS} from '../dist/m02-life-layout.js';
import {INTERACTIONS} from '../dist/m02-extension-layout.js';
import {addDockLoad} from '../dist/m02-dock-loads.js';

const M=Object.fromEntries(['crateDark','crate','plank','steel','wire','rust'].map(n=>[n,new T.MeshStandardMaterial()]));
test('rail pallet decks and cargo are grounded and respect the four original envelopes',()=>{
 const obstacles=enclaveLifeSolids();
 for(const [index,[x,z]] of DOCK_PALLETS.entries()){
  const o=obstacles.find(v=>v.x===x&&v.z===z);
  for(const yaw of [-.15,0,.15]){
   const batch=new Assembly(),root=new T.Group();
   addDockLoad(T,batch,M,{x,z,index,yaw,low:true});
   const meshes=batch.build(root);
   const b=new T.Box3().setFromObject(root);
   assert.ok(Math.max(Math.abs(x-b.min.x),Math.abs(x-b.max.x))<=o.hx+.002,JSON.stringify(b));
   assert.ok(Math.max(Math.abs(z-b.min.z),Math.abs(z-b.max.z))<=o.hz+.002,JSON.stringify(b));
   assert.ok(b.min.y>=-.002&&b.min.y<.002&&b.max.y>.83&&b.max.y<.841);
   const triangles=meshes.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
   assert.ok(triangles>=430&&triangles<680,triangles);
   assert.ok(meshes.length<=6);
  }
 }
});
test('four stacked loads stay outside the access area for the convoy',()=>{
 const control=INTERACTIONS.find(i=>i.id==='commande-quai');
 assert.deepEqual([control.x,control.z],[43,-84.6]);
 for(const [x,z] of DOCK_PALLETS)assert.ok(Math.hypot(x-control.x,z-control.z)>8);
});
