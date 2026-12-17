import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {radialGround} from '../dist/chapter-horizon.js';
import {radialMeshHeight} from '../dist/m06-horizon.js';

test('terrain projection exactly matches the triangular surface at both N06 mesh settings',()=>{
 for(const [segments,rings] of [[148,62],[224,84]]){
  const g=radialGround(T,{radius:1550,segments,radii:Array.from({length:rings},(_,i)=>((i+1)/rings)**1.58),
    sample(x,z){return {y:Math.sin(x*.035)*4+Math.cos(z*.045)*6+Math.hypot(x,z)*.02,color:new T.Color(0xffffff)};}});
  const ray=new T.Raycaster(),mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
  mesh.updateMatrixWorld(true);
  for(let i=0;i<32;i++){
   const x=-174+(Math.sin(i*12.34)-.15)*48,z=104+Math.cos(i*8.21)*56;
   ray.set(new T.Vector3(x,400,z),new T.Vector3(0,-1,0));
   const hits=ray.intersectObject(mesh);
   assert.ok(hits.length,`${x};${z}`);
   assert.ok(Math.abs(hits[0].point.y-radialMeshHeight(g.attributes.position,segments,rings,x,z))<1e-5,`${x};${z}`);
  }
 }
});
test('authored vents replace the 35 emissive spheres with two smaller static layers',()=>{
 const path=new URL('../dist/assets/m06/models/horizon-fissures.glb.gz',import.meta.url),zip=file(path),data=gunzipSync(zip);
 const gltf=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
 assert.equal(gltf.nodes.length,2);
 assert.equal(gltf.images,undefined);
 assert.ok(zip.length<48_000);
 let n=0;
 for(const mesh of gltf.meshes)for(const p of mesh.primitives){
  assert.ok(p.attributes.COLOR_0>=0);
  n+=gltf.accessors[p.indices].count/3;
 }
 assert.ok(n>550&&n<1260,n);
});
