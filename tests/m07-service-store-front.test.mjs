import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m07ServiceStorePlan,buildM07ServiceStore} from '../dist/m07-service-store-front.js';
import {buildCentreShell,centreOpenings} from '../dist/m07-centre-shell.js';

const materials=()=>Object.fromEntries(['metal','dark','concrete','rust','moss','pink','brokenGlass'].map(n=>[n,new T.MeshStandardMaterial()]));
test('a permanently shut aperture fits the service store and never adds an entrance',()=>{
 const p=m07ServiceStorePlan(10,3.8),o=p.opening;
 assert.equal(centreOpenings({kind:'store',width:10,height:3.8,isFront:true}).entry,null);
 assert.ok(o.y>=0&&o.y+o.h<3.8-.6&&Math.abs(o.x)+o.w/2<5-.7);
 assert.deepEqual(p.band.map(t=>t[0]),[...p.band.map(t=>t[0])].sort((a,b)=>a-b));
 assert.ok(Math.max(...p.band.map(t=>t[2]))<=.5);
});
test('folded weather cover and shutter are physical meshes in existing material batches',()=>{
 const p=m07ServiceStorePlan(10,3.8);
 const l=[],h=[],a=buildM07ServiceStore(T,{plan:p,low:true,materials:materials(),transform:g=>g,parts:l});
 const b=buildM07ServiceStore(T,{plan:p,low:false,materials:materials(),transform:g=>g,parts:h});
 assert.equal(a.batches,4);assert.equal(b.batches,4);
 assert.ok(a.triangles<=400&&b.triangles>a.triangles);
 let depth=0;for(const m of l){
  m.geometry.computeBoundingBox();depth=Math.max(depth,m.geometry.boundingBox.max.z);
  assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
 }
 assert.ok(depth>.43&&depth<.5);
});
test('the original service room stays fully collidable behind the recessed shutter',()=>{
 const parts=[],colliders=[],M=materials();
 buildCentreShell(T,{parts,colliders,materials:M,slab(){},ground:4,low:true,kind:'store',x1:32,x2:42,z1:-16,z2:-8,h:4.2});
 assert.equal(colliders.length,1);
 assert.deepEqual(colliders[0],{x:37,z:-12,hx:5.35,hz:4.35,ry:0,top:7.800000000000001});
 const wall=parts.find(m=>m.geometry.type==='ShapeGeometry');assert.ok(wall);
 const ray=new T.Raycaster(new T.Vector3(36.4,5.3,-4),new T.Vector3(0,0,-1));
 assert.equal(ray.intersectObject(wall).length,0,'true masonry hole');
 assert.ok(ray.intersectObjects(parts).some(hit=>hit.object.material===M.rust||hit.object.material===M.metal||hit.object.material===M.dark),'the closed shutter backs the real hole');
});
