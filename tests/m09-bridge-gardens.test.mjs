import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {bridgeGardenStations,renderBridgeGardens} from '../dist/m09-bridge-gardens.js';
import {DATA,linkEnds,linkPoint,walkSurfaces,createTraversal} from '../dist/m09-layout.js';

test('seven bridge planters use existing rail spans and stay beyond each tread',()=>{
 const sites=bridgeGardenStations(),routes=['pavilion-bridge','bridge-meeting'];
 assert.equal(sites.length,7);
 const mesh=renderBridgeGardens(T,new T.Group(),{low:true});
 for(const id of routes){
  const link=DATA.links.find(o=>o.id===id),[a,b]=linkEnds(link);
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),nx=-dz/d,nz=dx/d;
  for(const s of sites.filter(o=>o.id===id)){
   assert.equal(s.support.kind,'garde-corps');
   assert.equal(walkSurfaces(s.origin[0],s.origin[2]).length,0);
   assert.ok(s.t*d>link.startRadius&&(1-s.t)*d>link.endRadius);
  }
  for(const o of mesh.root.children.filter(o=>o.name.endsWith(id))){
   const p=o.geometry.attributes.position;
   for(let i=0;i<p.count;i++)assert.ok(Math.abs((p.getX(i)-a.x)*nx+(p.getZ(i)-a.z)*nz)>link.width/2-.23,'no part enters inside the rail skin');
  }
  const traversal=createTraversal();
  for(let distance=link.startRadius+1;distance<d-link.endRadius-1;distance+=.5){
   const p=linkPoint(link,distance/d);
   assert.equal(traversal.height(p.x,p.z,0,p.height),p.height);
  }
 }
 mesh.dispose();
});

test('bridge kit batches its materials and disposes resources in both quality profiles',()=>{
 for(const low of [true,false]){
  const scene=new T.Scene(),res=renderBridgeGardens(T,scene,{low}),s=res.stats();
  assert.ok(s.triangles< (low?13500:19200));
  assert.ok(s.batches<=16&&s.fronds>=190);
  let disposed=0;
  for(const o of res.root.children)o.geometry.addEventListener('dispose',()=>disposed++);
  res.dispose();assert.equal(disposed,s.batches);assert.equal(scene.children.length,0);
 }
});
