import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {FLOORS} from '../dist/m11-layout.js';
import {m11CrestDampFootprints,buildM11CrestDrainage} from '../dist/m11-crest-damp.js';

test('runoff stays flush with the upper deck and clear of the main walking lane',()=>{
 const deck=FLOORS.find(f=>f.id==='barrage');
 for(const low of [false,true])for(const {outline} of m11CrestDampFootprints(low)){
  assert.equal(outline.length,low?11:17);
  for(const [x,y,z] of outline){
   assert.ok(x>deck.x1&&x<deck.x2&&z>deck.z-deck.d*.5&&z<deck.z+deck.d*.5);
   assert.ok(Math.abs(y-deck.height-.009)<1e-8);
   assert.ok(z>-40.5&&z<-35.75,'clear of walking lane and raised kerb');
  }
 }
});

test('cast covers and fades are batched with no collision or lighting cost',()=>{
 for(const low of [false,true]){
  const slots=[],groups=new Set();
  const {geometry,material,stats}=buildM11CrestDrainage(T,{box:(...a)=>slots.push(a),sector:s=>groups.add(s)},{low});
  assert.equal(groups.size,4);assert.equal(slots.length,8*(low?11:14));
  assert.equal(stats.drains,8);assert.equal(stats.dampTriangles,8*(low?11:17)*3);
  assert.equal(geometry.attributes.color.itemSize,4);
  assert.ok(slots.every(([position,dims,,yaw])=>position[1]+dims[1]/2<25.04&&typeof yaw==='number'));
  assert.ok(Array.from({length:geometry.attributes.normal.count},(_,i)=>geometry.attributes.normal.getY(i)).every(y=>y>.99));
  assert.equal(material.depthWrite,false);
  geometry.dispose();material.dispose();
 }
});
