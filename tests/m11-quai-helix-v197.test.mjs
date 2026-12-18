import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {HELIX_QUAI_EDGES,helixQuaiCollisions} from '../dist/m11-quai-helix-v197.js';
import {buildCollisions,createTraversal,ROUTE,START,INTERACTIONS} from '../dist/m11-layout.js';
import {footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';
test('Les gardes-corps reposent sur le quai sans barrer la montée civile',()=>{
 assert.equal(HELIX_QUAI_EDGES.length,5);
 const t=createTraversal(),solids=helixQuaiCollisions(),occupied=buildCollisions();
 for(const [a,b] of HELIX_QUAI_EDGES)
 for(let j=0;j<=14;j++){
  const [x,y,z]=a.map((v,k)=>v+(b[k]-v)*j/14);
  assert.equal(t.height(x,z,0,y+.01),2,JSON.stringify([x,y,z]));
  assert.ok(occupied.filter(o=>!o.tag&&!o.walkableSurface&&o.kind!=='helix-balise-v197')
   .every(o=>!bodyOverlapsHeight({x,z,elevation:2,bodyHeight:1.13},o)||!footprintContains(o,x,z,.12)));
 }
 for(let i=1;i<4;i++)for(let j=0;j<=80;j++){
  const [x,y,z]=ROUTE[i-1].map((v,k)=>v+(ROUTE[i][k]-v)*j/80);
  assert.ok(solids.every(o=>!footprintContains(o,x,z,.54)||!bodyOverlapsHeight({x,z,elevation:y,bodyHeight:1.6},o)));
 }
 for(const p of [START,INTERACTIONS[0]])assert.ok(solids.every(o=>!footprintContains(o,p.x,p.z,.8)));
});
function read(name){
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/m11/refit197/'+name+'.glb.gz',import.meta.url)));
 const glb=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12))),polys=glb.meshes.flatMap(v=>v.primitives);
 const count=polys.reduce((n,p)=>n+glb.accessors[p.indices].count/3,0);
 return{count,size:raw.length,glb,polys};
}
test('Modèles Blender allégés et géométrie des surfaces à hauteur du jeu',()=>{
 const a=read('quai-sortie-helix-v197'),b=read('quai-sortie-helix-v197-compact');
 assert.ok(b.count<a.count&&b.size<a.size);
 assert.deepEqual(b.glb.materials.map(m=>m.name).sort(),a.glb.materials.map(m=>m.name).sort());
 for(const p of b.polys){
  assert.ok(Number.isInteger(p.attributes.TEXCOORD_0));
  const box=b.glb.accessors[p.attributes.POSITION];
  assert.ok(box.min[0]>=-113&&box.max[0]<=-65&&box.min[1]>=1.99&&box.max[1]<3.2&&box.min[2]>=35&&box.max[2]<=71);
 }
});
