import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as L from '../dist/m10-layout.js';
import {HELIX_QUAI_FIXTURES} from '../dist/m10-refonte-quai-v194.js';

const range=(o,x,z,pad=0)=>Math.abs(o.x-x)<o.hx+pad&&Math.abs(o.z-z)<o.hz+pad;
test('Quai AEGIS : trois installations physiques en rive, pas de recoupement avec les portes, la navette ou la salle de service',()=>{
 assert.equal(HELIX_QUAI_FIXTURES.length,3);
 const old=L.buildCollisions({open:L.DOORS.map(d=>d.id)}).filter(c=>!c.kind.startsWith('helix-quai194-'));
 const t=L.createTraversal();
 for(const a of HELIX_QUAI_FIXTURES){
  assert.equal(t.height(a.x,a.z),12);
  for(const c of old.filter(c=>c.y<12+a.height&&c.y+c.height>12))
   assert.ok(!(Math.abs(a.x-c.x)<a.hx+c.hx&&Math.abs(a.z-c.z)<a.hz+c.hz),c.kind);
  for(const o of [...L.INTERACTIONS,...L.DOORS,...L.SUPPLIES])
   assert.ok(!range(a,o.x,o.z,1.0));
  for (const [x,z] of [[47,-54],[52,-54],[56,-60],[61,-62],[66,-64],[71.4,-64],[49.165,-71.7],[49.165,-76.2]])
   assert.ok(!range(a,x,z,.64));
 }
});
function meshInfo(name){
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/m10/refit194/'+name+'.glb.gz',import.meta.url)));
 const glb=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12))),polys=glb.meshes.flatMap(v=>v.primitives);
 const count=polys.reduce((n,p)=>n+glb.accessors[p.indices].count/3,0);
 return{count,size:raw.length,glb,polys};
}
for(const n of ['quai-aegis-v194','chariot-service-quai-aegis-n10','ratelier-service-quai-aegis-n10']){
 test(n+' : version compacte moins chère et sans suppression des matériaux',()=>{
  const a=meshInfo(n),b=meshInfo(n+'-compact');
  assert.ok(b.count<a.count&&b.size<a.size);
  assert.deepEqual(b.glb.materials.map(m=>m.name).sort(),a.glb.materials.map(m=>m.name).sort());
 });
}
test('Dalles et ancien marquage : la peau se trouve sous les angles de couleur d’origine',()=>{
 const {polys,glb}=meshInfo('quai-aegis-v194');
 const materials=polys.filter(p=>/^mineral /.test(glb.materials[p.material].name));
 assert.equal(materials.length,2);
 for(const p of materials){
  const pos=glb.accessors[p.attributes.POSITION];
  assert.ok(pos.min[0]>=44&&pos.max[0]<=72&&pos.min[2]>=-80&&pos.max[2]<=-44);
  assert.ok(pos.max[1]<12.005&&pos.min[1]>12);
  assert.ok(p.attributes.TEXCOORD_0!==undefined);
 }
});
