import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {INTERACTIONS,createTraversal} from '../dist/m06-layout.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag) {
 const file=readFileSync(dist('assets/m06/models/kim-cab'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
const art=readFileSync(dist('m06-art.js'),'utf8'),cab=readFileSync(dist('m06-kim-cab.js'),'utf8');
test('Cab and controls keep their installed envelope; the desk does not enter the access lane',()=>{
 for(const {nodes,j} of [full,small]){
  for(const n of nodes){
   assert.match(n.name,/^KimCab[01]_(solid|detail)_/);
   assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=a.min.map((x,i)=>x+t[i]),hi=a.max.map((x,i)=>x+t[i]);
    assert.ok(lo[0]>=56-.002&&hi[0]<=64+.002&&lo[1]>=6-.002&&hi[1]<=8.71&&lo[2]>=-18.002&&hi[2]<=-15.19,n.name+' '+[lo,hi]);
    if(n.name.startsWith('KimCab1'))assert.ok(hi[2]<=-17.18,n.name);
   }
  }
  assert.equal(nodes.filter(n=>n.name.endsWith('kimGlass')).length,1);
 }
 const k=INTERACTIONS.find(i=>i.id==='kim');assert.deepEqual([k.x,k.z,k.y],[60,-15,6]);
 assert.equal(createTraversal().height(60,-15,0,6),6);
});
test('Both variants have glazing and lit hardware, without changing source counts or fallback',()=>{
 assert.ok(small.file.length<full.file.length*.5);
 assert.ok(small.tris<full.tris*.6);
 assert.ok(small.nodes.some(n=>n.name.endsWith('ledWhite')));
 assert.match(cab,/transparent:true,opacity:\.27,depthWrite:false/);
 assert.match(cab,/MeshPhysicalMaterial/);
 assert.match(art,/if\(!kimCab\)/);
 assert.match(art,/kimCab=\{loaded:false\}/);
 assert.match(art,/it.id==='kim'&&kimCab\?kimCab.station/);
 assert.match(cab,/if\(stats.state===next\)return;[\s\S]+texture.needsUpdate=true/);
});
