import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {chapterSpaces,createTraversal,buildCollisions} from '../dist/m20-layout.js';
import {planM20LastOutposts,attachM20LastOutpostRoofs} from '../dist/m20-last-outpost-roofs.js';
const spaces=chapterSpaces(),plans=planM20LastOutposts(spaces);

test('the two last outposts have distinct caps on their actual slabs, away from farewell and dawn',()=>{
 assert.deepEqual(plans.map(p=>p.p.room),['sector-0','sector-6']);
 const traversal=createTraversal();
 for(const p of plans){
  assert.ok(p.base<p.slab.y+p.slab.h&&p.base>p.slab.y);
  assert.ok(p.span<(p.east?p.slab.d:p.slab.w)*.5);
  assert.ok(p.section[0][1]===p.base&&p.section.at(-1)[1]===p.base);
  assert.ok(p.base-.082>=p.p.y+3.45);
  assert.ok(p.style.reach<.7);
  assert.equal(traversal.height(p.p.door.x,p.p.door.z),p.p.y);
 }
 assert.notDeepEqual(plans.map(p=>p.section.at(2)[1])[0],plans.map(p=>p.section.at(2)[1])[1]);
});
test('both cut roofs and visors share materials and leave all existing movement unchanged',()=>{
 const root=new T.Group(),M=Object.fromEntries(['steel','dark','aegis','bunker'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM20LastOutpostRoofs(T,spaces,{mats:M,mesh(g,m){const obj=new T.Mesh(g,m);root.add(obj);return obj;}});
 assert.deepEqual(p.stats,{shelters:2,triangles:84,batches:4});
 for(const m of root.children)assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
