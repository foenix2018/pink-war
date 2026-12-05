import test from 'node:test';
import assert from 'node:assert/strict';
import {planM14Furniture,furnitureParts} from '../dist/m14-room-props.js';
import * as L from '../dist/m14-layout.js';
test('each of the ten named rooms and four control bays has a bespoke assignment',()=>{
 const plan=L.chapterSpaces();const list=planM14Furniture(plan);
 assert.equal(list.length,14);assert.equal(new Set(list.map(p=>p.type)).size,14);
 assert.equal(new Set(list.map(p=>p.id)).size,14);
 for(const p of list){const [x,z]=p.door;assert.ok((x-p.x)*Math.sin(p.face)+(z-p.z)*Math.cos(p.face)>2,p.id);}
});
test('furniture solids stay inside the authored footprints in both rotations with no new ground obstructions',()=>{
 for(const p of planM14Furniture(L.chapterSpaces()))for(const a of furnitureParts(p)){
  const scale=p.renderHeight,hd=(Math.abs(Math.cos(a.tilt))*a.d*p.depth+Math.abs(Math.sin(a.tilt))*a.h*scale)/2,hh=(Math.abs(Math.cos(a.tilt))*a.h*scale+Math.abs(Math.sin(a.tilt))*a.d*p.depth)/2;
  assert.ok(Math.abs(a.x)+a.w/2<=.500001,p.id+' width');assert.ok(Math.abs(a.z)*p.depth+hd<=p.depth*.5+.0001,p.id+' depth');assert.ok(a.y*scale-hh>=-.0001&&a.y*scale+hh<=p.h+.0001,p.id+' height');
 }
});
test('the mobile furniture pass owns at most two draw batches per item and releases its resources',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js'),{renderM14Furniture}=await import('../dist/m14-room-props.js'),root=new T.Group();
 const defaultMat=new T.MeshStandardMaterial({color:0x9dabbd});
 const geo={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,10)};
 const room=renderM14Furniture(T,L.chapterSpaces(),{geo,mats:{steel:defaultMat},mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}});
 assert.equal(room.covered,14);assert.ok(room.batches<=28);assert.ok(room.triangles<12500);
 assert.ok(root.children.every(o=>o.geometry.attributes.position.array.every(Number.isFinite)));
 let freed=0;for(const o of root.children)o.geometry.addEventListener('dispose',()=>freed++);
 room.dispose();assert.equal(freed,room.batches);assert.equal(root.children.length,0);
 geo.box.dispose();geo.cyl.dispose();defaultMat.dispose();
});
