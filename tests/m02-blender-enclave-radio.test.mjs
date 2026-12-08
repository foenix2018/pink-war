import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {DOORS,INTERACTIONS,extensionObstacles} from '../dist/m02-extension-layout.js';
import {M02_RADIO_SPARES} from '../dist/m02-enclave-radio-plan.js';
import {createM02RadioRefit} from '../dist/m02-blender-enclave-radio.js';

const file=readFileSync(new URL('../dist/assets/m02-enclave-radio.glb.gz',import.meta.url));
const raw=gunzipSync(file),load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('only the spares cabinet adds a floor obstacle; radio door and actions stay clear',()=>{
 const obs=extensionObstacles({open:DOORS.map(d=>d.id)});
 const o=obs.find(x=>x.kind==='radio-reserve');
 assert.ok(o&&o.x===M02_RADIO_SPARES.x&&o.z===M02_RADIO_SPARES.z);
 assert.ok(!obs.some(b=>b!==o&&(b.y||0)<o.height&&overlap(o,b)));
 const targets={batterie:[31,87.4],radio:[32,82.4]};
 for(const [id,p] of Object.entries(targets)){
  const it=INTERACTIONS.find(s=>s.id===id);
  assert.deepEqual([it.x,it.z],p);
  assert.ok(!overlap(o,{x:it.x,z:it.z,hx:.6,hz:.6}));
 }
 const door=DOORS.find(d=>d.id==='radio');
 assert.deepEqual([door.fixed,door.centre,door.width],[90,34,3]);
});
test('indicator follows the real boolean power, including a cached state or fallback',async()=>{
 for(const success of [true,false]){
  const world=new T.Scene(),root=new T.Group();world.add(root);
  const M=Object.fromEntries(['plate','steel','dark'].map(k=>[k,new T.MeshStandardMaterial()]));
  let calls=0;
  const kit=createM02RadioRefit(T,root,M,{load:async()=>{calls++;if(!success)throw Error('offline');return load();}});
  kit.update({x:-10,z:-86});assert.equal(calls,0);
  kit.setPower(true);kit.update({x:34,z:87});
  await new Promise(r=>setImmediate(r));
  assert.equal(calls,1);
  assert.equal(kit.stats().state,success?'ready':'fallback');
  const group=root.children[0],fallback=group.children[0];
  const lamp=success?group.children[1].getObjectByName('Enclave / radio / État alimentation'):fallback.children[2];
  assert.equal(fallback.visible,!success);
  assert.ok(lamp.material.emissiveIntensity>0);
  kit.setPower(false);assert.equal(lamp.material.emissiveIntensity,0);
  kit.setPower(true);assert.ok(lamp.material.emissiveIntensity>0);
  if(success)assert.ok(kit.stats().triangles<2200&&kit.stats().meshes===4);
 }
 assert.ok(file.byteLength<29000);
});
