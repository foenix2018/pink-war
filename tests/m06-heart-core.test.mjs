import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createTraversal,INTERACTIONS} from '../dist/m06-layout.js';
import {m06GroundSurface,finishM06Floors} from '../dist/m06-floor-finish.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag) {
 const file=readFileSync(dist('assets/m06/models/heart-core'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
test('Column is contained in the original collision volume; floor is flush outside it',()=>{
 for(const {nodes,j} of [full,small]){
  const installed=new Set();
  for(const n of nodes){
   assert.match(n.name,/^HeartCore[01]_(solid|detail)_/);const section=Number(n.name[9]);installed.add(section);
   assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=a.min.map((x,i)=>x+t[i]),hi=a.max.map((x,i)=>x+t[i]);
    if(section){
     assert.ok(lo[0]>=-5.002&&hi[0]<=5.002&&lo[1]>=-.010&&hi[1]<=14&&lo[2]>=-75.002&&hi[2]<=-64.998,n.name+' '+[lo,hi]);
    }else{
     assert.ok(lo[2]>=-61.124&&hi[2]<=-42.626&&lo[1]>=-.015&&hi[1]<=.05,n.name+' '+[lo,hi]);
    }
   }
  }
  assert.equal(installed.size,2);
 }
 const terminal=INTERACTIONS.find(i=>i.id==='noyau');assert.deepEqual([terminal.x,terminal.z,terminal.log],[0,-61.4,'journal-n08']);
 assert.equal(createTraversal().height(4,-55,0,6),0);
 assert.equal(m06GroundSurface({x:4,z:-55,elevation:0}),'concrete');
});
test('Both independent GLB fallbacks restore exactly their original strip',()=>{
 const M=new Proxy({},{get:(_,p)=>p});
 for(const [heartLane,heartCore,want] of [[false,false,[-61.1,-24.28]],[true,false,[-61.1,-42.60]],[false,true,[-42.60,-24.28]],[true,true,null]]){
  const out=[];finishM06Floors({M,floorRect:(...a)=>out.push(a),piece:()=>{},low:true,heartLane,heartCore});
  const rect=out.find(p=>p[0]==='wornFloor'&&p[1]===-8.8&&p[2]===8.8);
  assert.deepEqual(rect?.slice(3,5)??null,want);
 }
});
test('Compact keeps two sections, and eleven original cable paths share a static draw batch',()=>{
 assert.ok(small.file.length<full.file.length*.65);
 assert.ok(small.tris<full.tris*.65);
 const source=readFileSync(dist('m06-dressing.js'),'utf8'),art=readFileSync(dist('m06-art.js'),'utf8');
 assert.match(source,/overhead\.add\(tube,cableMat,null,false\)/);
 assert.match(source,/stats\.coreCables=\{spans:11,batches:loomBatches\}/);
 assert.match(art,/if\(!heartCoreLoaded\)\{[\s\S]+const eye = new T.Mesh/);
 assert.match(art,/stats\.heartCore=\{loaded:false\}/);
});
