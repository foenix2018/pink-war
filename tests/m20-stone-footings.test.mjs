import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {loadStoneFootings} from '../dist/m20-stone-footings.js';
test('The schist only dresses the stock footing, without a new floor or obstacle',()=>{
 const b=read(new URL('../dist/assets/m20/veille-soubassements.glb',import.meta.url));
 const len=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+len));
 assert.equal(j.meshes.length,1);const p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION],n=j.accessors[p.attributes.NORMAL],v=j.bufferViews[a.bufferView],nv=j.bufferViews[n.bufferView];
 assert.ok(a.min[0]>-6.49&&a.max[0]<6.49&&a.min[1]>.010&&a.max[1]<.380&&a.min[2]>.297&&a.max[2]<.353);
 const start=28+len+v.byteOffset+(a.byteOffset??0), normal=28+len+nv.byteOffset+(n.byteOffset??0);
 let face=0;
 for(let i=0;i<a.count;i++){if(b.readFloatLE(start+i*12+8)>.335&&b.readFloatLE(normal+i*12+8)>.88)face++;}
 assert.ok(face>100);assert.ok(b.length<300000);
});
test('Stock base stays intact if the trim cannot be loaded',async()=>{
 const kit=loadStoneFootings({}, {add(){assert.fail('never mounts');}},[],{loadAsync:()=>Promise.reject(Error('offline'))});
 assert.equal(await kit.ready,false); assert.equal(kit.count(),0); kit.dispose();
});
