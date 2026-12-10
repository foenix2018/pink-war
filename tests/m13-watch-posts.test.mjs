import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {buildCollisions,walkSurfaces} from '../dist/m13-layout.js';
import {WATCH_POSTS} from '../dist/m13-watch-posts-plan.js';
import {createM13WatchPosts,WATCH_POST_MODEL} from '../dist/m13-watch-posts.js';

test('four authored posts occupy their original feet on the entry and upper surveillance decks',()=>{
 assert.equal(WATCH_POSTS.length,4);
 const c=buildCollisions();
 for(const p of WATCH_POSTS){
  assert.ok(walkSurfaces(p.x,p.z).some(s=>s.height===p.y));
  assert.ok(c.some(x=>x.kind===p.id&&x.y===p.y&&x.hx===p.w/2&&x.hz===p.d/2&&x.height===p.h));
 }
});
test('only one low-poly Blender asset is instanced, within the original visual bounds',async()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=readFileSync(WATCH_POST_MODEL),w=createM13WatchPosts(T,root,mats,{fetchImpl:async()=>new Response(r)});
 assert.ok(await w.ready);
 assert.deepEqual(w.stats(),{mode:'blender',triangles:2848,bytes:r.length,batches:5,posts:4});
 const t=new T.Matrix4(),v=new T.Vector3();
 for(const mesh of root.children[0].children)for(const [i,p] of WATCH_POSTS.entries()){
  mesh.getMatrixAt(i,t);const a=mesh.geometry.attributes.position;
  for(let n=0;n<a.count;n++){
   v.fromBufferAttribute(a,n).applyMatrix4(t);
   assert.ok(Math.abs(v.x-p.x)<=p.w/2+.001&&Math.abs(v.z-p.z)<=p.d/2+.001);
   assert.ok(v.y>=p.y-.001&&v.y<=p.y+p.h+.001);
  }
 }
 w.dispose();assert.equal(root.children.length,0);
 const fallback=createM13WatchPosts(T,root,mats,{fetchImpl:async()=>new Response(null,{status:404})});
 assert.equal(await fallback.ready,false);assert.equal(fallback.stats().mode,'native');fallback.dispose();
});
