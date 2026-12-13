import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js';
import {CORRIDOR_SURFACES,CORRIDOR_VIEWS,coveredConcreteAt} from '../dist/m16-corridor-finish-plan.js';
import {floorSound} from '../dist/m16-floor-spec.js';

test('la finition des couloirs reste sur le terrain jouable et sonne béton',()=>{
 assert.equal(CORRIDOR_VIEWS.length,3);
 assert.equal(CORRIDOR_SURFACES.length,10); // le premier a un retour en L
 assert.equal(new Set(CORRIDOR_SURFACES.map(s=>s.seed)).size,10);
 const terrain=L.createTraversal();
 for(const s of CORRIDOR_SURFACES){
  const at=(u,v)=>s.axis==='x'?[u,s.center+v]:[s.center+v,u];
  for(let u=s.min+.10;u<s.max;u+=.33){
   const [x,z]=at(u,s.id==='maintenance-north'?-2:0);
   assert.ok(coveredConcreteAt(x,z),s.id);
   assert.equal(floorSound(x,z,L.ROOMS,[...L.FLOORS,...L.TERRACES]),'concrete',s.id);
   assert.ok(Math.abs(terrain.height(x,z)-12)<.08,s.id);
  }
  for(const u of s.fixtures){
   assert.ok(u>s.min&&u<s.max,s.id);
   assert.ok(s.lightHeight>15.5,s.id);
  }
 }
 assert.equal(coveredConcreteAt(-105,70),false);
 assert.equal(coveredConcreteAt(-45,0),false);
});
