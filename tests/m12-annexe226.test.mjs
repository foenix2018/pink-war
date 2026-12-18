import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {BUILDINGS,LOCKED_BUILDINGS,buildCollisions,walkSurfaces} from '../dist/m12-layout.js';
import {m12OpeningDepth,planM12Buildings} from '../dist/m12-refuge-buildings.js';
import {refugeFacadePlates} from '../dist/m12-refuge-plates.js';
const signs=refugeFacadePlates(BUILDINGS), sign=signs.find(s=>s.id==='noyau');
const plans=planM12Buildings(LOCKED_BUILDINGS,signs);
const face=plans.find(f=>f.x===-35&&f.z===-44&&f.side===0), door=face.doors[0];
test('Only the closed annex door is shallower; no server fronts can poke through the fallback leaf',()=>{
 const coll=buildCollisions();
 const rack=coll.find(c=>c.kind==='baie du noyau'&&c.x===-35);
 assert.ok(coll.some(c=>c.kind==='building'&&c.x===-35&&c.z===-44&&c.hx===4&&c.hz===2));
 assert.ok(face.z+face.fixed-m12OpeningDepth(face,door)+.027>rack.z+rack.hz+.1);
 for(const p of plans){
  for(const d of p.doors)assert.equal(m12OpeningDepth(p,d),p===face?.20:.42);
  for(const w of p.slots)assert.equal(m12OpeningDepth(p,w),.28);
 }
});
function asset(s){
 const gz=readFileSync(new URL('../dist/assets/m12/refit226/annexe-noyau-v226'+s+'.glb.gz',import.meta.url));
 const b=gunzipSync(gz),n=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 return {j,ps,b,d:28+n,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),bytes:gz.length};
}
test('Both detail profiles stay on the annex and clear of glass, plaque and aisle',()=>{
 for(const a of [asset(''),asset('-compact')]){
  assert.equal(a.ps.length,3);
  for(const p of a.ps){
   const f=a.j.accessors[p.attributes.POSITION],v=a.j.bufferViews[f.bufferView];
   for(let i=0;i<f.count;i++){
    const o=a.d+(v.byteOffset??0)+(f.byteOffset??0)+i*(v.byteStride??12);
    const x=a.b.readFloatLE(o),y=a.b.readFloatLE(o+4),z=a.b.readFloatLE(o+8),u=x-face.x;
    assert.ok(Math.abs(u)<1.64&&z>=-42.16&&z<=-41.84&&y>.4&&y<sign.y-sign.h/2-.15,[x,y,z]);
    assert.ok(walkSurfaces(x,z).some(s=>s.id==='noyau'&&s.height===0));
   }
  }
 }
 const full=asset(''),lite=asset('-compact');
 assert.equal(full.tri-lite.tri,256);
 assert.ok(lite.bytes<.70*full.bytes);
});
