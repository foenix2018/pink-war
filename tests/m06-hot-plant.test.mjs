import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {paintMolten} from '../dist/m06-molten-look.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag) {
 const file=readFileSync(dist('assets/m06/models/hot-plant'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
test('Both ladles and three assembly stages respect their existing envelopes',()=>{
 for(const {nodes,j} of [full,small]){
  const installed=new Set();
  for(const n of nodes){
   assert.match(n.name,/^HotPlant[0-3]_(solid|detail)_/);const section=Number(n.name[8]);installed.add(section);
   assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=a.min.map((x,i)=>x+t[i]),hi=a.max.map((x,i)=>x+t[i]);
    if(section===0){
     assert.ok(lo[0]>=7.59&&hi[0]<=26.41&&lo[1]>=-.001&&hi[1]<=3.60&&lo[2]>=13.59&&hi[2]<=38.41,n.name+' '+[lo,hi]);
    }else{
     assert.ok(lo[0]>=-1.6&&hi[0]<=1.60&&lo[1]>=-.01&&hi[1]<=3.3&&lo[2]>=-.65&&hi[2]<=.65,n.name+' '+[lo,hi]);
    }
   }
  }
  assert.equal(installed.size,4);
 }
 assert.ok(small.file.length<full.file.length*.85);
 assert.ok(small.tris<full.tris*.85);
});
test('Metal temperature artwork has variable opaque hot centres and cooler edges, deterministically',()=>{
 const make=(k)=>{
  let data;
  paintMolten({createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),putImageData:r=>{data=r.data}},96,96,k);
  return data;
 };
 const strip=make('strip'),bowl=make('bowl');
 assert.deepEqual(strip,make('strip'));assert.notDeepEqual(strip,bowl);
 for(const a of [strip,bowl]){
  let hot=0,edge=0,n=0;
  for(let y=31;y<66;y++)for(let x=31;x<66;x++){
   hot+=a[(y*96+x)*4];edge+=a[(y*96+(x-30)%5)*4];n++;
  }
  assert.ok(hot/n>190);assert.ok(edge/n<130);
  for(let i=3;i<a.length;i+=4)assert.equal(a[i],255);
 }
});
test('Loader shares geometry between chassis copies; animation and the old assets fall back independently',()=>{
 const src=readFileSync(dist('m06-hot-plant.js'),'utf8'),art=readFileSync(dist('m06-art.js'),'utf8');
 assert.match(src,/groups\[stage\+1\]\.g\.clone\(true\)/);
 assert.match(art,/stats\.hotPlant=\{loaded:false\}/);
 assert.match(art,/hotPlant\.attachChassis\(g,stage\)[\s\S]{0,148}assembly\.cradle\(g\)/);
 assert.match(art,/c\.g\.position\.z=assemblyMotion\(c\.g\.position\.z,dt\*line\.transport,true\)/);
});
