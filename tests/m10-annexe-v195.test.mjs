import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as L from '../dist/m10-layout.js';
import {BASTION_ARENA,bastionArenaCollisions} from '../dist/m10-bastion-arena.js';
import {HELIX_ANNEXE_FIXTURES,isBastionAnnexeFixture} from '../dist/m10-refonte-annexe-v195.js';
const overlap=(a,b)=>a.y<b.y+b.height&&b.y<a.y+a.height&&Math.abs(a.x-b.x)<a.hx+b.hx-1e-6&&Math.abs(a.z-b.z)<a.hz+b.hz-1e-6;
test('Quatre installations latérales, ni recouvrement des cinq murs ni perte de l’approche du boss',()=>{
 const placements=HELIX_ANNEXE_FIXTURES,collisions=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.equal(placements.length,4);assert.equal(collisions.filter(isBastionAnnexeFixture).length,4);
 const original=collisions.filter(o=>!isBastionAnnexeFixture(o));
 for(const a of placements){
  assert.ok(original.every(b=>!overlap(a,b)),JSON.stringify(a));
  for (const x of [76,77.5,81,84,86,89.45,93])for(const z of [-65.6,-64,-62])
   assert.ok(!overlap(a,{x,z,y:12,hx:.64,hz:.64,height:1.75}));
  assert.equal(L.createTraversal().height(a.x,a.z),12);
 }
 assert.equal(bastionArenaCollisions().length,12);
 assert.deepEqual(BASTION_ARENA.boss,{x:89.45,z:-65.6});
 assert.equal(BASTION_ARENA.door.width,6);
});
function gltf(name){
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/m10/refit195/'+name+'.glb.gz',import.meta.url)));
 const glb=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12))),polys=glb.meshes.flatMap(v=>v.primitives);
 return{count:polys.reduce((n,p)=>n+glb.accessors[p.indices].count/3,0),raw:raw.length,glb,polys};
}
for(const name of ['habillage-annexe-bastion-v195','banque-maintenance-annexe-bastion-n10','colonne-observation-annexe-bastion-n10']){
 test(name+': version compacte plus légère, même palette et UV',()=>{
  const a=gltf(name),b=gltf(name+'-compact');
  assert.ok(b.count<a.count&&b.raw<a.raw);
  assert.deepEqual(b.glb.materials.map(m=>m.name).sort(),a.glb.materials.map(m=>m.name).sort());
  assert.ok(b.polys.every(p=>Number.isInteger(p.attributes.TEXCOORD_0)));
 });
}
test('Peau porteuse et relief contenus dans les cinq bords existants',()=>{
 const a=gltf('habillage-annexe-bastion-v195');
 const all=a.polys.map(p=>a.glb.accessors[p.attributes.POSITION]);
 const maximum=j=>Math.max(...all.map(o=>o.max[j]));
 const minimum=j=>Math.min(...all.map(o=>o.min[j]));
 assert.ok(minimum(0)>73.60&&maximum(0)<95.83);
 assert.ok(minimum(2)>-79.35&&maximum(2)<-46.65);
 assert.equal(minimum(1),12);
 assert.ok(maximum(1)<19.35);
});
