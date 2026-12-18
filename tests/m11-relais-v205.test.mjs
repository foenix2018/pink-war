import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {INTERACTIONS,buildCollisions} from '../dist/m11-layout.js';
const inspect=compact=>{
 const f=new URL('../dist/assets/m11/refit205/relais-a-v205'+(compact?'-compact':'')+'.glb.gz',import.meta.url),zip=readFileSync(f),raw=gunzipSync(zip);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12))),p=j.meshes.flatMap(m=>m.primitives).map(p=>({surface:j.materials[p.material].name,points:j.accessors[p.attributes.POSITION],tri:j.accessors[p.indices].count/3}));
 return {size:zip.length,p,count:p.reduce((s,v)=>s+v.tri,0)};
};
test('Relais A compact conserves the detailed silhouette in six batches',()=>{
 const s=inspect(false),p=inspect(true);
 assert.equal(p.p.length,6);
 assert.deepEqual(p.p.map(v=>v.surface),s.p.map(v=>v.surface));
 assert.ok(p.count<s.count*.72&&p.size<18_000);
});
test('Relais A new art is within existing emplacement except flush junction plate',()=>{
 const p=inspect(true);
 for(const {points:{min,max}} of p.p){
  assert.ok(min[0]>=-11&&max[0]<=-5);
  assert.ok(min[1]>=25&&max[1]<=32);
  assert.ok(min[2]>=-54&&max[2]<=-47.86);
 }
 const col=buildCollisions().find(x=>x.kind==='relay'&&x.x===-8);
 assert.deepEqual([col.x,col.y,col.z,col.hx,col.hz,col.height],[-8,25,-51,3,3,7]);
 const it=INTERACTIONS.find(x=>x.id==='relais-a');
 assert.deepEqual([it.x,it.y,it.radius],[-8,25,1.15]); assert.ok(Math.abs(it.z+47.02)<1e-8);
});
