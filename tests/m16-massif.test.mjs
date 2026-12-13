import test from 'node:test';
import assert from 'node:assert/strict';
import {alpineBedrock,alpineSurface,alpineShoulder} from '../dist/m16-massif.js';
import * as L from '../dist/m16-layout.js';
import {PRIMARY_PATH} from '../dist/m16-floor-spec.js';

test('massif irrégulier : plusieurs crêtes et vallons, pas un rebord de carte',()=>{
 assert.ok(alpineBedrock(225,195)-alpineBedrock(225,120)>70);
 assert.ok(alpineBedrock(225,195)-alpineBedrock(265,195)>48);
 const elevations=[];
 for(let x=-375;x<=375;x+=5){
  const y=alpineBedrock(x,-190);
  assert.ok(Number.isFinite(y));
  elevations.push(y);
 }
 assert.ok(Math.max(...elevations)-Math.min(...elevations)>80);
 for(const side of [-190,190]){
  for(let z=-185;z<=185;z+=5)assert.ok(Math.abs(L.terrainHeight(side+.01,z)-L.terrainHeight(side-.01,z))<.25);
 }
});
test('les neuf zones, le trajet principal et les sentiers conservent leurs niveaux',()=>{
 const routes=[{points:PRIMARY_PATH.points},...L.EXPLORATION];
 for(const r of routes)for(let i=1;i<r.points.length;i++){
  const [x,z]=r.points[i-1],[u,v]=r.points[i];
  for(let j=0;j<=32;j++)assert.equal(L.groundSample(x+(u-x)*j/32,z+(v-z)*j/32),12);
 }
 for(const floor of L.DECKS){
  for(const [x,z] of [[floor.x,floor.z],[floor.x1+1,floor.z1+1],[floor.x2-1,floor.z2-1]]){
   assert.equal(L.terrainHeight(x,z),floor.height);
   assert.equal(L.createTraversal().height(x,z,0,12.1),floor.height);
  }
 }
});
test('le bord taillé se fond dans la roche et la neige reste sur les flancs couchés',()=>{
 const y=alpineBedrock(203,180),grade={height:12};
 assert.equal(alpineShoulder(203,180,3.8,grade,y),12);
 assert.equal(alpineShoulder(203,180,40,grade,y),y);
 for(let x=-155;x<155;x+=13){
  const flat=alpineSurface(x,27,178,.99),wall=alpineSurface(x,27,178,.22);
  assert.equal(wall.snow,0);assert.ok(flat.snow>=wall.snow);assert.ok(wall.exposed>=flat.exposed);
 }
});
