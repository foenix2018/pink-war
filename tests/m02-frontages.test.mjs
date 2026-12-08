import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {M02_FRONTAGES,M02_FRONTAGE_PROJECTION,M02_FRONTAGE_WIDTH,m02FrontageMount} from '../dist/m02-frontages-plan.js';
import {createM02Frontages} from '../dist/m02-blender-frontages.js';
import {M02_STREET_OBJECTIVES} from '../dist/m02-street.js';
const file=readFileSync(new URL('../dist/assets/m02-rue-devantures.glb.gz',import.meta.url));
const raw=gunzipSync(file);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const front=p=>{
 const w=18+(p.index%3)*3;
 return p.side*(Math.max(23+(p.index%2)*3,13.6+w/2)-w/2);
};
const world=()=>{const scene=new T.Scene(),group=new T.Group();scene.add(group);return group;};
const M=Object.fromEntries(['dark','iron','rust','wall'].map(k=>[k,new T.MeshStandardMaterial()]));

test('three distinct ground-floor storefronts stay flush to the wall and clear of all four objectives',async()=>{
 const model=await load(),g=world(),kit=createM02Frontages(T,g,M);
 assert.equal(new Set(M02_FRONTAGES.map(p=>p.model)).size,3);
 for(const p of M02_FRONTAGES){
  const wall=front(p),at=m02FrontageMount(p,wall),o=kit.attach(p,wall);
  const local=new T.Box3().setFromObject(model.getObjectByName(p.model));
  assert.ok(local.min.x>=-M02_FRONTAGE_WIDTH*.5&&local.max.x<=M02_FRONTAGE_WIDTH*.5,JSON.stringify(local));
  assert.ok(-local.min.z+.09<=M02_FRONTAGE_PROJECTION&&local.max.y<=2.99,JSON.stringify(local));
  assert.ok(o.z===at.z&&o.hx===M02_FRONTAGE_PROJECTION*.5);
  assert.ok(Math.abs(o.x)-o.hx>13.2,'the stairs and walkways remain free');
  assert.ok(M02_STREET_OBJECTIVES.every(a=>Math.hypot(a.x-o.x,a.z-o.z)>10));
 }
});
test('all storefronts share one small load, and the closure stays in place on failure',async()=>{
 assert.ok(file.byteLength<50000);
 for(const succeeds of [true,false]){
  const g=world();let calls=0;
  const kit=createM02Frontages(T,g,M,{load:async()=>{calls++;if(!succeeds)throw Error('offline');return load();}});
  for(const p of M02_FRONTAGES)kit.attach(p,front(p));
  kit.update({x:43,z:92});assert.equal(calls,0);
  kit.update({x:0,z:53});await new Promise(r=>setImmediate(r));assert.equal(calls,1);
  assert.equal(kit.stats().state,succeeds?'ready':'fallback');
  for(const p of g.children)assert.equal(p.children[0].visible,!succeeds);
  if(succeeds)assert.ok(kit.stats().meshes<=9&&kit.stats().triangles<4200);
 }
});
