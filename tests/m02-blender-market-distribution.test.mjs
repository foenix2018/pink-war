import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {DOORS,INTERACTIONS,ENCOUNTERS,SUPPLIES,roomAt,extensionObstacles} from '../dist/m02-extension-layout.js';
import {M02_DISTRIBUTION_POSTS} from '../dist/m02-market-distribution-plan.js';
import {createM02MarketDistribution} from '../dist/m02-blender-market-distribution.js';

const file=readFileSync(new URL('../dist/assets/m02-marche-distribution.glb.gz',import.meta.url));
const raw=gunzipSync(file),load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('stock stands stay clear of the main market aisle, the gate, supplies and encounters',async()=>{
 const model=await load(),obstacles=extensionObstacles({open:DOORS.map(d=>d.id)});
 assert.equal(M02_DISTRIBUTION_POSTS.length,3);
 const reserved=[{x:0,z:84,hx:1.55,hz:5},{x:0,z:78,hx:3,hz:2}];
 const points=[...INTERACTIONS,...SUPPLIES,...Object.values(ENCOUNTERS).flatMap(e=>e.units)];
 for(const p of M02_DISTRIBUTION_POSTS){
  const o=obstacles.find(q=>q.distribution===p.id);
  assert.ok(o&&roomAt(o.x,o.z)===(p.model==='Dispatch'?'seuil':'marche'));
  assert.ok(!reserved.some(b=>overlap(o,b)));
  assert.ok(!obstacles.some(b=>b!==o&&(b.y||0)<o.height&&overlap(o,b)));
  assert.ok(!points.some(b=>overlap(o,{...b,hx:1.05,hz:1.05})));
  const bb=new T.Box3().setFromObject(model.getObjectByName(p.model)).applyMatrix4(new T.Matrix4().makeRotationY(p.yaw));
  assert.ok(bb.min.x>=-p.hx-.001&&bb.max.x<=p.hx+.001&&bb.min.z>=-p.hz-.001&&bb.max.z<=p.hz+.001&&bb.min.y>=0&&bb.max.y<=p.height+.001,JSON.stringify(bb));
 }
 const gate=DOORS.find(d=>d.id==='grille');
 assert.deepEqual([gate.fixed,gate.centre,gate.width],[80,0,6]);
 assert.deepEqual(INTERACTIONS.filter(a=>a.id==='manivelle').map(o=>[o.x,o.z]),[[4.6,81.6]]);
});

test('one compressed pack, shared counter meshes, and safe fallback',async()=>{
 assert.ok(file.byteLength<35500);
 for(const success of [true,false]){
  const world=new T.Scene(),group=new T.Group();world.add(group);
  const M=Object.fromEntries(['wood','plate','steel','woodDark','filterPaint','paper','dark'].map(k=>[k,new T.MeshStandardMaterial()]));
  let calls=0;
  const kit=createM02MarketDistribution(T,group,M,{load:async()=>{calls++;if(!success)throw Error('offline');return load();}});
  kit.update({x:-10,z:-70});assert.equal(calls,0);
  kit.update({x:1,z:90});await new Promise(r=>setImmediate(r));assert.equal(calls,1);
  assert.equal(kit.stats().state,success?'ready':'fallback');
  const root=group.children[0];assert.equal(root.children[0].visible,!success);
  if(!success)continue;
  const batch=root.children[1];
  assert.ok(kit.stats().meshes<=6&&kit.stats().triangles<=4500);
  assert.ok(batch.children.filter(m=>m.name.includes('Counter')).every(m=>m.isInstancedMesh&&m.count===2));
 }
});
