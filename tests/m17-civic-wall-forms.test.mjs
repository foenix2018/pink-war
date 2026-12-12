import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS,buildCollisions} from '../dist/m17-layout.js';
import {planM17CivicWallForms,attachM17CivicWallForms} from '../dist/m17-civic-wall-forms.js';
test('south wall profiles are mounted only on the six original masonry spans',()=>{
 const plans=planM17CivicWallForms(WALLS,ROOMS);
 assert.equal(plans.length,6);
 assert.equal(new Set(plans.map(p=>p.style)).size,3);
 for(const {w,room} of plans){
  assert.ok(w.id.endsWith('-n'));
  assert.ok(Math.abs(w.x-room.x)-w.w/2>=5);
  assert.ok(w.d>.44+.01);
 }
});
test('three profile families keep the first 2.72 m straight and preserve physics',()=>{
 const root=new T.Group();
 const M=Object.fromEntries(['steel','dark','concrete','paint','ceramic'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM17CivicWallForms(T,root,WALLS,ROOMS,M);
 assert.deepEqual(p.stats,{walls:6,triangles:636,batches:8});
 for(const o of root.children){
  const {position,normal}=o.geometry.attributes;
  for(let i=0;i<position.count;i++){
   const y=position.getY(i),z=position.getZ(i);
   if(y<14.719)assert.ok([-17,-97].some(v=>Math.abs(z-v)<.301)&&Math.abs(Math.abs(z-Math.round(z))-.3)<.001);
   assert.ok(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))>.99);
  }
 }
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});

test('les parois héritées ne masquent plus les annexes Blender du Relais',async()=>{
 const {visibleM17CivicWall,visibleM17CivicRoof}=await import('../dist/m17-civic-wall-forms.js');
 const plans=planM17CivicWallForms(WALLS.filter(visibleM17CivicWall),ROOMS);
 assert.deepEqual(plans.map(p=>p.room.id),['sector-3','sector-3']);
 const retired=WALLS.filter(w=>!visibleM17CivicWall(w));
 assert.deepEqual(retired.map(w=>[w.x,w.z]),[[-1.5,-17],[21.5,-17],[-1.5,-97],[21.5,-97]]);
 assert.deepEqual(ROOMS.filter(r=>!visibleM17CivicRoof(r)).map(r=>r.id),['sector-5']);
 const physics=buildCollisions();
 for(const w of retired)assert.ok(!physics.some(c=>c.x===w.x&&c.z===w.z&&c.hx===w.w/2&&c.hz===w.d/2));
 assert.equal(physics.filter(c=>c.kind==='Annexe de maintenance du relais').length,3);
});
