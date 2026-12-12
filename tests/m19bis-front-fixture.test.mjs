import test from 'node:test';
import assert from 'node:assert/strict';
import {FRONT_FIXTURE_MESH} from '../dist/m19bis-front-fixture-mesh.js';
test('Blender bulkhead light stays small, shrouded and within exterior clearance',()=>{
 let faces=0;
 for(const [points,indices] of Object.values(FRONT_FIXTURE_MESH)){
  assert.equal(points.length%3,0);
  assert.equal(indices.length%3,0);
  assert.ok(indices.every(i=>Number.isInteger(i)&&i>=0&&i<points.length/3));
  for(let i=0;i<points.length;i+=3){
   assert.ok(Math.abs(points[i])<.9);
   assert.ok(Math.abs(points[i+1])<.19);
   assert.ok(points[i+2]>=-.06&&points[i+2]<.42);
  }
  faces+=indices.length/3;
 }
 assert.equal(faces,1176);
});

test('the bunker wall material has a bounded, separate texture triplet',async()=>{
 const {stat}=await import('node:fs/promises');
 const maps=await Promise.all(['diff','nor','rough'].map(channel=>stat(new URL(
  `../dist/assets/m19bis/bunker-coffrage_${channel}_512.jpg`,import.meta.url))));
 assert.ok(maps.every(m=>m.size>1000));
 assert.ok(maps.reduce((sum,m)=>sum+m.size,0)<100_000);
});
