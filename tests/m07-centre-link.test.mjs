import test from 'node:test';
import assert from 'node:assert/strict';
import {CENTRE_WALK,WALK_CANOPIES,centrePaverPlan,centreLinkColliders,isCentreLinkPaving} from '../dist/m07-centre-link.js';
import {CENTRE} from '../dist/foret.js';
import {buildCollisions,createTraversal} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';

test('the joined concrete plates never overlap and both new junctions meet pre-existing paving',()=>{
 const {tiles,under}=centrePaverPlan();
 const overlap=([a,b,c,d],[x,y,z,t])=>Math.min(b,y)-Math.max(a,x)>1e-6&&Math.min(d,t)-Math.max(c,z)>1e-6;
 assert.ok(tiles.length>=15);
 for(const [i,t] of tiles.entries()){
  assert.ok(t[1]-t[0]>.75&&t[3]-t[2]>.21);
  assert.ok(under.some(u=>t[0]>=u[0]&&t[1]<=u[1]&&t[2]>=u[2]&&t[3]<=u[3]));
  assert.ok(tiles.slice(i+1).every(u=>!overlap(t,u)));
 }
 for(const [x,z] of [[67.20,-22.4],[67.02,-10.65],[70.7,-6.69],[67.48,-5.30]])assert.ok(isCentreLinkPaving(x,z));
 assert.ok(!isCentreLinkPaving(72.5,-21.5));
 assert.equal(CENTRE_WALK[3][3],-5.18); // matches extraction court paving
 assert.ok(WALK_CANOPIES[1].x2<71.79); // clear of the separate clinic canopy
});
test('existing walk from the server door to the archives still works in both directions',()=>{
 const f=[[75,-22.45],[67.06,-22.45],[67.06,-7.2],[67.08,-6.52],[74.85,-6.52],[74.85,-7.41]];
 const obs=buildCollisions(),walk=createTraversal();
 assert.equal(centreLinkColliders(CENTRE.y).filter(c=>c.y>CENTRE.y+3).length,2);
 for(const pts of [f,[...f].reverse()]){
  const p={x:pts[0][0],z:pts[0][1],elevation:CENTRE.y,grounded:true};
  for(let i=1;i<pts.length;i++){
   const [ax,az]=pts[i-1],[bx,bz]=pts[i];
   for(let j=1;j<=60;j++){
    const x=ax+(bx-ax)*j/60,z=az+(bz-az)*j/60;
    p.elevation=walk.height(p.x,p.z);moveInArena(p,x-p.x,z-p.z,.55,obs);
    assert.ok(Math.hypot(p.x-x,p.z-z)<.1,`blocked at ${x},${z}`);
   }
  }
 }
});
