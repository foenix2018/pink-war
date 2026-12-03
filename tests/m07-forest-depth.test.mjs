import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {riverInfo,terrainHeight} from '../dist/foret.js?v=m07-sols-v2';
import {m07ForestEdgePlan,pathClearance} from '../dist/m07-forest-depth.js';
test('forest edging is anchored to the grade and clear of both trails and the ford',()=>{
 for(const low of [false,true]){
  const p=m07ForestEdgePlan({low});
  assert.ok(p.length>=18,JSON.stringify(p));
  assert.deepEqual(new Set(p.map(x=>x.kind)),new Set(['wood','stone']));
  for(const a of p){
   assert.ok(pathClearance(a.x,a.z)>=4.2);
   assert.ok(riverInfo(a.x,a.z).d>=6.45);
   assert.ok(a.y===terrainHeight(a.x,a.z));
  }
 }
});
test('the forest sky is a real local lightweight texture',()=>{
 const s=statSync(new URL('../dist/assets/cc0-m07-env/sources-autumn-clearing.webp',import.meta.url));
 assert.ok(s.size>1000&&s.size<25*1024);
});
