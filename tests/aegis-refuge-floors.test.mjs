import test from 'node:test';
import assert from 'node:assert/strict';
import {DORM_ANNEX_DECKS,isDormAnnexId} from '../dist/aegis-resident-annex-layout.js';
import {REFUGE_DECKS} from '../dist/aegis-refuge-layout.js';
import {floorMetricUV,refugeFloorCells} from '../dist/aegis-refuge-floors.js';
import {refugeSurface} from '../dist/aegis-refuge-acoustics.js';

test('new finish cells exactly cover each existing traversable deck without overlap',()=>{
 const cells=refugeFloorCells();
 for(const deck of REFUGE_DECKS.slice(1)){
  // RD and the new collective dormitory have real Blender deck surfaces.
  if(deck.id.startsWith('rd-')||isDormAnnexId(deck.id)){assert.equal(cells.filter(c=>c.id===deck.id).length,0);continue;}
  const matches=cells.filter(c=>c.id===deck.id);
  assert.ok(matches.length);
  assert.ok(Math.abs(matches.reduce((sum,c)=>sum+(c.x2-c.x1)*(c.z2-c.z1),0)-(deck.x2-deck.x1)*(deck.z2-deck.z1))<1e-8);
  for(const [i,c] of matches.entries()){
   assert.equal(c.y,deck.y);assert.ok(c.x1>=deck.x1&&c.x2<=deck.x2&&c.z1>=deck.z1&&c.z2<=deck.z2);
   for(const b of matches.slice(i+1))assert.ok(c.x2<=b.x1||b.x2<=c.x1||c.z2<=b.z1||b.z2<=c.z1);
  }
 }
 assert.equal(DORM_ANNEX_DECKS.length,2);
 assert.ok(DORM_ANNEX_DECKS.every(d=>REFUGE_DECKS.some(x=>x.id===d.id)));
 assert.ok(cells.length<200);
 assert.equal(new Set(cells.map(c=>c.y+'/'+c.finish)).size,14);
 assert.ok(cells.some(c=>c.id==='resident-refuge'&&c.finish==='bathTile'));
});
test('the metric UV origin and the actual recorded footstep families follow the finish',()=>{
 assert.deepEqual(floorMetricUV(5,3,2,1.5),[2.5,-2]);
 assert.equal(refugeSurface({x:18.5,z:20,elevation:0}),'wood');
 assert.equal(refugeSurface({x:5.5,z:7,elevation:0}),'carpet');
 assert.equal(refugeSurface({x:.1,z:2,elevation:0}),'carpet');
 assert.equal(refugeSurface({x:.1,z:-2,elevation:0}),'wood');
 assert.equal(refugeSurface({x:17,z:22,elevation:-4.6}),'concrete');
 assert.equal(refugeSurface({x:-19.8,z:35,elevation:-9.2}),'carpet');
 assert.equal(refugeSurface({x:-7.45,z:30.2,elevation:-9.2}),'metal');
 assert.equal(refugeSurface({x:-20,z:46,elevation:-4.6}),'wood');
 assert.equal(refugeSurface({x:3,z:46,elevation:-4.6}),'carpet');
 assert.equal(refugeSurface({x:13,z:46,elevation:-4.6}),'metal');
 assert.equal(refugeSurface({x:40,z:32.75,elevation:-4.6}),'metal');
 assert.equal(refugeSurface({x:64,z:39,elevation:-4.6}),'metal');
});
