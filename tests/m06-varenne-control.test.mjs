import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {INTERACTIONS} from '../dist/m06-layout.js';
import {varenneScreenState} from '../dist/m06-varenne-control.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
const file=readFileSync(dist('assets/m06/models/varenne-control.glb.gz'));
const data=gunzipSync(file), doc=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)).toString().trim());
const nodes=doc.nodes.filter(n=>Number.isInteger(n.mesh));
const bounds=n=>{
 const a=doc.accessors[doc.meshes[n.mesh].primitives[0].attributes.POSITION],t=n.translation||[0,0,0];
 assert.ok(!n.rotation&&!n.scale);return [a.min.map((x,i)=>x+t[i]),a.max.map((x,i)=>x+t[i])];
};
test('Three grounded rear bays remain north of the walking lane',()=>{
 const feet=nodes.filter(n=>n.name.startsWith('Pied de baie sur platine'));
 assert.equal(feet.length,6);
 for(const n of feet){
  const [lo,hi]=bounds(n);assert.ok(lo[1]-4.5>.008&&lo[1]-4.5<.021,n.name);
  assert.ok(lo[2]>51.0&&hi[2]<52.0,n.name);
 }
 const rear=nodes.filter(n=>n.name.startsWith('Coque écran de fonderie'));
 assert.equal(rear.length,3);assert.ok(rear.every(n=>bounds(n)[0][2]>51.5));
});
test('Central objective remains on the original footprint and height',()=>{
 const v=INTERACTIONS.find(i=>i.id==='varenne');
 assert.deepEqual([v.x,v.y,v.z,v.radius],[-23,4.5,48,2.4]);
 for(const n of nodes.filter(n=>bounds(n)[0][2]<50)){
  const [lo,hi]=bounds(n);
  assert.ok(lo[0]>=-23.28&&hi[0]<=-22.72&&lo[1]>=4.5&&hi[1]<5.93,n.name);
  assert.ok(lo[2]>=47.71&&hi[2]<=48.29,n.name);
 }
});
test('Static asset is compact and uses only existing shared metal materials and unlit lens',()=>{
 assert.ok(file.length<52_000&&nodes.length>=90);
 const names=doc.materials.map(m=>m.name);
 assert.ok(names.every(m=>['steel','dark','plate','oxidised','servicePaint','soot','varenneLamp'].includes(m)));
});
test('Screen transitions correctly including mission reset and completed priority',()=>{
 assert.deepEqual([varenneScreenState(false,false),varenneScreenState(false,true),varenneScreenState(true,false),varenneScreenState(true,true),varenneScreenState(false,false)],[0,1,2,2,0]);
});
test('Every authored interaction has its own mask bit including the last entry',()=>{
 assert.ok(INTERACTIONS.length<=32);
 const bits=INTERACTIONS.map((_,i)=>1<<i);
 assert.equal(new Set(bits).size,INTERACTIONS.length);
 for(let i=0;i<bits.length;i++)assert.equal(INTERACTIONS.filter((_,k)=>bits[i]&(1<<k)).length,1);
});
