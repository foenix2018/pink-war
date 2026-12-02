import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,areaAt,createTraversal} from '../dist/m04-layout.js';
import {FLOOR_FOLEY,M04_BASE_PANELS,M04_FLOOR_INLAYS,finishM04Floors,m04GroundSurface} from '../dist/m04-floor-finish.js';
import {walkingSurface} from '../dist/surface-steps.js';

test('M04 base floors never overlap, including the east relay nested inside the workshop',()=>{
 assert.deepEqual(Object.keys(FLOOR_FOLEY).sort(),AREAS.map(a=>a.id).sort());
 for(const [i,p] of M04_BASE_PANELS.entries()){
  assert.equal(areaAt((p.x1+p.x2)/2,(p.z1+p.z2)/2),p.id);
  for(const q of M04_BASE_PANELS.slice(i+1)){
   const overlaps=Math.min(p.x2,q.x2)>Math.max(p.x1,q.x1)&&Math.min(p.z2,q.z2)>Math.max(p.z1,q.z1);
   assert.equal(overlaps,false,p.id+' '+q.id);
  }
 }
 for(const p of M04_FLOOR_INLAYS){
  assert.equal(areaAt((p.x1+p.x2)/2,(p.z1+p.z2)/2),p.id);
  assert.ok(p.y<.03&&p.x2>p.x1&&p.z2>p.z1);
 }
});

test('M04 footsteps use the real surface, including high decks and flush drains',()=>{
 for(const [x,z,type] of [[0,89,'concrete'],[0,67,'concrete'],[25,26,'tarmac'],[8,14,'metal'],[-68,33.0,'metal'],[60,38.55,'metal'],[85,24.2,'metal'],[84,28,'concrete'],[0,-38,'metal'],[15.8,-60,'metal'],[0,-61,'concrete']]){
  assert.equal(m04GroundSurface({x,z}),type,x+','+z);
 }
 const t=createTraversal(),game={player:{x:0,z:16,elevation:4.5},surfacesAt:(...a)=>t.surfaces(...a)};
 assert.equal(walkingSurface(game,{ground:m04GroundSurface}),'metal');
});

test('M04 hazard markings are confined to actual service channels and stay flat',()=>{
 const M=new Proxy({},{get:(_,key)=>key});
 for(const low of [false,true]){
  const drawn=[],tags=[];
  const stats=finishM04Floors({M,low,floorRect:(...a)=>drawn.push(a),piece:(...a)=>tags.push(a)});
  assert.equal(stats.areas,9);assert.ok(stats.slots>(low?300:500));assert.equal(tags.length,12);
  assert.ok(drawn.every(([m,,,,,y])=>m&&y<.030));
  assert.ok(tags.every(([m,x,y,z,w,h])=>m==='safetyGrip'&&Math.abs(x)>16&&y+h<.03&&z<-52));
 }
});
