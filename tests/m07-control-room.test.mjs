import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {CHAMBER,groundHeight,zoneAt} from '../dist/foret.js';
import {m07GalleryWidth,m07GalleryCollisions,GALLERY_LIMITS as g} from '../dist/m07-lateral-gallery-plan.js';
import {CONTROL_ROOM,m07ControlRoomProps} from '../dist/m07-control-room-plan.js';
import {buildCollisions} from '../dist/m07-layout.js';
import {buildM07ControlRoom} from '../dist/m07-control-room.js';
test('the gallery opens onto a wider room on the same cave floor',()=>{
 const y=groundHeight(CHAMBER.x,CHAMBER.z);
 assert.ok(CONTROL_ROOM.end-CONTROL_ROOM.entry>9);
 assert.ok(m07GalleryWidth(29)>m07GalleryWidth(21)+1.4);
 for(let dx=22;dx<33.7;dx+=.12){
  const x=CHAMBER.x+dx,z=CHAMBER.z+g.z;
  assert.equal(groundHeight(x,z),y);
  assert.equal(zoneAt(x,z),'La grotte');
 }
 const walls=m07GalleryCollisions(CHAMBER,y);
 assert.ok(!walls.some(a=>a.id==='lateral-fond'));
 assert.ok(walls.some(a=>a.id==='controle-fond'));
});
test('the round table uses a disc collision and leaves two aisles',()=>{
 const z=CHAMBER.z+g.z;
 const props=m07ControlRoomProps(CHAMBER,z,0);
 assert.equal(props.length,1);
 const table=props[0];
 assert.equal(table.shape,'disc');assert.equal(table.hx,1.75);
 assert.ok(table.x>CHAMBER.x+29&&table.x<CHAMBER.x+31);
 assert.ok(m07GalleryWidth(29)-table.hx>2.5);
 const col=buildCollisions().find(q=>q.id==='table-ronde-hologramme');
 assert.equal(col.shape,'disc');
});
test('hardware and screens are two indexed batches without lighting',()=>{
 const r=new T.Group();
 const a=buildM07ControlRoom(T,r,CHAMBER,0,CHAMBER.z+g.z);
 assert.equal(r.children.length,2);assert.equal(r.children[0],a.mesh);
 assert.ok(a.mesh.geometry.index&&a.triangles>1600&&a.triangles<8000);
 assert.equal(a.mesh.material.emissive.getHex(),0);
 assert.equal(a.mesh.material.envMapIntensity,0);
 assert.equal(a.screens.geometry.index.count,8*6);
 assert.equal(a.screens.material.emissive.getHex(),0);
});
