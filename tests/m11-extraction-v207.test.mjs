import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
function pack(compact){
 const z=readFileSync(new URL('../dist/assets/m11/refit207/jonction-aegis-v207'+(compact?'-compact':'')+'.glb.gz',import.meta.url)),raw=gunzipSync(z);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12))),p=j.meshes.flatMap(m=>m.primitives).map(p=>({surface:j.materials[p.material].name,points:j.accessors[p.attributes.POSITION],tri:j.accessors[p.indices].count/3}));
 return {size:z.length,p,count:p.reduce((s,v)=>s+v.tri,0)};
}
test('Les deux GLB conservent la même palette sans déborder sur le quai',()=>{
 const s=pack(false),p=pack(true);assert.ok(p.count<s.count*.61&&p.size<55_000);
 assert.equal(p.p.length,6);assert.deepEqual(p.p.map(v=>v.surface),s.p.map(v=>v.surface));
 for(const k of p.p){const {min,max}=k.points;assert.ok(min[0]>98&&max[0]<116,[min,max]);assert.ok(min[1]>24.47&&max[1]<33.2,[min,max]);assert.ok(min[2]>-64&&max[2]<-39,[min,max]);}
});
