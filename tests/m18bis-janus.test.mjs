import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ARRIVAL,JANUS,canOccupy,moveArrival} from '../dist/m18bis-layout.js';

test('route from HELIX crosses the visible JANUS threshold and enters the room behind glass',()=>{
 let p=ARRIVAL;
 for(const [x,z] of [[.32,-30.8],[7.8,-30.8],[7.8,-38.7],[10.61,-38.7],[14.85,-42.9],[14.85,-47.1]]){
  p=moveArrival(p,x-p.x,z-p.z);assert.ok(Math.hypot(p.x-x,p.z-z)<.15,String([x,z,p.x,p.z]));
 }
 assert.ok(!canOccupy(JANUS.bench.x,JANUS.bench.z));
 assert.ok(!canOccupy(12.97,-44.69));
 assert.ok(canOccupy(14.85,-44.69));
 assert.ok(!canOccupy(3.21,JANUS.zFront));
});
test('new JANUS optical bench has independent and reproducible authored geometry',()=>{
 const glb=readFileSync(new URL('../dist/assets/m18bis/janus-optique.glb.gz',import.meta.url));
 assert.ok(glb.length<50000);const bytes=gunzipSync(glb);
 assert.equal(bytes.length,248924);assert.equal(bytes.subarray(0,4).toString(),'glTF');
 const doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
 assert.equal(doc.materials.length,7);
 assert.ok(doc.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+doc.accessors[p.indices].count/3,0)<5300);
});
