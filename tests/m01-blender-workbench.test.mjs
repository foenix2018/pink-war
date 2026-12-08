import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles} from '../dist/m01-extension-layout.js';
import {createM01Equipment} from '../dist/m01-equipment.js';
import {isM01HangarWorkbench,m01WorkbenchFootprints,M01_HANGAR_BENCH_LIGHT,streamM01Workbench} from '../dist/m01-blender-workbench.js';
const gzip=readFileSync(new URL('../dist/assets/m01-workshop/hangar-workbench.glb.gz',import.meta.url));
const raw=gunzipSync(gzip);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const slot=extensionObstacles().find(isM01HangarWorkbench);
const counts=node=>{
 let triangles=0,meshes=0;
 node.traverse(m=>{if(m.isMesh){meshes++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
 return {triangles,meshes};
};
test('real Blender export keeps the original walkable footprint and reduces the submitted mesh budget',async()=>{
 const node=(await load()).scene.getObjectByName('Workbench');
 const b=new T.Box3().setFromObject(node);
 assert.ok(b.max.x<=slot.hx&&b.min.x>=-slot.hx&&b.max.z<=slot.hz&&b.min.z>=-slot.hz&&b.min.y>=-.001&&b.max.y<2);
 const current=counts(node);
 assert.equal(current.meshes,3);assert.ok(gzip.length<20000);
 for(const low of [true,false]){
  const M=new Proxy({}, {get:(o,k)=>o[k]??=new T.MeshStandardMaterial({name:k})});
  const root=new T.Group(),fallback=new T.Group();root.add(fallback);
  const old=createM01Equipment(T,root,{M,low,sign(){},signTex(){},workbenchFallback:fallback});
  assert.equal(old.dress(slot),true);old.finish();
  assert.deepEqual(counts(fallback),{triangles:old.stats.benchTriangles,meshes:old.stats.benchMeshes});
  console.log(`ancienne géométrie (${low?'mobile':'détaillé'})`,counts(fallback),'Blender',current);
  assert.ok(current.triangles<old.stats.benchTriangles);
  assert.ok(current.meshes<old.stats.benchMeshes);
 }
});
test('one nearby request, atomic replacement and full fallback on failure',async()=>{
 for(const success of [true,false]){
  const scene=new T.Scene(),root=new T.Group(),fallback=new T.Group();scene.add(root);root.add(fallback);
  let num=0;
  const kit=streamM01Workbench(root,slot,fallback,{low:true,load:async()=>{num++;if(!success)throw Error('offline');return (await load()).scene;}});
  kit.update({x:-10,z:30});assert.equal(num,0);
  for(let i=0;i<5;i++){kit.update(slot);await new Promise(r=>setImmediate(r));}
  assert.equal(num,1);assert.equal(kit.stats().state,success?'ready':'fallback');assert.equal(fallback.visible,!success);
  if(success){
   const bench=root.children.find(x=>x!==fallback);assert.equal(bench.position.x,slot.x);assert.equal(bench.position.z,slot.z);
   bench.traverse(m=>{if(m.isMesh){assert.ok(m.receiveShadow);assert.equal(m.castShadow,false);}});
  }
 }
});
test('shared ground atlas follows feet, and the task light fits above the bench',()=>{
 const contacts=m01WorkbenchFootprints(slot);assert.equal(contacts.length,8);
 assert.ok(contacts.every(c=>Math.abs(c.x-slot.x)+c.hx<=slot.hx&&Math.abs(c.z-slot.z)+c.hz<=slot.hz));
 assert.ok(M01_HANGAR_BENCH_LIGHT.y>1.99&&M01_HANGAR_BENCH_LIGHT.range<6);
 assert.equal(M01_HANGAR_BENCH_LIGHT.room,'remise');assert.equal(M01_HANGAR_BENCH_LIGHT.backup,.55);
});
