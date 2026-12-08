import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCanteenArt,loadAegisCanteenKit,CANTEEN_BYTES,KITCHEN_UNITS} from '../dist/aegis-canteen-art.js';
import {CANTEEN_COUNTER} from '../dist/aegis-canteen-service.js';

const file=readFileSync(new URL('../dist/assets/aegis-blender/refectoire.glb.gz',import.meta.url));
test('compact Blender canteen includes a reusable counter, recessed wash unit and dining table',async()=>{
 const raw=gunzipSync(file);assert.equal(raw.length,CANTEEN_BYTES);assert.ok(file.length<56_000);
 const kit=await loadAegisCanteenKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,3);
 assert.deepEqual(KITCHEN_UNITS.map(([x])=>x),[13.32,15.51,18.54,21.5,23.53]);
 kit.dispose();
});

test('both canteen modes preserve the same service position, displays and rotating menu',async()=>{
 const kit=await loadAegisCanteenKit(async()=>new Uint8Array(gunzipSync(file)));
 const prior=globalThis.document;globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
 try{
  const fallback=createCanteenArt(T,new Map(),-4.6,{low:true,canteenKit:{mount(){throw Error('offline');}}});
  const real=createCanteenArt(T,new Map(),-4.6,{low:true,canteenKit:kit});
  const a=real.snapshot(),b=fallback.snapshot();
  assert.equal(a.kitchenBlender.assemblies,5);assert.equal(b.kitchenBlender,null);
  assert.equal(a.hotPositions,b.hotPositions);assert.equal(a.washBasins,b.washBasins);
  assert.equal(a.trayReturn,b.trayReturn);assert.equal(a.dish,b.dish);
  assert.ok(a.draws<=b.draws);assert.ok(a.triangles<15_000,JSON.stringify(a));
  for (const art of [fallback,real]){
   assert.deepEqual(art.root.position.toArray(),[0,-4.6,CANTEEN_COUNTER.z]);
   art.update('accueil');assert.equal(art.snapshot().dish,'Bouillon chaud et pain');
   art.update('veille');assert.equal(art.snapshot().phase,'veille');art.dispose();
  }
 }finally{if(prior===undefined)delete globalThis.document;else globalThis.document=prior;kit.dispose();}
});
