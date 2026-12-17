import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createTraversal} from '../dist/m06-layout.js';
import {m06GroundSurface,finishM06Floors} from '../dist/m06-floor-finish.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag) {
 const file=readFileSync(dist('assets/m06/models/heart-lane'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
const centres=[[0,0],[0,-36],[-22,-40],[22,-44]];
test('Casing details stay inside the three existing collision volumes; main path stays flush',()=>{
 for(const {nodes,j} of [full,small]){
  const installed=new Set();
  for(const n of nodes){
   assert.match(n.name,/^HeartLane[0-3]_(solid|detail)_/);const section=Number(n.name[9]);installed.add(section);
   assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=a.min.map((x,i)=>x+t[i]),hi=a.max.map((x,i)=>x+t[i]);
    if(section){
     const [x,z]=centres[section];
     assert.ok(lo[0]>=x-2.002&&hi[0]<=x+2.002&&lo[1]>=-.001&&hi[1]<=1.602&&lo[2]>=z-1.202&&hi[2]<=z+1.202,n.name+' '+[lo,hi]);
    }else{
     assert.ok(lo[2]>=-42.609&&hi[2]<=-23.578&&lo[1]>=-.015&&hi[1]<=.05,n.name+' '+[lo,hi]);
    }
   }
  }
  assert.equal(installed.size,4);
 }
 assert.equal(createTraversal().height(4,-33,0,6),0);
 assert.equal(m06GroundSurface({x:4,z:-33,elevation:0}),'concrete');
});
test('Original concrete foley remains; original inlay is shortened only when the model is loaded',()=>{
 const M=new Proxy({},{get:(_,p)=>p}),base=[],replacement=[];
 for(const [out,heartLane] of [[base,false],[replacement,true]])finishM06Floors({M,floorRect:(...a)=>out.push(a),piece:()=>{},low:true,heartLane});
 assert.ok(base.some(p=>p[0]==='wornFloor'&&p[3]===-61.1&&p[4]===-24.28));
 assert.ok(replacement.some(p=>p[0]==='wornFloor'&&p[3]===-61.1&&p[4]===-42.60));
 assert.ok(!replacement.some(p=>p[0]==='wornFloor'&&p[3]===-61.1&&p[4]===-24.28));
});
test('Compact assets reduce geometry and transfer size without removing the four sections',()=>{
 assert.ok(small.file.length<full.file.length*.5);
 assert.ok(small.tris<full.tris*.6);
});
test('Blender casings replace originals before the room-object batch, and idle opacity writes are skipped',()=>{
 const art=readFileSync(dist('m06-art.js'),'utf8'),dress=art.slice(art.indexOf('function dress(o)'),art.indexOf('switch (o.kind)',art.indexOf('function dress(o)')));
 const swap=dress.indexOf("o.kind==='mould-block'&&heartLaneLoaded");
 assert.ok(swap>=0&&swap<dress.indexOf('FOUNDRY_OBJECT_EDITS.includes'));
 assert.match(art,/r\.rotation\.z\+=dt[\s\S]{0,80}if\(faded\)r\.material\.opacity=opacity/);
 assert.match(art,/stats\.heartLane=\{loaded:false\}/);
});
