import {test} from 'node:test';
import assert from 'node:assert/strict';
import {footprintContains,segmentBox} from '../dist/world-collision.js';
import {
 M21_UPPER_CAVE_START as start,M21_UPPER_CAVE_EXIT as exit,M21_UPPER_CAVE_ROUTE as route,
 m21UpperCaveFloor as floor,m21UpperCaveSolids as obstacles,
} from '../dist/m21-upper-cave.js';

test('escape cave: continuous sloping floor, bent walk route and unobstructed door-to-exit approach',()=>{
 assert.equal(floor(start.x,start.z),14.6);
 assert.ok(Math.abs(floor(exit.x,exit.z)-exit.y)<.001);
 assert.equal(floor(0,49),null);
 assert.equal(floor(13,80),null);
 assert.ok(Math.max(...route.map(a=>a[1]))>3.7);
 const solids=obstacles(),walls=solids.filter(o=>o.kind!=='grotte-voute');
 for(let i=1;i<route.length;i++){
  const [za,xa,ya]=route[i-1],[zb,xb,yb]=route[i];
  assert.ok(Math.abs(yb-ya)/(zb-za)<.21);
  for(let n=0;n<=20;n++){
   const t=n/20,x=xa+(xb-xa)*t,z=za+(zb-za)*t,elevation=ya+(yb-ya)*t,y=elevation+1.6;
   assert.ok(Math.abs((floor(x,z)??999)-elevation)<1e-8);
   if(z>exit.z)continue;
   assert.ok(walls.every(w=>!footprintContains(w,x,z,.45)));
   assert.ok(solids.every(o=>segmentBox({x:x-.45,y,z},{x:x+.45,y,z},o)===null));
  }
 }
 assert.ok(solids.some(o=>o.kind==='grotte-balustrade-finale'&&o.z>exit.z));
});
