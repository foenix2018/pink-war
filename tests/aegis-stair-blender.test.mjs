import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {STAIR_BYTES,loadAegisStairKit,mountAegisStairs} from '../dist/aegis-stair-blender.js';
import {REFUGE_STAIRS,stairY} from '../dist/aegis-refuge-layout.js';

test('both Blender staircases have the original support height at every tread',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/stairs.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,STAIR_BYTES);assert.ok(packed.length<67_000);
 const kit=await loadAegisStairKit(async()=>new Uint8Array(raw));assert.equal(kit.stats().models,1);
 const keys=['Steel','Traction','SafetyPaint','Graphite','Fastener'];
 const materials=Object.fromEntries(keys.map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group(),out=mountAegisStairs(T,root,kit,materials,true);
 assert.equal(out.flights,2);assert.equal(out.batches,10);assert.ok(out.triangles<18_000,String(out.triangles));
 root.updateMatrixWorld(true);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();
 for(const s of REFUGE_STAIRS){
  const flight=root.getObjectByName(s.id),b=new T.Box3().setFromObject(flight);
  assert.ok(b.min.z>=s.z0-.001&&b.max.z<=s.z1+.001,JSON.stringify(b));
  assert.ok(b.min.x>=s.x-s.width/2-.121&&b.max.x<=s.x+s.width/2+.121,JSON.stringify(b));
  const run=(s.z1-s.z0)/s.steps;
  for(let i=0;i<s.steps;i++)for(const offset of [-1.4,0,1.4]){
   const z=s.z0+(i+.50)*run,walk=stairY(s,z);
   ray.set(origin.set(s.x+offset,walk+1.3,z),down);
   const hit=ray.intersectObject(flight,true)[0];
   assert.ok(hit,JSON.stringify({s:s.id,i,offset}));
   assert.ok(Math.abs(hit.point.y-walk)<.002,JSON.stringify({s:s.id,i,offset,y:hit.point.y,walk}));
  }
 }
 for(const g of out.geometries)g.dispose();for(const m of Object.values(materials))m.dispose();kit.dispose();
});
test('failed stair pack or second-flight mount keeps the full legacy renderer',()=>{
 const root=new T.Group(),sentinel=new T.Group();root.add(sentinel);
 assert.equal(mountAegisStairs(T,root,null,{},true),null);
 let builds=0,disposes=0;
 const partial={mount(_T,flight){if(++builds===2)throw Error('revert');flight.add(new T.Group());return {batches:1,triangles:2,geometries:[{dispose(){disposes++;}}]};}};
 assert.equal(mountAegisStairs(T,root,partial,{},true),null);
 assert.equal(disposes,1);
 assert.deepEqual(root.children,[sentinel]);
});
