import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createOutfitLockerArt,loadAegisLockerKit,LOCKERS_BYTES,OUTFIT_LOCKERS} from '../dist/aegis-outfit-lockers.js';

test('Blender outfit storage uses a compact wall and one repeated bin assembly',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/tenues.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,LOCKERS_BYTES);assert.ok(packed.length<48_000);
 const kit=await loadAegisLockerKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,2);
 kit.dispose();
});

test('Blender storage keeps the same displays, labels, and materials even on fallback',async()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/aegis-blender/tenues.glb.gz',import.meta.url)));
 const kit=await loadAegisLockerKit(async()=>new Uint8Array(raw));
 const prior=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
 try{
  const fallback=createOutfitLockerArt(T,new Map(),{low:true,lockerKit:{mount(){throw Error('offline');}}});
  const real=createOutfitLockerArt(T,new Map(),{low:true,lockerKit:kit});
  const a=real.snapshot(),b=fallback.snapshot();
  assert.deepEqual(a.blender,{assemblies:6,batches:5});assert.equal(b.blender,null);
  assert.deepEqual(a.displayed,OUTFIT_LOCKERS.categories);assert.deepEqual(a.displayed,b.displayed);
  assert.equal(a.cases,b.cases);assert.equal(a.dedicatedStation,b.dedicatedStation);
  assert.equal(a.draws,b.draws);assert.ok(a.triangles<9000,JSON.stringify(a));
  for (const art of [fallback,real]){
   art.root.position.set(0,0,0);art.root.rotation.set(0,0,0);
   const v=new T.Box3().setFromObject(art.root);
   assert.ok(v.min.x> -2.083&&v.max.x<2.083&&v.min.y>=0&&v.max.y<2.51&&v.min.z>-.35&&v.max.z<.355,JSON.stringify(v));
   art.dispose();
  }
 }finally{if(prior===undefined)delete globalThis.document;else globalThis.document=prior;kit.dispose();}
});
