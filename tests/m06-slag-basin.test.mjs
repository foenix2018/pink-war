import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {buildCollisions} from '../dist/m06-layout.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag) {
 const file=readFileSync(dist('assets/m06/models/slag-basin'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
test('Basin from Blender is grounded within the unchanged authored collider',()=>{
 const f=buildCollisions().find(o=>o.kind==='slag'&&o.x===28&&o.z===4);
 assert.deepEqual([f.hx,f.hz,f.height],[4,3,1.4]);
 for(const {nodes,j} of [full,small]){
  const materials=new Set();
  for(const n of nodes){
   assert.match(n.name,/^SlagBasin0_(solid|detail)_/);assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=a.min.map((x,i)=>x+t[i]),hi=a.max.map((x,i)=>x+t[i]);
    assert.ok(lo[0]>=24-.002&&hi[0]<=32.002&&lo[1]>=-.001&&hi[1]<=1.402&&lo[2]>=.998&&hi[2]<=7.002,n.name+' '+[lo,hi]);
    materials.add(j.materials[p.material].name);
   }
  }
  for(const m of ['concrete','steel','refractory','soot','moltenHot'])assert.ok(materials.has(m),m);
 }
});
test('Compact profile preserves embers with less transferred geometry; fallback is the old box',()=>{
 assert.ok(small.file.length<full.file.length*.4);
 assert.ok(small.tris<full.tris*.4);
 const art=readFileSync(dist('m06-art.js'),'utf8');
 assert.match(art,/case 'slag': if\(slagBasinLoaded&&o.x===28&&o.z===4\)break;box\(M.soot/);
 assert.match(art,/stats\.slagBasin=\{loaded:false\}/);
});
