import test from 'node:test';
import assert from 'node:assert/strict';
import {SHAFT,LIFT_HIGH,LIFT_CAR} from '../dist/m19bis-lift-plan.js';
import {CROWN_INNER,crownHeight,crownSectors,addShaftCrown} from '../dist/m19bis-shaft-crown.js';
import {SHAFT_BRACKET_MESH} from '../dist/m19bis-shaft-bracket-mesh.js';
import * as T from '../dist/vendor/three.module.min.js';

test('shaft crown leaves the arrival and mechanical path entirely below the decorative trusses',()=>{
 const y=crownHeight(SHAFT.top);
 assert.ok(y-2>LIFT_HIGH+6);
 assert.ok(Math.hypot(LIFT_CAR.x-SHAFT.x,LIFT_CAR.z-SHAFT.z)>CROWN_INNER);
 assert.ok(Math.hypot(1.80,2.75)+1.61<CROWN_INNER);
 for(const [v,i] of Object.values(SHAFT_BRACKET_MESH)){
  assert.ok(i.every(k=>k>=0&&k<v.length/3));
  assert.ok(v.filter((_,k)=>k%3===0).every(r=>r>=CROWN_INNER-.15&&r<=SHAFT.r));
  assert.ok(v.filter((_,k)=>k%3===1).every(h=>y+h>LIFT_HIGH+6));
 }
});
test('both profiles render a single pane mesh with varied glass colors and shared steel batches',()=>{
 for(const low of [false,true]){
  const root=new T.Group(),triangles={};
  const info=addShaftCrown(T,root,{
   cx:SHAFT.x,cz:SHAFT.z,radius:SHAFT.r,top:SHAFT.top,low,
   add(g,key){triangles[key]=(triangles[key]??0)+g.index.count/3;g.dispose();},rod(){},ring(){},
  });
  assert.equal(info.arches,crownSectors(low));
  assert.equal(info.panes,2*info.arches);
  assert.equal(root.children.length,1);
  const g=root.children[0].geometry;
  assert.ok(g.getAttribute('position').count===info.panes*15);
  assert.ok(new Set(g.getAttribute('color').array).size>50);
  assert.ok(Object.values(triangles).reduce((a,b)=>a+b)<9100);
 }
});
