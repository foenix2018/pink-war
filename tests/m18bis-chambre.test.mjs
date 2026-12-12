import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {BUNKER,CHAMBRE,canOccupy,chamberPanes,moveArrival} from '../dist/m18bis-layout.js';

test('chamber is physically connected to bunker and both glazed annexes have walk-in access',()=>{
 let p={x:BUNKER.x,z:-99.4};
 for(const [x,z] of [[10.45,-105.65],[10.45,-109.39],[14.78,-109.39],[10.45,-109.39],[10.45,-114.74],[14.84,-114.74],[10.45,-114.74],[10.45,-99.4]]){
  p=moveArrival(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,String([x,z,p.x,p.z]));
 }
 for(const a of CHAMBRE.annexes){
  assert.ok(canOccupy(a.frontX,a.doorZ));
  assert.ok(chamberPanes(a).every(p=>!canOccupy(p.x,p.z)));
 }
 assert.ok(!canOccupy(CHAMBRE.bed.x,CHAMBRE.bed.z));
 assert.ok(!canOccupy(CHAMBRE.desk.x,CHAMBRE.desk.z));
 assert.ok(canOccupy(6.03,CHAMBRE.zBack));
 assert.ok(!canOccupy(10,CHAMBRE.zBack));
});
test('researcher cot is an independent Blender model with the blanket mesh',()=>{
 const f=readFileSync(new URL('../dist/assets/m18bis/chambre-lit.glb.gz',import.meta.url));
 assert.ok(f.length<85000);
 const bytes=gunzipSync(f);assert.equal(bytes.length,178124);
 const data=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 assert.equal(data.materials.length,7);
 assert.ok(data.materials.some(m=>m.name==='toile'));
 assert.ok(data.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+data.accessors[p.indices].count/3,0)<10000);
});
