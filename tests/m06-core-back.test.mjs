import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {DOORS,createTraversal} from '../dist/m06-layout.js';
const dist=(p)=>new URL('../dist/'+p,import.meta.url);
function model(tag) {
 const file=readFileSync(dist('assets/m06/models/core-back'+tag+'.glb.gz'));
 const b=gunzipSync(file),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString().trim());
 return {file,j,bin:b.subarray(28+b.readUInt32LE(12)),nodes:j.nodes.filter(n=>Number.isInteger(n.mesh)),tris:j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0)};
}
const full=model(''),small=model('-compact');
test('Façade solids remain outside the arena clamp; only the roof returns above play space',()=>{
 for(const {nodes,j,bin} of [full,small]){
  const installed=new Set();
  for(const n of nodes){
   assert.match(n.name,/^CoreBack[01]_(solid|detail)_/);const section=Number(n.name[8]);installed.add(section);
   assert.ok(!n.rotation&&!n.scale);const t=n.translation||[0,0,0];
   for(const p of j.meshes[n.mesh].primitives){
    const a=j.accessors[p.attributes.POSITION],view=j.bufferViews[a.bufferView],offset=(view.byteOffset||0)+(a.byteOffset||0),step=view.byteStride||12;
    for(let i=0;i<a.count;i++){
     const x=bin.readFloatLE(offset+i*step)+t[0],y=bin.readFloatLE(offset+i*step+4)+t[1],z=bin.readFloatLE(offset+i*step+8)+t[2];
     if(section===0){assert.ok(y>=15.20||z<=-99.08,n.name+' '+[x,y,z]);assert.ok(z>=-100.41&&y<=16.14);}
     else assert.ok(x>=-59.62&&x<=-37.40&&y<=.047&&y>=-.010&&z>=-70.82&&z<=-65.58,n.name+' '+[x,y,z]);
    }
   }
  }
  assert.equal(installed.size,2);
  assert.equal(nodes.filter(n=>n.name.endsWith('coreGlass')).length,1);
 }
 const q=DOORS.find(d=>d.id==='quai');
 assert.deepEqual([q.axis,q.fixed,q.centre,q.width],['z',-60,-68,6]);
 assert.equal(createTraversal().height(-58,-68,0,6),0);
});
test('Compact profile preserves true glazing, edge anchors and unchanged exit geometry',()=>{
 assert.ok(small.file.length<full.file.length*.45);
 assert.ok(small.tris<full.tris*.5);
 assert.match(readFileSync(dist('m06-core-back.js'),'utf8'),/MeshPhysicalMaterial.*transparent:true,opacity:\.27,depthWrite:false/);
 const source=readFileSync(dist('m06-dressing.js'),'utf8'),art=readFileSync(dist('m06-art.js'),'utf8');
 assert.match(source,/screens\.add\(screenPlane,screenMat,transform,false\)/);
 assert.match(source,/stats\.coreWallScreens=\{screens:4,batches:panelBatches\}/);
 assert.match(art,/stats\.coreBack=\{loaded:false\}/);
});
