import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag) {
 const file=readFileSync(dist('assets/m06/models/crane-trolley'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
test('Trolley stays above the hall with the original rail and hanger geometry',()=>{
 for(const {nodes,j} of [full,small]){
  for(const n of nodes){
   assert.match(n.name,/^CraneTrolley0_(solid|detail)_/);
   assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=a.min.map((x,i)=>x+t[i]),hi=a.max.map((x,i)=>x+t[i]);
    assert.ok(lo[0]>=14.39&&hi[0]<=17.61&&lo[1]>=10.73&&hi[1]<=11.69&&lo[2]>=20.12&&hi[2]<=23.88,n.name+' '+[lo,hi]);
   }
  }
 }
 const art=readFileSync(dist('m06-art.js'),'utf8');
 assert.match(art,/hoist.position.set\(16,10.75,22\)/);
 assert.match(art,/bucket.position.y=-3.0/);
 assert.match(art,/bucket.rotation.z=craneMotion\.parked\?0:Math.sin\(t\*\.32\)\*\.025/);
 assert.match(art,/target=craneMotion\.parked\?14:0/);assert.match(art,/craneMotion\.hoist\.position\.x=16\+craneMotion\.x/);
 assert.match(art,/if\(!craneTrolleyLoaded\)\{piece\(M.yellow,16,11.1,22/);
});
test('Compact profile retains colours and wheel geometry using fewer vertices and bytes',()=>{
 assert.ok(small.file.length<full.file.length*.65);
 assert.ok(small.tris<full.tris*.65);
 for(const m of ['steel','pressPaint','dark','ledYellow','grease'])assert.ok(small.j.materials.some(v=>v.name===m));
});
