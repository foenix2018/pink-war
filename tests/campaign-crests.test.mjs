import test from 'node:test';
import assert from 'node:assert/strict';
import {crownRadius,ridgeJoin,peakField} from '../dist/campaign-massif-sculpt.js';
import * as L from '../dist/m16-layout.js';
import {PRIMARY_PATH} from '../dist/m16-floor-spec.js';

test('summits have a continuous rounded crown, a long shoulder and the original outer skirt',()=>{
 assert.equal(crownRadius(0,0),0);
 assert.equal(crownRadius(1.2,0),1.2);
 assert.equal(crownRadius(0,-1.2),1.2);
 assert.ok(crownRadius(.01,0)/.01<.03);
 assert.ok(crownRadius(.32,0)<crownRadius(0,.32));
 const f=peakField([[0,0,180,76,64,0]],{seed:21,scale:1.12});
 const shoulder=[0,7,14,21].map(x=>f(x,0));
 assert.ok(Math.max(...shoulder)-Math.min(...shoulder)<8);
 assert.ok(f(14,0)-f(75,0)>58);
 const merge=(a,b)=>ridgeJoin(Math.max(a,b),Math.min(a,b));
 const dL=(merge(80,80)-merge(79.99,80))/.01,dR=(merge(80.01,80)-merge(80,80))/.01;
 assert.ok(Math.abs(dL-dR)<.005);
});
test('N16 preserves exact walkable heights, trail centre lines and extracted physics sample',()=>{
 const tr=L.createTraversal();
 for(const r of [{points:PRIMARY_PATH.points},...L.EXPLORATION]){
  for(let i=1;i<r.points.length;i++){
   const [x,z]=r.points[i-1],[u,v]=r.points[i];
   for(let j=0;j<=16;j++){
    const t=j/16;
    assert.equal(tr.height(x+(u-x)*t,z+(v-z)*t,0,12.01),12);
   }
  }
 }
 assert.equal(tr.height(135,110,0,12.2),12);
});
