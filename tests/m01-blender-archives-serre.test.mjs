import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extensionObstacles,INTERACTIONS} from '../dist/m01-extension-layout.js';
import {M01_PROPAGATION_BENCHES} from '../dist/m01-archive-occupancy.js';
import {streamM01Propagation} from '../dist/m01-blender-archives-copies.js';

const obstacles=extensionObstacles({open:['serre','monte-charge']});
const benches=obstacles.filter(o=>o.kind==='propagation-bench');
const file=readFileSync(new URL('../dist/assets/m01-workshop/archives-serre.glb.gz',import.meta.url));
const raw=gunzipSync(file);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('new benches fit their oriented game collisions and stay clear of cultivation and walking clearance',async()=>{
 assert.equal(benches.length,4);
 assert.equal(benches.length,M01_PROPAGATION_BENCHES.length);
 const node=(await load()).getObjectByName('PropagationBench');
 const bound=new T.Box3().setFromObject(node);
 const passage=[
  {x:23.6,z:-79.75,hx:10,hz:.55}, // main access → basin cross aisle
  {x:34,z:-79.75,hx:7.7,hz:.55}, // basin cross aisle → lift
  {x:40.4,z:-82.6,hx:.8,hz:.9}, // physical lift call
 ];
 for(const b of benches){
  const bb=bound.clone().applyMatrix4(new T.Matrix4().makeRotationY(b.yaw));
  assert.ok(bb.min.x>=-b.hx-.001&&bb.max.x<=b.hx+.001&&bb.min.z>=-b.hz-.001&&bb.max.z<=b.hz+.001&&bb.min.y>=0&&bb.max.y<=b.height+.001,JSON.stringify(bb));
  assert.ok(!passage.some(o=>overlap(o,b)),JSON.stringify(b));
  const blockers=obstacles.filter(o=>o!==b&&o.y<1.10&&overlap(o,b));
  assert.equal(blockers.length,0,JSON.stringify(blockers));
 }
 const lift=INTERACTIONS.find(i=>i.id==='monte-charge');
 assert.deepEqual([lift.x,lift.z],[40.4,-82.6]);
});

test('the seedlings share an opaque three-material pack; simulated failure keeps all fallbacks',async()=>{
 assert.ok(file.byteLength<30000);
 for(const available of [true,false]){
  const world=new T.Scene(),root=new T.Group();world.add(root);
  const slots=benches.map(o=>{const fallback=new T.Group();root.add(fallback);return {o,fallback};});
  const kit=streamM01Propagation(T,root,slots,{low:true,load:async()=>{if(!available)throw Error('offline');return load();}});
  kit.update(benches[0]);await new Promise(r=>setImmediate(r));
  assert.equal(kit.stats().state,available?'ready':'fallback');
  for(const s of slots)assert.equal(s.fallback.visible,!available);
  if(!available)continue;
  assert.equal(kit.stats().meshes,3);
  assert.ok(kit.stats().triangles<=6200);
  assert.ok(root.children.at(-1).children.every(m=>m.isInstancedMesh&&m.count===4&&!m.material.transparent&&!m.castShadow));
 }
});
