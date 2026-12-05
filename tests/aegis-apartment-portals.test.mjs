import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {apartmentPortalsPlan,attachApartmentPortals} from '../dist/aegis-apartment-portals.js';
test('four door-sized profiles differ and the curved crowns clear the sliding leaves',()=>{
 const list=apartmentPortalsPlan();
 assert.deepEqual(list.map(p=>p.d.id),['armurerie','tenues','atelier','gym']);
 assert.equal(new Set(list.map(p=>JSON.stringify(p.contour))).size,4);
 for(const p of list){
  assert.ok(p.contour.every(([,y])=>y<3.55));
  assert.ok(p.opening.every(([x,y])=>Math.abs(x)>p.half||y>2.65));
  assert.ok(p.plaque.y-p.plaque.h/2>2.65&&p.plaque.y+p.plaque.h/2<3.55);
 }
});
test('all four surrounds share five meshes; their front surfaces face the interior',()=>{
 const root=new T.Group(),edge=new T.MeshStandardMaterial(),p=attachApartmentPortals(T,root,new Map([['Métal brossé',edge]]));
 assert.deepEqual(p.stats,{doors:4,triangles:528,batches:5});
 for(const o of root.children){
  const pos=o.geometry.getAttribute('position'),norm=o.geometry.getAttribute('normal');
  for(let i=0;i<pos.count;i++){
   assert.ok(Math.hypot(norm.getX(i),norm.getY(i),norm.getZ(i))>.96);
   const x=pos.getX(i);
   assert.ok(Math.abs(x)<4.55&&Math.abs(x)>4.17);
  }
  if(/stone|charcoal/.test(o.name))for(let i=0;i<pos.count;i++)assert.ok(norm.getX(i)*pos.getX(i)<0);
 }
 p.dispose();assert.equal(root.children.length,0);edge.dispose();
});

test('the original command and cables sit in a real relief, not behind the frame',()=>{
 const scene=new T.Group(),edge=new T.MeshStandardMaterial(),p=attachApartmentPortals(T,scene,new Map([['Métal brossé',edge]]));
 for(const o of scene.children){
  if(/lamp/.test(o.name))continue;
  const xy=o.geometry.getAttribute('position');
  for(const plan of p.plan)for(let i=0;i<xy.count;i++){
   const [x,y,z]=[xy.getX(i),xy.getY(i),xy.getZ(i)];
   if(Math.sign(x)!==plan.side||y<.83||y>2.65||z<plan.d.z+plan.half-.05||z>plan.d.z+plan.half+.52)continue;
   assert.ok(Math.abs(x-plan.d.x)<=.172,[plan.d.id,x,y,z]);
  }
 }
 p.dispose();edge.dispose();
});
