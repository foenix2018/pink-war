import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {loadAegisClinicKit,attachAegisClinic,CLINIC_BYTES} from '../dist/aegis-clinic-blender.js';
import {CLINIC_PARTITIONS} from '../dist/aegis-operations-art.js';
import {extendAegisLayout,createAegisExpansion} from '../dist/hideout-aegis.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';

test('Blender clinic has four reusable models and seven placements inside the actual room',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/clinique.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,CLINIC_BYTES);assert.ok(packed.length<90_000);
 const kit=await loadAegisClinicKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,4);
 const room=new T.Group(),art=attachAegisClinic(T,room,kit,new Map(),{low:true,partitions:CLINIC_PARTITIONS});
 const b=new T.Box3().setFromObject(room);const stats=art.stats();
 assert.equal(stats.assemblies,7);assert.equal(stats.batches,6);assert.ok(stats.triangles<15_000,JSON.stringify(stats));
 assert.ok(b.min.x>13.6&&b.max.x<26.2&&b.min.y>=0&&b.max.y<2.15&&b.min.z>-11.14&&b.max.z< -5.59,JSON.stringify(b));
 kit.dispose();art.dispose();
});
test('failed pack keeps the existing clinical stations and leaves the route open',()=>{
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 extendAegisLayout(l);
 const nav=createHideoutNavigation(l);
 assert.ok(nav.free(18.5,-5.7));assert.ok(nav.free(23.95,-8.1));
 assert.equal(l.colliders.filter(c=>c.kind==='AEGIS / lit médical').length,3);
 const prior=globalThis.document;
 const ctx=new Proxy({measureText:s=>({width:String(s).length*8}),
  createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},
 {get:(target,key)=>target[key]??(()=>{})});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{
  const old=createAegisExpansion(T,l,new Map(),{low:true,clinicKit:{mount(){throw Error('offline');}}});
  assert.equal(old.snapshot().clinicBlender,null);assert.equal(old.snapshot().operations.clinicalStations,3);
  assert.equal(old.root.children.filter(o=>o.name==='AEGIS / lit médical / équipement détaillé').length,3);
  old.dispose();
 }finally{if(prior===undefined)delete globalThis.document;else globalThis.document=prior;}
});
