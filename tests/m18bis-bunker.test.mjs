import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ARCHIVES,BUNKER,canOccupy,moveArrival} from '../dist/m18bis-layout.js';

test('Archives door gives a real continuous path into the bunker with solid cabinetry',()=>{
 let p={x:ARCHIVES.x,z:-73.4};
 for(const [x,z] of [[10.45,-79.75],[10.45,-86.40],[9.85,-96.8],[10.45,-100.25],[10.45,-87.50],[10.45,-75.5]]){
  p=moveArrival(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,String([x,z,p.x,p.z]));
 }
 assert.ok(BUNKER.cells.every(p=>!canOccupy(p.x,p.z)));
 assert.ok(canOccupy(8.49,-93.41));assert.ok(canOccupy(BUNKER.x,BUNKER.zBack));assert.ok(!canOccupy(BUNKER.x-3,BUNKER.zBack));
 assert.ok(!canOccupy(BUNKER.bench.x,BUNKER.bench.z));
 assert.ok(!canOccupy(BUNKER.xLeft,-83.58));
});
test('authored Blender bench uses seven material groups and remains compact',()=>{
 const f=readFileSync(new URL('../dist/assets/m18bis/bunker-etabli.glb.gz',import.meta.url));
 assert.ok(f.length<62000);
 const bytes=gunzipSync(f);assert.equal(bytes.length,433452);
 const data=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 assert.equal(data.materials.length,7);
 assert.ok(data.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+data.accessors[p.indices].count/3,0)<10000);
});
