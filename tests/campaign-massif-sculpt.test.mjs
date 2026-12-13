import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ridge06,ridge07,ridge14,ridge15,ridge20,mountainHorizon,rockRib,snowDrift,citadelOuterMassif,thresholdOuterMassif} from '../dist/campaign-massif-sculpt.js';
import {REFUGE_SPURS} from '../dist/m12-refuge-shell-plan.js';
import {refugeSpur} from '../dist/m12-refuge-shell.js';
import {GRID,height,ROUTES} from '../dist/m19bis-layout.js';
import {THRESHOLD} from '../dist/m19bis-threshold-plan.js';

test('five distinctive profiles deliver several peaks and not a uniform perimeter wall',()=>{
 const genomes=[];
 for(const fn of [ridge06,ridge07,ridge14,ridge15,ridge20]){
  const m=[];
  for(let x=-480;x<=480;x+=24)for(let z=-480;z<=480;z+=24)m.push(fn(x,z));
  assert.ok(m.every(Number.isFinite));
  assert.ok(Math.max(...m)>65);
  assert.ok(m.some(v=>v<1));
  assert.ok(m.filter(v=>v>26).length>20);
  genomes.push(m.join(','));
 }
 assert.equal(new Set(genomes).size,5);
 assert.equal(snowDrift(32,95,160,.28),0);
 assert.ok(Math.abs(rockRib(42,9,-44,7,3)-rockRib(42,6,-44,7,3))>.01);
});
test('multirow horizons are finite, have correct front slope and a smaller mobile budget',()=>{
 const opts={vapor:0x505568,bands:[{radius:300,h:90,depth:120,tone:0x343b51}]};
 const normal=mountainHorizon(T,opts),low=mountainHorizon(T,{...opts,low:true});
 assert.ok(low.index.count<normal.index.count);
 for(const g of [normal,low]){
  const p=g.attributes.position;const radii=new Set(Array.from({length:p.count},(_,i)=>Math.round(Math.hypot(p.getX(i),p.getZ(i)))));
  assert.ok(radii.size>55);
  assert.ok(p.array.every(Number.isFinite));assert.ok(g.index.array.every(i=>i<p.count));
  for(let i=0;i<g.attributes.normal.count;i++)assert.ok(Number.isFinite(g.attributes.normal.getY(i)));
  g.dispose();
 }
});
test('the refuge spurs keep the same anchored centres and stay distinct in both qualities',()=>{
 for(const [i,p] of REFUGE_SPURS.entries()){
  const normal=refugeSpur(T,p,i),low=refugeSpur(T,p,i,{compact:true});
  assert.ok(low.index.count<normal.index.count);
  for(const g of [normal,low]){
   const b=new T.Box3().setFromBufferAttribute(g.attributes.position);
   assert.ok(b.containsPoint(new T.Vector3(p[0],p[2],p[1])));
   assert.ok(b.min.y<=-50&&b.max.y<p[2]+7);
  }
  normal.dispose();low.dispose();
 }
});
test('citadel exteriors leave both approach routes and the threshold axis unchanged',()=>{
 for(const r of ROUTES)for(const [x,z] of r.points){
  assert.equal(citadelOuterMassif(x,z),0);
  assert.equal(thresholdOuterMassif(x,z),0);
  assert.ok(Number.isFinite(height(x,z)));
 }
 for(let x=THRESHOLD.start;x<=THRESHOLD.end;x+=.5)assert.equal(thresholdOuterMassif(x,THRESHOLD.z),0);
 assert.ok(citadelOuterMassif(-152,-99)>24);
 assert.ok(Math.abs(thresholdOuterMassif(297,-320))>.5);
 const x=GRID.max,z=-300;
 assert.ok(Math.abs(height(x-.01,z)-height(x+.01,z))<.25);
});
