import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {M02_QUAI_STOCK,M02_QUAI_CRANE} from '../dist/m02-quai-stock-plan.js';
import {DOORS,ENCOUNTERS,INTERACTIONS,SUPPLIES,ROOMS,extensionObstacles} from '../dist/m02-extension-layout.js';
import {createM02QuaiStock} from '../dist/m02-blender-quai-stock.js';
const file=readFileSync(new URL('../dist/assets/m02-quai-stock.glb.gz',import.meta.url));
const raw=gunzipSync(file);
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;

test('six loaded bays occupy the walls without crossing the convoy lane or its control',async()=>{
 const model=await load(),obstacles=extensionObstacles({open:DOORS.map(d=>d.id)});
 assert.equal(M02_QUAI_STOCK.length,6);
 const points=[...SUPPLIES,...INTERACTIONS,...Object.values(ENCOUNTERS).flatMap(e=>e.units)];
 for(const p of M02_QUAI_STOCK){
  const o=obstacles.find(q=>q.kind==='dock-storage'&&q.x===p.x&&q.z===p.z);
  assert.ok(o);
  assert.ok(!obstacles.some(b=>b!==o&&(b.y||0)<o.height&&overlap(o,b)));
  assert.ok(!overlap(o,{x:26,z:-88.5,hx:12,hz:1.75}));
  assert.ok(!points.some(b=>overlap(o,{...b,hx:b.form==='brute'||b.elite?1.05:.86,hz:b.form==='brute'||b.elite?1.05:.86})));
  const a=new T.Box3().setFromObject(model.getObjectByName(p.name)).applyMatrix4(new T.Matrix4().makeRotationY(p.yaw));
  assert.ok(a.min.x>=-o.hx&&a.max.x<=o.hx&&a.min.z>=-o.hz&&a.max.z<=o.hz&&a.min.y>=0&&a.max.y<=o.height,JSON.stringify({name:p.name,a}));
 }
 const dock=ROOMS.find(r=>r.id==='quai');
 const crane=new T.Box3().setFromObject(model.getObjectByName('Crane')).translate(new T.Vector3(M02_QUAI_CRANE.x,0,M02_QUAI_CRANE.z));
 assert.ok(crane.min.y>3.8&&crane.max.y<dock.ceiling,'hook stays above the parked truck and crane under ceiling');
 assert.ok(crane.min.z>=dock.z1-.11&&crane.max.z<=dock.z2+.11,'only the anchor plates reach the walls');
});
test('loaded racks are instanced and fall back without extra downloads away from the dock',async()=>{
 assert.ok(file.byteLength<68000);
 const M=Object.fromEntries(['steel','helixBlack','plate','dockSafety'].map(k=>[k,new T.MeshStandardMaterial()]));
 for(const succeeds of [true,false]){
  const world=new T.Scene(),group=new T.Group();world.add(group);let calls=0;
  const kit=createM02QuaiStock(T,group,M,{low:true,load:async()=>{calls++;if(!succeeds)throw Error('offline');return load();}});
  kit.update({x:-10,z:-88});assert.equal(calls,0);
  kit.update({x:14,z:-88});await new Promise(r=>setImmediate(r));assert.equal(calls,1);
  assert.equal(kit.stats().state,succeeds?'ready':'fallback');
  const root=group.children[0];assert.equal(root.children[0].visible,!succeeds);
  if(succeeds)assert.ok(kit.stats().meshes===9&&kit.stats().triangles<15000);
 }
});
