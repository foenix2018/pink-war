import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as L from '../dist/m10-layout.js';
import * as B from '../dist/couronne-layout.js';
import {helixCrownPatches} from '../dist/m10-floor-finishes.js';
import {HELIX_APRON,splitHelixApron,HELIX_EDGE_FIXTURES,isHelixStabilizer} from '../dist/m10-refonte-terrasses-v193.js';
const eps=1e-4;
const area=p=>(p.x2-p.x1)*(p.z2-p.z1);
test('Le nouveau tablier remplace exactement la portion extérieure, sans toucher aux salles',()=>{
 const old=helixCrownPatches(B.FLOORS.find(f=>f.id==='ancrage'),L.ROOMS);
 const replacement=splitHelixApron(old);
 assert.equal(replacement.reduce((n,x)=>n+area(x),0),old.reduce((n,x)=>n+area(x),0));
 assert.ok(replacement.includes(HELIX_APRON));
 assert.equal(area(HELIX_APRON),1408);
 for(const room of L.ROOMS)assert.deepEqual(replacement.find(f=>f.id===room.id),old.find(f=>f.id===room.id));
});
const collisions=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
test('Stabilisation de phase : quatre colliders d’origine non déplacés',()=>{
 const official=B.buildCollisions().filter(isHelixStabilizer);
 assert.equal(official.length,4);
 assert.deepEqual(collisions.filter(isHelixStabilizer),official);
});
const overlaps=(x,z,o,r=.44)=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r;
test('Toutes les approches et liaisons restent libres des nouvelles emprises, à hauteur jouable',()=>{
 assert.equal(HELIX_EDGE_FIXTURES.length,4);
 const t=L.createTraversal(), route=L.WALKTHROUGH.filter(p=>p.z<=-36&&Math.abs(p.x)<32);
 for(const f of HELIX_EDGE_FIXTURES){
  assert.ok(collisions.some(c=>c.kind===f.kind&&c.x===f.x&&c.z===f.z));
  assert.equal(t.height(f.x,f.z),12);
  for(const p of [...route,...L.INTERACTIONS,...L.DOORS,...L.SUPPLIES]) assert.ok(!overlaps(p.x,p.z,f,.8));
  for(const q of collisions.filter(c=>c.y===12&&c.kind!=='screen'&&c.x!==f.x))
   assert.ok(!(Math.abs(f.x-q.x)<f.hx+q.hx&&Math.abs(f.z-q.z)<f.hz+q.hz),q.kind);
 }
 for(let i=1;i<route.length;i++)for(let j=0;j<=32;j++){
  const p=route[i-1],q=route[i],x=p.x+(q.x-p.x)*j/32,z=p.z+(q.z-p.z)*j/32;
  assert.ok(HELIX_EDGE_FIXTURES.every(f=>!overlaps(x,z,f)));
 }
});
function model(name){
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/m10/refit193/'+name+'.glb.gz',import.meta.url)));
 const glb=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 const polys=glb.meshes.flatMap(v=>v.primitives);
 const pos=polys.map(p=>glb.accessors[p.attributes.POSITION]);
 return {raw:raw.length, polys, count:polys.reduce((n,p)=>n+glb.accessors[p.indices].count/3,0),
 min:[0,1,2].map(j=>Math.min(...pos.map(p=>p.min[j]))),
 max:[0,1,2].map(j=>Math.max(...pos.map(p=>p.max[j])))};
}
for(const name of ['terrasses-helix-sol','stabilisateur-helix','coffret-terrasse-helix-n10','balise-terrasse-helix-n10','gaine-terrasse-helix-n10']){
 test(name+': profil compact allégé, pièces réellement ancrées',()=>{
  const a=model(name),b=model(name+'-compact');
  assert.ok(b.raw<a.raw&&b.count<a.count);
  if(name==='terrasses-helix-sol'){
   assert.deepEqual(a.min.map((x,j)=>j===1?Math.round(x):x),[-32,12,-58]); 
   assert.deepEqual(a.max.map((x,j)=>j===1?Math.round(x):x),[32,12,-36]);
   assert.ok(a.polys.every(p=>Number.isInteger(p.attributes.TEXCOORD_0)));
  }else if(name==='stabilisateur-helix'){
   assert.ok(a.min[0]>=-1.6&&a.max[0]<=1.6&&a.min[2]>=-1.6&&a.max[2]<=1.6);
   assert.ok(a.max[1]<=4.5+eps&&a.min[1]<=.012);
  }else{
   assert.ok(a.min[0]>=-eps&&a.max[0]<.476);
   assert.ok(a.min[1]<.010&&b.min[1]<.010);
  }
 });
}
