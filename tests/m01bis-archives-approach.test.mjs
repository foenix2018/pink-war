import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {ARCHIVE_APPROACH_RUN,ARCHIVE_DRAIN_X,ARCHIVE_PORCH_LIGHTS,attachArchiveApproach} from '../dist/m01bis-archives-approach.js';
import {archiveGround,moveStation,stepStation} from '../dist/m01bis-world.js';
test('la rigole longe la pente physique et le seuil reste affleurant',()=>{
 for(const low of [false,true]){
  const m=attachArchiveApproach(T,new T.Group(),{low});
  const run=m.getObjectByName('Rigole continue et joints de la descente');
  for(const z of ARCHIVE_APPROACH_RUN.slice(1,-1)){
   const a=run.children[0].geometry.attributes.position;
   assert.ok(Array.from({length:a.count},(_,i)=>i).some(i=>Math.abs(a.getZ(i)-z)<.034&&Math.abs(a.getX(i)-ARCHIVE_DRAIN_X)<.07&&Math.abs(a.getY(i)-archiveGround(z))<.055));
  }
  let meshes=0,tris=0;
  m.traverse(o=>{if(o.isMesh){meshes++;tris+=o.geometry.attributes.position.count/3;}});
  assert.ok(meshes<=12&&tris<(low?4600:7500),[meshes,tris]);
 }
});
test('les deux platines entrent dans la vraie maçonnerie Blender',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/archives-vegetales.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 for(const x of ARCHIVE_PORCH_LIGHTS){
  const hits=new T.Raycaster(new T.Vector3(x,2.38,-66.24),new T.Vector3(0,0,1),0,.51).intersectObject(scene,true);
  assert.ok(hits.some(h=>Math.abs(h.point.z+65.846)<.08),[x,hits.map(h=>h.point.z)]);
 }
});
test('descente depuis A3, interaction du seuil et accès aux Archives restent distincts',()=>{
 const f=[true,true,true,true,true,true,true,true,true,true],p={x:118.55,z:-86.15};let stage=18;
 for(const z of [-85.4,-79.2,-72.0,-66.30]){
  moveStation(p,0,z-p.z,...f);assert.ok(Math.abs(p.z-z)<.15,p.z);stage=stepStation(stage,p);
 }
 assert.equal(stage,19);
 moveStation(p,0,1.10,true,true,true,true,true,true,true,false);
 assert.ok(p.z<-65.55,p.z);
 moveStation(p,0,1.45,...f);
 assert.ok(p.z>-65.25,p.z);
});
test('le béton balayé ne remplace que la descente, pas les dalles des Archives',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/archives-vegetales.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const {attachArchiveRampFloor}=await import('../dist/m01bis-a3-floor.js');
 const finish=attachArchiveRampFloor(T,scene,{low:true});
 assert.equal(finish.changes.length,1);
 const {mesh}=finish.changes[0];
 scene.updateMatrixWorld(true);
 for(const [x,z,id] of [[118.55,-82.09,1],[118.55,-74.26,1],[118.55,-66.30,1],[119.0,-61.8,0]]){
  const y=archiveGround(z);
  const h=new T.Raycaster(new T.Vector3(x,y+.3,z),new T.Vector3(0,-1,0),0,.55).intersectObject(mesh);
  assert.ok(h.some(i=>i.face.materialIndex===id&&Math.abs(i.point.y-y)<.04),[x,z,id,h]);
 }
});
