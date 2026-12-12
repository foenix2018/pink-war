import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {chapterSpaces,createTraversal,buildCollisions} from '../dist/m17-layout.js';
import {planM17NeighborhoodShelters,attachM17NeighborhoodShelters} from '../dist/m17-neighborhood-shelters.js';
import {BUILT_SECTORS} from '../dist/m17-zones.js';
// Les secteurs reconstruits d'après la planche (zones Blender) n'ont plus d'abris génériques.
const EXPECTED=['sector-1','sector-2','sector-7'].filter(s=>!BUILT_SECTORS.includes(s));
const spaces=chapterSpaces(),plans=planM17NeighborhoodShelters(spaces);
test('three silhouettes form above the real workshop and square roofs, without overhang over the doors',()=>{
 assert.deepEqual(plans.map(p=>p.p.room),EXPECTED);
 const traverse=createTraversal(),shapes=new Set();
 for(const p of plans){
  assert.ok(p.base<p.slab.y+p.slab.h&&p.base>p.slab.y);
  assert.ok(p.section[0][1]===p.base&&p.section.at(-1)[1]===p.base);
  const xFace=p.east?Math.abs(p.d/p.slab.w):Math.abs(p.d/p.slab.d);assert.ok(xFace<.5);
  assert.ok(p.base-p.p.y>3.5);
  assert.equal(traverse.height(p.p.door.x,p.p.door.z),p.p.y);
  shapes.add(p.section.map(a=>a[1].toFixed(2)).join());
 }
 assert.equal(shapes.size,EXPECTED.length);
});
test('existing material batches describe the walk-in buildings without introducing colliders',()=>{
 const root=new T.Group(),M=Object.fromEntries(['steel','dark','paint','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM17NeighborhoodShelters(T,spaces,{mats:M,mesh(g,m){const obj=new T.Mesh(g,m);root.add(obj);return obj;}});
 if(EXPECTED.length===3)assert.deepEqual(p.stats,{shelters:3,triangles:114,batches:4});
 else assert.equal(p.stats.shelters,EXPECTED.length);
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
