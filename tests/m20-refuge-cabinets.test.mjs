import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isRefugeCabinet,loadRefugeCabinets} from '../dist/m20-refuge-cabinets.js';
const source=readFileSync(new URL('../dist/m20-layout.js',import.meta.url),'utf8');
test('Only two proven utility cabinets are targeted',()=>{
 const fixtures=JSON.parse(source.match(/export const FIXTURES=(\[[^\n]+?\]);/)[1]);
 assert.deepEqual(fixtures.filter(isRefugeCabinet).map(p=>[p.id,p.x,p.y,p.z,p.w,p.h,p.d]),[
 ['detail-0-2',-148,12,126,3.3,2.5,2.7],['detail-0-5',-129,12,110,3.3,2.5,2.7]
 ]);
});
test('GLB fits the original cabinet enclosure',()=>{
 const b=readFileSync(new URL('../dist/assets/m20/refuge-armoires.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 assert.ok(j.meshes.length<=7);assert.ok(b.length<700000);
 assert.ok(j.materials.some(m=>m.normalTexture&&m.pbrMetallicRoughness.baseColorTexture));
 for(const m of j.meshes)for(const p of m.primitives){
  let a=j.accessors[p.attributes.POSITION];
  assert.ok(a.min[0]>=-1.651&&a.max[0]<=1.651&&a.min[1]>=-.001&&a.max[1]<=2.501&&a.min[2]>=-1.351&&a.max[2]<=1.351,JSON.stringify(a));
 }
});
test('Stock cabinets are kept if the Blender asset is unavailable',async()=>{
 const stock={visible:true};
 const kit=loadRefugeCabinets({}, {}, [[-148,12,126],[-129,12,110]],stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.equal(stock.visible,true);
});
