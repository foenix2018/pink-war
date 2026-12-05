import test from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS,MARKET_SKYLIGHT} from '../dist/m02-extension-layout.js';
import {octagon,transitTowerPlan,buildM02BuildingEnvelopes} from '../dist/m02-building-envelopes.js';
test('the tower changes section overhead without extending into the forecourt',()=>{
 const lobby=ROOMS.find(r=>r.id==='tour'),tiers=transitTowerPlan(lobby);
 assert.equal(tiers[0].y,lobby.ceiling+.30);
 assert.ok(tiers.at(-1).w<tiers[0].w*.65);
 for(const [i,t] of tiers.entries()){
  assert.ok(!i||t.y>tiers[i-1].y);
  assert.ok(octagon(t).every(([x,y,z])=>x>=lobby.x1&&x<=lobby.x2&&z>=lobby.z1&&z<=lobby.z2&&y>lobby.ceiling));
 }
});
test('real recessed bays stay batched; market roof profiles leave the skylight clear',()=>{
 const M=Object.fromEntries(['helixBlack','plate','transitGlazing','helix','dark','corrugated','facade'].map(k=>[k,k]));
 for(const low of [false,true]){
  const Q=[],B=[],F=[];
  const stats=buildM02BuildingEnvelopes({M,rooms:ROOMS,low,quad:(...v)=>Q.push(v),box:(...v)=>B.push(v),triangle:(...v)=>F.push(v)});
  const glazing=Q.filter(([m])=>m==='transitGlazing');
  assert.equal(glazing.length, stats.windowBays);
  assert.equal(stats.windowBays,low?70:100);
  assert.ok(glazing.every(([,p])=>p[1]>11&&p[2]<=-82.2));
  for(const [m,p,u,v] of Q.filter(([m])=>m==='corrugated')){
   const xs=[p[0],p[0]+u[0],p[0]+v[0],p[0]+u[0]+v[0]];
   assert.ok(Math.max(...xs)<MARKET_SKYLIGHT.x1||Math.min(...xs)>MARKET_SKYLIGHT.x2);
   assert.ok(p[1]>9.6);
  }
  const shaftTriangles=stats.transitShafts.triangles;
  assert.ok(shaftTriangles>0&&shaftTriangles<=700, 'paired shaft mesh budget');
  assert.ok(Q.length*2+B.length*12+F.length-shaftTriangles<2000, 'original envelope budget unchanged');
 }
});
