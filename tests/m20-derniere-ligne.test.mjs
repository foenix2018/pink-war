import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadDerniereLigne} from '../dist/m20-derniere-ligne.js';
test('The four fixture batches fit under the original eight housings',()=>{
 const b=readFileSync(new URL('../dist/assets/m20/derniere-ligne-luminaire.glb',import.meta.url));
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 assert.equal(j.meshes.length,4);assert.ok(b.length<700000);
 assert.ok(j.materials.some(m=>m.emissiveFactor?.some(x=>x>0)));
 for(const m of j.meshes)for(const p of m.primitives){
  let a=j.accessors[p.attributes.POSITION];
  assert.ok(a.min[0]>=-.82&&a.max[0]<=.82&&a.min[1]>=-.13&&a.max[1]<.10&&a.min[2]>=-.29&&a.max[2]<=.29,JSON.stringify(a));
 }
});
test('Stock luminaires stay visible when the new kit cannot be loaded',async()=>{
 const stock={visible:true};
 const kit=loadDerniereLigne({}, {}, [[0,0,0]],stock,{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.equal(stock.visible,true);
});
