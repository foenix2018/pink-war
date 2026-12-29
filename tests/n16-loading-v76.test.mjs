import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import * as L from '../dist/m16-layout.js?v=shared-navigation-v76';
import {ArenaGame} from '../dist/game-logic.js';
import {bodyOverlapsHeight,footprintContains,solidCollider} from '../dist/world-collision.js';
import {openFrameObstacles} from '../dist/open-frame-shots.js';

test('N16 heightfield raster matches every original navigation cell and gate state',()=>{
 const t=L.createTraversal(),nav=t.navigation,reference={...nav};delete reference.rasterizeSolid;
 const cols=L.buildCollisions({gateOpen:false}),baselineTraversal={...t,navigation:reference};
 let start=performance.now(),baseline=new ArenaGame(cols,()=>.5,baselineTraversal,'ghju'),before=performance.now()-start;
 start=performance.now();const fast=new ArenaGame(cols,()=>.5,t,'ghju'),after=performance.now()-start;
 assert.deepEqual(fast.navigation.solid,baseline.navigation.solid);
 assert.equal(fast.navigation.solid.length,36100);
 // Gate opened and checkpoint restored: new occupancy, same precise heightfield.
 for(const gateOpen of [true,false]){
  const raw=L.buildCollisions({gateOpen});
  start=performance.now();baseline.replaceObstacles(raw);const slowMs=performance.now()-start;
  start=performance.now();fast.replaceObstacles(raw);const fastMs=performance.now()-start;
  assert.deepEqual(fast.navigation.solid,baseline.navigation.solid,gateOpen?'open':'closed');
  assert.notEqual(fast.navigation.distance,baseline.navigation.distance);
  console.log('N16 navigation rebuild',JSON.stringify({gateOpen,slowMs,fastMs}));
 }
 assert.notEqual(fast.navigation.solid,baseline.navigation.solid);
 // Compare representative paths/wave routing rather than just totals.
 for(const pt of [L.START,...L.INTERACTIONS]){
  const idx=fast.navigation.nearestOpen(pt.x,pt.z);
  assert.equal(idx,baseline.navigation.nearestOpen(pt.x,pt.z));
 }
 console.log('N16 startup navigation-only',JSON.stringify({before,after,cells:fast.navigation.solid.length,colliders:cols.length}));
});
test('all N16 production layout importers use one canonical module; cache persists across rendering/mission callers',()=>{
 const dist=new URL('../dist/',import.meta.url),imports=[];
 for(const file of readdirSync(dist).filter(f=>f.endsWith('.js'))){
  const src=readFileSync(new URL(file,dist),'utf8');
  for(const match of src.matchAll(/from ['"]\.\/m16-layout\.js([^'"]*)['"]/g))imports.push({file,suffix:match[1]});
 }
 assert.equal(imports.length,9);assert.deepEqual([...new Set(imports.map(r=>r.suffix))],['?v=shared-navigation-v76']);
 const first=L.createTraversal(),second=L.createTraversal();
 assert.equal(first.navigation.rasterizeSolid,second.navigation.rasterizeSolid);
 assert.equal(L.chapterSpaces(),L.chapterSpaces());
 assert.equal(L.objectiveStations(),L.objectiveStations());
 for(const html of ['niveau16.html','niveau16-preview.html','niveau16-drone.html','m16-evacuation.html'])assert.match(readFileSync(new URL(html,dist),'utf8'),/loading-v76/);
});
