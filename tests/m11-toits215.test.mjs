import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {isM11RescueRoofPart215} from '../dist/m11-toits-v215.js';
import {M11_RESCUE_BUILDINGS,civilBuildingParts} from '../dist/rigid-civil-buildings.js';

const path='../dist/assets/m11/refit215/toitures-secours-v215';
function glb(s){
 const gz=readFileSync(new URL(path+s+'.glb.gz',import.meta.url));
 const raw=gunzipSync(gz);assert.equal(raw.toString('utf8',0,4),'glTF');
 const doc=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 const bins=doc.meshes.flatMap(m=>m.primitives).map(p=>({counts:doc.accessors[p.indices].count/3,pos:doc.accessors[p.attributes.POSITION]}));
 return {gz,tri:bins.reduce((a,x)=>a+x.counts,0),bins,doc};
}
test('only two legacy equipment boxes per roof are substituted; structure and ways through retained',()=>{
 assert.equal(M11_RESCUE_BUILDINGS.length,3);
 for(const site of M11_RESCUE_BUILDINGS){
  const parts=civilBuildingParts(site).parts;
  assert.deepEqual(parts.filter(p=>isM11RescueRoofPart215(p.id)).map(p=>p.id),['service-roof-bay','service-roof-cap']);
  assert.ok(parts.some(p=>p.id==='roof-slab'&&!isM11RescueRoofPart215(p.id)));
  for(const p of parts.filter(p=>/window|door|threshold/.test(p.id)))assert.equal(isM11RescueRoofPart215(p.id),false);
 }
});
test('both Blender profiles batch all roofs into five opaque materials and preserve world bounds',()=>{
 const full=glb(''),lite=glb('-compact');
 for(const m of [full,lite]){
  assert.equal(m.bins.length,5);assert.ok(m.doc.materials.every(m=>!m.alphaMode||m.alphaMode==='OPAQUE'));
  for(const {pos} of m.bins){
   assert.ok(pos.min[0]>=-83&&pos.max[0]<=-56);
   assert.ok(pos.min[1]>=8&&pos.max[1]<=12.9);
   assert.ok(pos.min[2]>=8.5&&pos.max[2]<=29);
  }
 }
 assert.ok(full.tri-lite.tri>=650);assert.ok(lite.gz.length<full.gz.length*.80);
});
