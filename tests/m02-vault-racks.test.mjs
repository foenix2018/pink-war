import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {M02_VAULT_RACKS,M02_VAULT_ROW_X} from '../dist/m02-vault-rack-plan.js';
import {DOORS,ROOMS,ENCOUNTERS,INTERACTIONS,SUPPLIES,extensionObstacles} from '../dist/m02-extension-layout.js';
import {createM02VaultRacks} from '../dist/m02-blender-vault-racks.js';

const file=readFileSync(new URL('../dist/assets/m02-coffre-baies.glb.gz',import.meta.url));
const raw=gunzipSync(file);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('24 cabinets fit the vault and leave three maintenance aisles, supplies and the terminal clear',async()=>{
 const model=await load(),obstacles=extensionObstacles({open:DOORS.map(d=>d.id)});
 const room=ROOMS.find(r=>r.id==='coffre'),shelves=obstacles.filter(o=>o.kind==='vault-rack');
 const register=INTERACTIONS.find(i=>i.id==='manifeste');
 assert.equal(shelves.length,24);
 assert.ok(M02_VAULT_ROW_X.slice(1).every((x,i)=>x-M02_VAULT_ROW_X[i]-.91>=2.6));
 for(const p of M02_VAULT_RACKS){
  const o=shelves.find(s=>s.vaultRow===p.row&&s.vaultColumn===p.column);assert.ok(o&&o.x===p.x&&o.z===p.z);
  assert.ok(o.z-o.hz>room.z1+1.9&&o.z+o.hz<room.z2-3.9);
  assert.ok(!obstacles.some(b=>b!==o&&(b.y||0)<o.height&&overlap(o,b)));
  assert.ok(!ENCOUNTERS.coffre.units.some(b=>overlap(o,{...b,hx:.8,hz:.8})));
  assert.ok(![register,...SUPPLIES].some(b=>overlap(o,{...b,hx:1.04,hz:1.04})));
  const modelBounds=new T.Box3().setFromObject(model.getObjectByName(p.model)).applyMatrix4(new T.Matrix4().makeRotationY(p.yaw));
  assert.ok(modelBounds.min.x>=-o.hx&&modelBounds.max.x<=o.hx&&modelBounds.min.z>=-o.hz&&modelBounds.max.z<=o.hz&&modelBounds.min.y>=0&&modelBounds.max.y<=o.height,JSON.stringify(modelBounds));
 }
 assert.deepEqual([register.x,register.z],[-18.6,-86.4]);
});
test('all cabinets share one compressed payload and local instanced fallback',async()=>{
 assert.ok(file.byteLength<30000);
 const M=Object.fromEntries(['steel','helixBlack','helixRed','blue'].map(k=>[k,new T.MeshStandardMaterial()]));
 for(const succeeds of [true,false]){
  const world=new T.Scene(),group=new T.Group();world.add(group);let calls=0;
  const kit=createM02VaultRacks(T,group,M,{low:true,load:async()=>{calls++;if(!succeeds)throw Error('offline');return load();}});
  kit.update({x:1,z:90});assert.equal(calls,0);
  kit.update({x:-10,z:-88});await new Promise(r=>setImmediate(r));assert.equal(calls,1);
  assert.equal(kit.stats().state,succeeds?'ready':'fallback');
  const root=group.children[0];assert.equal(root.children[0].visible,!succeeds);
  if(succeeds)assert.ok(kit.stats().meshes===6&&kit.stats().triangles<26000);
 }
});
