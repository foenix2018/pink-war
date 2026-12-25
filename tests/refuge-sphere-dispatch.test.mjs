import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {planqueSolides,planqueVide} from '../dist/planque-solides.js';
import {installNoxTable} from '../dist/nox-repair.js';
import {createLE0FlightGrid,createLE0Flight,createHideoutLE0,LE0_DOCK,LE0_REBUILT_DOCK,le0DockForLayout,le0LandedHeight,LE0_FLIGHT,LE0_ROOMS,le0RestWindow,le0MeshFree} from '../dist/hideout-le0.js';
import {footprintContains} from '../dist/world-collision.js';
function layout(hero='ghju',newDecor=true,nox=true){
 const l=JSON.parse(fs.readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);installApartmentV3(l,{hero});installNoxTable(l,nox);
 if(newDecor){const pieces=['centre','est','ouest'];l.colliders=l.colliders.filter(c=>!planqueVide(pieces,c)).concat(planqueSolides(pieces));}
 return l;
}
const awake=()=>new Date(2026,11,24,10,0);
function rng(seed=123){return()=>((seed=(seed*1664525+1013904223)>>>0)/2**32);}


import {createRefugeSphereDispatch} from '../dist/refuge-sphere-dispatch.js';

test('the original hall spheres travel to workshop and back for both heroes with the real layouts and doors',()=>{
 for(const hero of ['ghju','lylu']){
  const l=layout(hero),d=createHideoutDoorState(l),g=createLE0FlightGrid(l),turns=[];
  const a=createRefugeSphereDispatch({layout:l,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:d.open,onStatus:(id,p)=>turns.push([id,p])});
  assert.equal(a.status('gab-1').phase,'standby');assert.equal(a.status('car-14').phase,'standby');
  for(const [id,other] of [['gab-1','car-14'],['car-14','gab-1']]){
   const base=a.status(id),stay=a.status(other);assert.ok(a.request(id));assert.equal(a.request(other),false);
   const p={x:7.5,z:6.5,elevation:0};let prev=base;
   const move=goal=>{for(let i=0;i<500;i++){
    d.update(.1,p);a.update(.1,{player:p});const n=a.status(id);
    assert.deepEqual(a.status(other),stay);assert.ok(Math.hypot(n.x-prev.x,n.z-prev.z)<=.125001);
    assert.ok(g.clear(prev,n,n.y));assert.ok(!d.colliders.some(b=>!b.noCollision&&b.height>0&&n.y+LE0_FLIGHT.above>b.y&&n.y-LE0_FLIGHT.below<b.y+b.height&&footprintContains(b,n.x,n.z,LE0_FLIGHT.radius)));
    prev=n;if(n.phase===goal)return n;
   }throw Error(JSON.stringify(a.status(id)));};
   const docked=move('docked');assert.ok(docked.x>4.55&&docked.z>3.1);
   assert.ok(a.recall(id));const arrived=move('standby');assert.equal(arrived.x,base.x);assert.equal(arrived.z,base.z);
  }
  assert.equal(turns.length,8);
 }
});
test('idle workshop does not summon any sphere, and closed or blocked doorway cannot be crossed',()=>{
 const l=layout(),d=createHideoutDoorState(l),a=createRefugeSphereDispatch({layout:l,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:()=>{}});
 const start=a.snapshot();for(let i=0;i<600;i++)a.update(.1,{player:{x:8,z:6}});assert.deepEqual(a.snapshot(),start);
 assert.ok(a.request('car-14'));for(let i=0;i<600;i++){d.update(.1,{x:8,z:6});a.update(.1,{player:{x:8,z:6}});}
 assert.equal(a.status('car-14').phase,'arriving');assert.ok(a.status('car-14').x<4.55);
 const frozen=a.snapshot();for(let i=0;i<50;i++)a.update(.1,{active:false});assert.deepEqual(a.snapshot(),frozen);
});
test('return automatically if the user leaves the workshop after the visit',()=>{
 const l=layout(),d=createHideoutDoorState(l),a=createRefugeSphereDispatch({layout:l,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:d.open});
 assert.ok(a.request('gab-1'));for(let i=0;i<500;i++){d.update(.1,{x:8,z:6});a.update(.1,{player:{x:8,z:6}});if(a.status('gab-1').phase==='docked')break;}
 assert.equal(a.status('gab-1').phase,'docked');for(let i=0;i<800;i++){d.update(.1,{x:0,z:10});a.update(.1,{player:{x:0,z:10}});}
 assert.equal(a.status('gab-1').phase,'standby');
});

test('global recall reverses an approach and returns a visiting sphere without moving its companion',()=>{
 const l=layout(),d=createHideoutDoorState(l),a=createRefugeSphereDispatch({layout:l,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:d.open});const p={x:7.5,z:6.5,elevation:0};
 assert.equal(a.recallAll(),0);
 assert.ok(a.request('car-14'));for(let i=0;i<35;i++){d.update(.1,p);a.update(.1,{player:p});}
 assert.equal(a.recallAll(),1);let n=0;for(;n<500;n++){d.update(.1,p);a.update(.1,{player:p});if(a.status('car-14').phase==='standby')break;}assert.ok(n<500);assert.equal(a.status('car-14').x,2.15);
 assert.ok(a.request('gab-1'));for(let i=0;i<500;i++){d.update(.1,p);a.update(.1,{player:p});if(a.status('gab-1').phase==='docked')break;}
 assert.equal(a.status('gab-1').phase,'docked');assert.equal(a.recallAll(),1);for(let i=0;i<500;i++){d.update(.1,p);a.update(.1,{player:p});if(a.status('gab-1').phase==='standby')break;}
 assert.equal(a.status('gab-1').phase,'standby');assert.equal(a.status('gab-1').x,-2.15);assert.equal(a.status('car-14').x,2.15);
});
