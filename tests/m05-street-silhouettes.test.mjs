import test from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS,HEIGHTS,STAIRS,createTraversal} from '../dist/ligne9-layout.js';
import {m05EntrancePlan} from '../dist/m05-station-envelope.js';
import {m05StreetSilhouettePlans,renderM05StreetSilhouettes} from '../dist/m05-street-silhouettes.js';
const street=ROOMS.find(r=>r.id==='rue'),stair=ROOMS.find(r=>r.id==='escalier');
const plans=m05StreetSilhouettePlans(street);
const paneTop=Math.max(...m05EntrancePlan(stair).rib.map(p=>p[1]));
test('detached street roofs are distinct, with real setback and no interference at street level',()=>{
 assert.deepEqual(plans.map(p=>p.tiers.at(-1).y2),[30.68,33.87]);
 for(const p of plans){
  assert.ok(p.tiers[0].y1>paneTop+2);
  assert.ok(p.tiers[0].y1>HEIGHTS.rue+6);
  assert.ok(p.tiers.every((t,i)=>t.y2>t.y1&&(!i||t.y1===p.tiers[i-1].y2)));
  assert.ok(Math.abs(p.x)-Math.max(...p.tiers.map(t=>t.depth))>STAIRS[0].halfWidth+3);
  assert.equal(createTraversal().height(0,-95),HEIGHTS.rue);
 }
});
test('each window is recessed behind an opening in genuine wall geometry',()=>{
 for(const p of plans)for(const {slots,recess,depth} of p.tiers){
  if(slots.length)assert.ok(recess>=.22&&depth-recess>p.back);
  for(const [i,[a,b]] of slots.entries()){
   assert.ok(a>.5&&b<p.span-.5&&b-a>1.6);
   if(i)assert.ok(a-slots[i-1][1]>.45);
  }
 }
});
test('fronts and returns use finite normals and stay in the exact street envelope',()=>{
 const M=Object.fromEntries(['concrete','ceiling','dark','plate','steel','streetTint','streetWarm'].map(k=>[k,k]));
 const faces=[];
 const stats=renderM05StreetSilhouettes(street,M,(m,p,u,v)=>{
  assert.ok(m&&[...p,...u,...v].every(Number.isFinite));
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  assert.ok(Math.hypot(...n)>.001);
  for(const z of [p[2],p[2]+u[2],p[2]+v[2],p[2]+u[2]+v[2]])assert.ok(z>=street.z1-1e-6&&z<=street.z2+1e-6);
  if(m.startsWith('street'))assert.equal(Math.sign(n[0]),-Math.sign(p[0]));
  faces.push({m,n});
 });
 assert.equal(stats.buildings,2);
 assert.equal(stats.windows,27);
 assert.equal(stats.windows,faces.filter(f=>f.m.startsWith('street')).length);
 assert.equal(stats.triangles,faces.length*2);
 assert.ok(stats.triangles<640);
});
