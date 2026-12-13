import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planM12ExteriorModules} from '../dist/m12-outpost-foundations-plan.js';
import {createM12ExteriorModules,OUTPOST_MODEL} from '../dist/m12-outpost-foundations.js';
import {REFUGE_SPURS} from '../dist/m12-refuge-shell-plan.js';
import {refugeSpur} from '../dist/m12-refuge-shell.js';
import {AREAS,walkSurfaces,buildCollisions} from '../dist/m12-layout.js';

test('six perimeter structures have three roof profiles and anchor to the actual high and low rocks',()=>{
 const plan=planM12ExteriorModules(T);
 assert.equal(plan.length,6);assert.equal(new Set(plan.map(p=>p.roof)).size,3);
 for(const compact of [false,true]){
  const m=new T.MeshBasicMaterial({side:T.DoubleSide});
  const meshes=REFUGE_SPURS.map((p,i)=>{const a=new T.Mesh(refugeSpur(T,p,i,{compact}),m);a.updateMatrixWorld(true);return a});
  for(const s of plan){
   assert.ok(AREAS.every(a=>a.x1>s.x+s.w*.58||a.x2<s.x-s.w*.58||a.z1>s.z+s.d*.61||a.z2<s.z-s.d*.61));
   for(const f of s.feet){
    const hits=new T.Raycaster(new T.Vector3(f.x,85,f.z),new T.Vector3(0,-1,0)).intersectObjects(meshes);
    assert.ok(hits.length&&f.bottom<hits[0].point.y-.4);
    assert.ok(f.bottom>hits.at(-1).point.y+2,'foundation anchors to the exposed strata, not the sealed bottom');
    assert.ok(s.y>hits[0].point.y+.22);
    assert.deepEqual(walkSurfaces(f.x,f.z),[]);
   }
  }
  for(const a of meshes)a.geometry.dispose();m.dispose();
 }
});
test('Blender foundations use four lots and retain a grounded fallback without changing the route',async()=>{
 const root=new T.Group(),raw=readFileSync(OUTPOST_MODEL),before=JSON.stringify(buildCollisions());
 const mats=Object.fromEntries(['steel','concrete','m12Sand','m12Cement','m12Marine','m12Plinth','m12Trim','m12WindowLit','m12Glazing','dark']
 .map(n=>[n,new T.MeshStandardMaterial()]));
 const modules=createM12ExteriorModules(T,root,mats,{compact:true,fetchImpl:async()=>new Response(raw)});
 await modules.ready;
 const info=modules.stats();assert.equal(info.sites,6);assert.equal(info.mode,'blender');
 assert.equal(info.triangles,4896);assert.equal(info.batches,4);assert.ok(info.wallTriangles<5000);
 modules.dispose();
 const fallback=createM12ExteriorModules(T,root,mats,{compact:true,fetchImpl:async()=>new Response('',{status:404})});
 await fallback.ready;assert.equal(fallback.stats().mode,'native');
 fallback.dispose();assert.equal(root.children.length,0);assert.equal(JSON.stringify(buildCollisions()),before);
});
