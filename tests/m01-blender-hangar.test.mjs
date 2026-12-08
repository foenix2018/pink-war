import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles} from '../dist/m01-extension-layout.js';
import {createStationEquipment} from '../dist/station-equipment-detail.js';
import {M01_HANGAR_RACKS,M01_HANGAR_PRACTICALS,m01CaserneShaftGroup,m01HangarContactFootprints,m01HangarDaylight,streamM01Hangar} from '../dist/m01-blender-hangar.js';
const gzip=readFileSync(new URL('../dist/assets/m01-workshop/hangar-gear.glb.gz',import.meta.url));
const raw=gunzipSync(gzip);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
const slots=extensionObstacles().filter(o=>Object.hasOwn(M01_HANGAR_RACKS,o.kind));
const tick=async kit=>{kit.update({x:-92,z:84});await new Promise(r=>setImmediate(r));};

test('both Blender storage assemblies stay in their original footprints and weigh less than the mobile procedural racks',async()=>{
 const model=(await load()).scene;
 assert.equal(slots.length,2);
 let total=0,draws=0;
 for(const o of slots){
  const node=model.getObjectByName(M01_HANGAR_RACKS[o.kind]),b=new T.Box3().setFromObject(node);
  assert.ok(b.min.x>=-o.hx&&b.max.x<=o.hx&&b.min.z>=-o.hz&&b.max.z<=o.hz&&b.max.y<=o.height,JSON.stringify(b));
  node.traverse(m=>{if(m.isMesh){assert.ok(m.geometry.hasAttribute('color'));draws++;total+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;}});
 }
 const f=createStationEquipment(T,new T.Group(),{low:true,M:Object.fromEntries(['steel','dark','yellow','white','fabric'].map(k=>[k,new T.MeshStandardMaterial()]))});
 for(const o of slots)assert.equal(f.dress(o),true);
 assert.ok(total<f.finish().triangles*.56);assert.ok(draws<=6&&gzip.byteLength<=125000);
});

test('one nearby load swaps both racks atomically, while a failed asset retains the fallbacks',async()=>{
 for(const success of [true,false]){
  const world=new T.Scene(),root=new T.Group(),fallback=new T.Group();world.add(root);root.add(fallback);
  let requests=0;
  const kit=streamM01Hangar(root,slots,fallback,{low:true,load:async()=>{requests++;if(!success)throw Error('503');return (await load()).scene;}});
  kit.update({x:-50,z:30});assert.equal(requests,0);
  for(let i=0;i<8;i++)await tick(kit);
  assert.equal(kit.stats().state,success?'ready':'fallback');assert.equal(requests,1);
  assert.equal(fallback.visible,!success);
  if(success){
   assert.ok(root.children.filter(c=>c!==fallback).every(node=>new T.Box3().setFromObject(node).min.x<-96));
   assert.equal(kit.stats().meshes,6);
  }
 }
});

test('storage lighting uses real sources in the room, no blackout shafts and no step in daylight',()=>{
 assert.equal(M01_HANGAR_PRACTICALS.length,2);
 for(const lamp of M01_HANGAR_PRACTICALS){
  assert.ok(lamp.x>-97&&lamp.x<-94&&lamp.y>1.8&&lamp.y<2.4&&lamp.range<6);
  assert.ok(slots.some(o=>lamp.z===o.z&&lamp.y>o.height));
 }
 assert.equal(m01CaserneShaftGroup('remise',false),null);
 assert.equal(m01CaserneShaftGroup('remise',true),'hangar');
 assert.equal(m01CaserneShaftGroup('hall',false),'archives');
 assert.equal(m01CaserneShaftGroup(null,true),null);
 assert.equal(m01HangarDaylight(0),.26);assert.equal(m01HangarDaylight(1),.55);
 assert.ok(Math.abs(m01HangarDaylight(.499)-m01HangarDaylight(.501))<.001);
 for(const o of slots){
  const contacts=m01HangarContactFootprints(o);
  assert.equal(contacts.length,5);
  assert.ok(contacts.every(c=>c.x-c.hx>=o.x-o.hx&&c.x+c.hx<=o.x+o.hx&&c.z-c.hz>=o.z-o.hz&&c.z+c.hz<=o.z+o.hz));
 }
});
