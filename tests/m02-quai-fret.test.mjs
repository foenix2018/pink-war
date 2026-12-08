import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {M02_QUAI_FRET} from '../dist/m02-quai-fret-plan.js';
import {DOORS,ENCOUNTERS,INTERACTIONS,SUPPLIES,extensionObstacles} from '../dist/m02-extension-layout.js';
import {createM02QuaiFret} from '../dist/m02-blender-quai-fret.js';
const file=readFileSync(new URL('../dist/assets/m02-quai-fret.glb.gz',import.meta.url));
const raw=gunzipSync(file);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('freight fits its colliders and avoids the truck lane, encounters and final control',async()=>{
 const model=await load(),obstacles=extensionObstacles({open:DOORS.map(d=>d.id)});
 assert.deepEqual(INTERACTIONS.filter(p=>p.id==='commande-quai').map(p=>[p.x,p.z]),[[43,-84.6]]);
 for(const p of M02_QUAI_FRET){
  const o=obstacles.find(q=>q.dockLoad===p.name);assert.ok(o);
  assert.ok(!obstacles.some(b=>b!==o&&(b.y||0)<o.height&&overlap(o,b)));
  assert.ok(!overlap(o,{x:26,z:-88.5,hx:12,hz:.75}));
  assert.ok(![...SUPPLIES,...Object.values(ENCOUNTERS).flatMap(e=>e.units)].some(b=>overlap(o,{...b,hx:.8,hz:.8})));
  const a=new T.Box3().setFromObject(model.getObjectByName(p.name));
  assert.ok(a.min.x>=-o.hx&&a.max.x<=o.hx&&a.min.z>=-o.hz&&a.max.z<=o.hz&&a.min.y>=0&&a.max.y<=o.height,JSON.stringify({name:p.name,a}));
 }
 const jack=obstacles.find(o=>o.kind==='dock-jack');
 assert.equal(jack.shotParts.length,5,'weapon rays use the individual forks, pump and handle instead of the walking envelope');
});
test('freight switches from the fallback only once the entire Blender kit arrives',async()=>{
 assert.ok(file.byteLength<50000);
 for(const succeeds of [true,false]){
  const world=new T.Scene(),group=new T.Group();world.add(group);let calls=0;
  const kit=createM02QuaiFret(T,group,{load:async()=>{calls++;if(!succeeds)throw Error('offline');return load();}});
  const old=M02_QUAI_FRET.map(p=>{const mesh=new T.Group();group.add(mesh);kit.add({...p,dockLoad:p.name},mesh);return mesh;});
  kit.update({x:-10,z:-88});assert.equal(calls,0);
  kit.update({x:14,z:-88});await new Promise(r=>setImmediate(r));assert.equal(calls,1);
  assert.equal(kit.stats().state,succeeds?'ready':'fallback');
  assert.ok(old.every(o=>o.visible===!succeeds));
  if(succeeds)assert.ok(kit.stats().meshes===9&&kit.stats().triangles<3600);
 }
});
