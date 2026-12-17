import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {DOORS,doorCollider} from '../dist/m06-layout.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag) {
 const file=readFileSync(dist('assets/m06/models/heart-entry'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,bin:b.subarray(28+b.readUInt32LE(12)),nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
test('Fixed trim does not trespass into the original door aperture above floor level',()=>{
 for(const {nodes,j,bin} of [full,small]){
  for(const n of nodes){
   assert.match(n.name,/^HeartEntry0_(solid|detail)_/);
   assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],lo=a.min.map((x,i)=>x+t[i]),hi=a.max.map((x,i)=>x+t[i]);
    const view=j.bufferViews[a.bufferView],offset=(view.byteOffset||0)+(a.byteOffset||0),step=view.byteStride||12;
    assert.equal(a.componentType,5126);
    for(let i=0;i<a.count;i++){
     const x=bin.readFloatLE(offset+i*step)+t[0], y=bin.readFloatLE(offset+i*step+4)+t[1];
     assert.ok(x<=7.002||x>=12.998||y<=.035||y>=5.0,n.name+' '+[x,y]);
    }
    assert.ok(lo[0]>=6.39&&hi[0]<=13.61&&lo[1]>=-.02&&hi[1]<=5.56&&lo[2]>=-23.57&&hi[2]<=-16.24,n.name+' '+[lo,hi]);
   }
  }
  assert.equal(nodes.filter(n=>n.name.endsWith('ledWhite')).length,1);
 }
 const d=DOORS.find(d=>d.id==='coeur');
 assert.deepEqual([d.axis,d.fixed,d.centre,d.width,d.height],['x',-20,10,6,5]);
 const c=doorCollider(d);assert.equal(c.door,'coeur');
});
test('Both variants have floor, steel and LED; compact reduces transfer size and triangles',()=>{
 for(const m of ['plate','steel','antiSkid','ledWhite'])assert.ok(small.nodes.some(n=>n.name.endsWith('_'+m)));
 assert.ok(small.file.length<full.file.length*.4);
 assert.ok(small.tris<full.tris*.4);
});
test('Existing animated leaves and fallbacks remain in place; light color only updates on state change',()=>{
 const art=readFileSync(dist('m06-art.js'),'utf8'),door=readFileSync(dist('industrial-door.js'),'utf8');
 assert.match(art,/heartEntry=\{loaded:false\}/);
 assert.match(art,/const model=createIndustrialDoor\(T,root,d/);
 assert.match(art,/if\(fixture\)Object.assign\(fixture,\{x:tx,y:5.09/);
 assert.match(door,/if\(nextColor!==statusHex\)\{status.color.setHex\(nextColor\)/);
});
