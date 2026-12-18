import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,TANKS,Y} from '../dist/m13-layout.js';
import {labCeilingFixtures} from '../dist/m13-mounted-signs.js';
import {staseMaintenanceLighting,createStaseCeiling282} from '../dist/m13-stase-plafond-v282.js';

const room=ROOMS.find(x=>x.id==='stase');
const fetchImpl=async u=>({ok:true,arrayBuffer:async()=>Uint8Array.from(readFileSync(u)).buffer});
const mats=()=>Object.fromEntries(['steel','dark','warm','concrete'].map(id=>[id,new T.MeshStandardMaterial()]));
function mount(opts={}){
 const root=new T.Group(), lights=[];
 const a=createStaseCeiling282(T,root,room,Y,mats(),{fetchImpl,...opts,light:(x,y,z,color,intensity,distance)=>{
  const slot={x,y,z,color,intensity,distance};lights.push(slot);return slot;
 }});
 return {root,a,lights};
}
test('Five working optics each align with one capsule row position, plus two aisle lights',()=>{
 const optics=staseMaintenanceLighting(room,Y);
 const pods=TANKS.filter(x=>x.id.startsWith('stase'));
 assert.equal(optics.length,7);assert.equal(pods.length,5);
 for(const pod of pods){
  assert.equal(optics.filter(l=>Math.abs(l.x-pod.x)<.001&&l.z>pod.z&&l.z-pod.z<4&&l.y>Y+8).length,1);
 }
 assert.equal(staseMaintenanceLighting(ROOMS.find(r=>r.id==='bio'),Y).length,0);
});
for (const compact of [false,true])test('Ceiling meshes touch the roof and fit over all routes; packed materials '+(compact?'light':'standard'),async()=>{
 const {root,a,lights}=mount({compact,brushed:new T.Texture()});assert.equal(await a.ready,true);
 const s=a.stats();assert.equal(s.mode,'blender');assert.equal(s.batches,3);
 assert.ok(s.bytes<(compact?9500:22000));assert.ok(s.triangles<=(compact?740:1900));
 assert.equal(lights.length,7);assert.ok(lights.every(l=>l.stase282));
 const b=new T.Box3().setFromObject(root);
 assert.ok(b.max.y>=Y+room.h+.01&&b.max.y<Y+room.h+.04);
 assert.ok(b.min.y>Y+room.h-1.05);
 assert.ok(b.min.x>room.x-room.w/2+1.15&&b.max.x<room.x+room.w/2-1.15);
 assert.ok(b.min.z>room.z-room.d/2+1.75);
 const l=root.getObjectByName('Plafond de stase / opal');
 assert.ok(l.material.emissiveMap&&l.material.emissiveIntensity>1);
 assert.ok(!l.castShadow&&!l.material.transparent);
 a.dispose();assert.equal(root.children.length,0);assert.ok(lights.every(l=>l.intensity===0));
});
test('Download failure uses native textures and original lights without affecting traversal',async()=>{
 const {root,a,lights}=mount({compact:true,fetchImpl:async()=>({ok:false})});
 assert.equal(await a.ready,false);assert.equal(a.stats().mode,'native');
 assert.equal(a.stats().triangles,labCeilingFixtures(room,Y).length*12);
 assert.ok(lights.every(l=>!l.stase282));assert.equal(lights.length,3);
 a.dispose();assert.equal(root.children.length,0);
});
test('Disposing while loading does not add either geometry or local lights later',async()=>{
 let resolve;const {a,root,lights}=mount({fetchImpl:()=>new Promise(r=>resolve=r)});
 a.dispose();resolve({ok:false});assert.equal(await a.ready,false);assert.equal(root.children.length,0);assert.equal(lights.length,0);
});
