import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {basinRockSites,buildBasinRockFaces} from '../dist/m19bis-basin-rock-faces.js';
import {height} from '../dist/m19bis-layout.js';
import {BASIN_DECKS} from '../dist/m19bis-basin-plan.js';

test('irregular rock relief never extends into the basin decks and remains bounded',()=>{
 const full=buildBasinRockFaces(T,height),low=buildBasinRockFaces(T,height,{low:true});
 assert.ok(full.triangles<6_000&&low.triangles<full.triangles);
 assert.deepEqual(basinRockSites(),basinRockSites());
 for(const site of basinRockSites())assert.ok(site.x+site.w*.5< -23);
 const pts=full.geo.getAttribute('position');
 for(let i=0;i<pts.count;i++)assert.ok(BASIN_DECKS.every(d=>Math.abs(pts.getX(i)-d.x)>d.hx+1));
});
test('tread texture maps are separate from rail plate and stay within the mobile payload budget',async()=>{
 const {stat}=await import('node:fs/promises');
 const maps=await Promise.all(['diff','nor','rough'].map(channel=>stat(new URL(
  `../dist/assets/m19bis/steel-tread-v2_${channel}_512.jpg`,import.meta.url))));
 assert.ok(maps.every(m=>m.size>1000));
 assert.ok(maps.reduce((sum,m)=>sum+m.size,0)<170_000);
});
