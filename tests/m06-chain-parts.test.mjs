import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {buildCollisions,createTraversal} from '../dist/m06-layout.js';
import {CHAIN_PARTS,m06ChainRackIndex} from '../dist/m06-chain-parts.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag){
 const file=readFileSync(dist('assets/m06/models/chain-parts'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
const colliders=buildCollisions().filter(o=>o.kind==='parts');
const art=readFileSync(dist('m06-art.js'),'utf8');
test('Exactly four storage replacements match existing authored colliders',()=>{
 assert.equal(colliders.length,4);
 assert.deepEqual(new Set(colliders.map(m06ChainRackIndex)),new Set([0,1,2,3]));
 assert.equal(m06ChainRackIndex({kind:'parts',x:49,z:34}),-1);
 assert.equal(m06ChainRackIndex({kind:'barrels',x:48,z:34}),-1);
 assert.equal(createTraversal().height(43,34),0);
});
test('Both variants have identical occupied envelopes within their own collision boxes',()=>{
 function envelopes({j,nodes}){
  const res=CHAIN_PARTS.map(()=>[[Infinity,Infinity,Infinity],[-Infinity,-Infinity,-Infinity]]);
  for(const n of nodes){
   const i=Number(n.name[4]),t=n.translation||[0,0,0];
   assert.ok(i>=0&&i<4&&!n.rotation&&!n.scale,n.name);
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=res[i][0],hi=res[i][1];
    for(let d=0;d<3;d++){lo[d]=Math.min(lo[d],a.min[d]+t[d]);hi[d]=Math.max(hi[d],a.max[d]+t[d]);}
   }
  }
  return res;
 }
 const aa=envelopes(full),bb=envelopes(small);
 assert.deepEqual(aa,bb);
 for(const o of colliders){
  const [lo,hi]=aa[m06ChainRackIndex(o)];
  assert.ok(lo[0]>=o.x-o.hx&&hi[0]<=o.x+o.hx);
  assert.ok(lo[2]>=o.z-o.hz&&hi[2]<=o.z+o.hz);
  assert.ok(lo[1]>=0&&lo[1]<.016&&hi[1]<=o.height);
 }
});
test('Compact model cuts bytes and triangles without dropping a rack or material class needed for its silhouette',()=>{
 assert.ok(small.tris<full.tris*.48);
 assert.ok(small.file.length<full.file.length*.44);
 assert.equal(small.nodes.length,20);
 for(let i=0;i<4;i++){
  const n=small.nodes.filter(n=>n.name.startsWith('Rack'+i+'_solid_'));
  assert.equal(n.length,5);
 }
 assert.equal(full.nodes.filter(n=>n.name.includes('_detail_')).length,8);
});
test('Old furniture remains available on missing GLB and never duplicates loaded racks',()=>{
 assert.ok(art.indexOf('chainPartsLoaded&&m06ChainRackIndex(o)>=0')<art.indexOf('FOUNDRY_OBJECT_EDITS.includes(o.kind)'));
 assert.match(art,/chainPartsLoaded=true/);
 assert.match(art,/chainParts=\{loaded:false\}/);
});
