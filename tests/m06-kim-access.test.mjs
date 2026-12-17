import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {FLOORS,INTERACTIONS,createTraversal} from '../dist/m06-layout.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag) {
 const file=readFileSync(dist('assets/m06/models/kim-access'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
const art=readFileSync(dist('m06-art.js'),'utf8');
test('The two slope halves meet a fixed flat landing, neither float nor extend through the wall',()=>{
 const ranges=[[-5,2],[-12,-5],[-18,-12]];
 for(const {nodes,j} of [full,small]){
  for(const n of nodes){
   const match=/^KimAccess([0-2])_(solid|detail)_/.exec(n.name);assert.ok(match,n.name);
   assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0],[z1,z2]=ranges[+match[1]];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=a.min.map((x,i)=>x+t[i]),hi=a.max.map((x,i)=>x+t[i]);
    assert.ok(lo[0]>=87.98&&hi[0]<=95.9&&lo[1]>=-.27&&hi[1]<8.5&&lo[2]>=z1-.05&&hi[2]<=z2+.05,n.name+' '+[lo,hi]);
   }
  }
  const decks=nodes.filter(n=>n.name.endsWith('_antiSkid'));
  assert.equal(decks.length,3);
  assert.ok(decks.filter(n=>n.name.startsWith('KimAccess2')).every(n=>j.meshes[n.mesh].primitives.every(p=>j.accessors[p.attributes.POSITION].max[1]+(n.translation?.[1]||0)<=6)));
 }
});
test('Climb, flat landing, bridge, and original Kim trigger keep their authored grades',()=>{
 const t=createTraversal();
 for(const [x,z,y] of [[90,2,0],[90,-5,3],[90,-12,6],[90,-14,6],[84,-15,6],[60,-15,6]])assert.equal(t.height(x,z,0,6),y);
 const k=INTERACTIONS.find(i=>i.id==='kim');assert.deepEqual([k.x,k.z,k.y],[60,-15,6]);
 assert.equal(FLOORS.find(f=>f.id==='palier-pont').z2,-12);
});
test('Compact model keeps its joints, handrails, luminaire and opt-in fallback',()=>{
 assert.ok(small.file.length<full.file.length*.5);
 assert.ok(small.tris<full.tris*.68);
 assert.equal(small.nodes.filter(n=>n.name.endsWith('ledWhite')).length,2);
 assert.match(art,/if\(kimAccessLoaded&&f.id==='rampe-pont'\)continue/);
 assert.match(art,/if\(kimAccessLoaded&&f.id==='palier-pont'\)continue/);
 assert.match(art,/kimAccess=\{loaded:false\}/);
});
