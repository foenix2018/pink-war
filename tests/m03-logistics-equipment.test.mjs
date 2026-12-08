import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extraObstacles,RETENTION_MODULES} from '../dist/m03-layout.js';
import {PACKING_TABLE,yardLuminaires} from '../dist/m03-logistics-plan.js';
import {createM03LogisticsEquipment} from '../dist/m03-logistics-equipment.js';

const path=new URL('../dist/assets/m03-logistique-equipements.glb.gz',import.meta.url);
const mats=()=>Object.fromEntries(['steel','wood','dark','lamp'].map(k=>[k,new T.MeshStandardMaterial()]));
const settle=async()=>{await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));};
const load=async()=>{const b=gunzipSync(readFileSync(path));return (await new GLTFLoader().parseAsync(Uint8Array.from(b).buffer,'')).scene;};

test('packing station preserves the inherited footprint with open space underneath',()=>{
 const o=extraObstacles().find(p=>p.look==='depot-packing');
 assert.deepEqual([o.x,o.z,o.hx,o.hz,o.height],[27,-22,.8,.8,1.1]);
 assert.equal(extraObstacles().filter(p=>p.look==='depot-crate').length,3);
 assert.equal(o.shotParts.length,7);
 assert.ok(o.shotParts.every(p=>Math.abs(p.x-o.x)+p.hx<=o.hx&&Math.abs(p.z-o.z)+p.hz<=o.hz));
 assert.ok(!o.shotParts.some(p=>Math.abs(p.x-o.x)<p.hx&&Math.abs(p.z-o.z)<p.hz&&p.y<.55&&p.y+p.height>.55));
 assert.ok(o.shotParts.some(p=>Math.abs(p.x-o.x)<p.hx&&Math.abs(p.z-o.z)<p.hz&&p.y<.84&&p.y+p.height>.84));
});

test('one compressed local asset, two fixture types, no startup transfer',async()=>{
 assert.ok(readFileSync(path).length<24000);
 const root=new T.Group();let loads=0;
 const kit=createM03LogisticsEquipment(T,root,mats(),RETENTION_MODULES,{low:true,load:async()=>{loads++;return load();}});
 kit.update({x:-6,z:46});assert.equal(loads,0);assert.equal(kit.stats().state,'idle');
 kit.update({x:26,z:-15});
 for(let i=0;i<30&&kit.stats().state==='loading';i++)await settle();
 assert.equal(loads,1);
 assert.equal(kit.stats().state,'ready');
 assert.ok(kit.stats().triangles>1284&&kit.stats().triangles<2200);
 assert.equal(kit.stats().meshes,11);
 assert.equal(kit.stats().sites,3);
 const installed=root.getObjectByName('Logistique / équipements Blender');
 const table=new T.Box3().setFromObject(installed.children[0]);
 assert.ok(table.min.x>=PACKING_TABLE.x-.8&&table.max.x<=PACKING_TABLE.x+.8);
 assert.ok(table.min.z>=PACKING_TABLE.z-.8&&table.max.z<=PACKING_TABLE.z+.8);
 assert.ok(table.max.y<1.10);
 for(const [i,s] of yardLuminaires(RETENTION_MODULES).entries()){
  const b=new T.Box3().setFromObject(installed.children[i+1]);
  assert.ok(b.min.y>2.43&&b.max.y<2.9&&b.min.z>=s.z-.02&&b.max.z<s.z+.40);
 }
});

test('a failed download keeps both table and yard lighting, with no retry each frame',async()=>{
 const root=new T.Group();let attempts=0;
 const kit=createM03LogisticsEquipment(T,root,mats(),RETENTION_MODULES,{load:async()=>{attempts++;throw new Error('offline');}});
 kit.update({x:64,z:66});await settle();kit.update({x:64,z:66});
 assert.deepEqual(kit.stats(),{state:'fallback',triangles:0,meshes:0,sites:3});
 assert.equal(attempts,1);
 assert.equal(root.children[0].children[0].children.length,3);
});
