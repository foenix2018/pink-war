import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {VESPER_01_DISTRICT,makeVesper01District,isRetiredVesperGround} from '../dist/m01bis-vesper-hd.js';
const get=profile=> {
 const file=readFileSync(new URL('../dist/assets/m01bis/'+VESPER_01_DISTRICT[profile].name+'.glb.gz',import.meta.url));
 const glb=gunzipSync(file),data=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
 return {file,glb,data};
};
test('les deux profils Blender gardent les raccords et utilisent moins de huit centaines de Ko',()=>{
 const h=get('hd'),l=get('compact');
 assert.equal(h.glb.length,VESPER_01_DISTRICT.hd.bytes);assert.equal(l.glb.length,VESPER_01_DISTRICT.compact.bytes);
 const counts=x=>x.meshes.reduce((s,m)=>s+m.primitives.reduce((t,p)=>t+x.accessors[p.indices].count/3,0),0);
 assert.ok(h.file.length<540000&&l.file.length<380000);
 assert.ok(counts(l.data)<counts(h.data)*.74);
 assert.equal(h.data.meshes.length,8);assert.deepEqual(l.data.meshes.map(m=>m.name),h.data.meshes.map(m=>m.name));
 for(const b of [h,l]){
  const bbox=m=>b.data.accessors[b.data.meshes.find(q=>q.name===m).primitives[0].attributes.POSITION];
  const ground=bbox('Fondations_Vesper'),roads=bbox('Voirie_Vesper'),rims=bbox('Bordures_Vesper');
  assert.ok(ground.min[0]< -280&&ground.max[0]>280&&ground.min[2]< -300&&ground.max[2]>300);
  assert.ok(ground.max[1]<.90&&roads.max[1]< -.14);
  assert.ok(rims.max[1]<4.11); // les appuis restent sous le plateau A3 à y=4,80
  assert.ok(bbox('Toits_techniques_Vesper').min[1]>3.6);
 }
});
function stub(names){
 return {parseAsync:async()=>{
  const scene=new T.Group();
  for(const name of names){const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());m.name=name;scene.add(m);}
  return {scene};
 }};
}
test('les deux dalles d’horizon sont remplacées seulement avec un kit complet',async()=>{
 const b=get('compact'),scene=new T.Scene(),old=new T.Mesh(),untouched=new T.Mesh();
 old.name='Horizon / terrain continu · west';untouched.name='Horizon / terrain continu · station';scene.add(old,untouched);
 assert.ok(isRetiredVesperGround(old));assert.equal(isRetiredVesperGround(untouched),false);
 const fetchImpl=async()=>new Response(b.file);
 await assert.rejects(makeVesper01District(T,{loader:stub([]),scene,low:true,fetchImpl}),/incomplet/);
 assert.equal(old.visible,true);assert.equal(scene.children.length,2);
 const district=await makeVesper01District(T,{loader:stub(b.data.meshes.map(m=>m.name)),scene,low:true,fetchImpl});
 assert.equal(old.visible,false);assert.equal(untouched.visible,true);
 assert.equal(district.stats().batches,8);district.setRoofVisibility(false);
 assert.equal(district.root.getObjectByName('Toits_techniques_Vesper').visible,false);
 assert.equal(district.root.getObjectByName('Fondations_Vesper').visible,true);
 district.setEnabled(false);assert.equal(old.visible,true);assert.equal(district.root.visible,false);
});
