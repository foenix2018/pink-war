import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {DATA_Y,DATA_RACKS,DATA_Z,DATA_ROUTE} from '../dist/m19bis-data-plan.js';
import {DATA_DISPLAY_BAYS,DATA_PRACTICAL_ROWS,dataDisplayMount,addCathedralPracticals} from '../dist/m19bis-cathedral-finish.js';

test('six screens are the width of their own rack and face into the nave',()=>{
 assert.equal(new Set(DATA_DISPLAY_BAYS).size,6);
 for(const i of DATA_DISPLAY_BAYS){
  const r=DATA_RACKS[i],p=dataDisplayMount(r,DATA_Y);
  assert.ok(p.w<r.w&&p.x===r.x&&p.h+p.d/2<DATA_Y+r.h);
  assert.ok(Math.cos(p.yaw)*r.side<0);
  assert.ok(Math.abs(Math.abs(p.z-r.z)-r.d*.5)<.36);
  assert.ok(DATA_ROUTE.every(([,z])=>Math.abs(p.z-z)>6));
 }
});

test('overhead assemblies stay out of reach, and compact uses fewer batched fixtures',()=>{
 for(const low of [false,true]){
  let count=0,minY=Infinity;
  const n=addCathedralPracticals(T,{add(g){count+=g.index.count/3;g.computeBoundingBox();minY=Math.min(minY,g.boundingBox.min.y);g.dispose();},rod(){},box(){},z:DATA_Z,y:DATA_Y,low});
  assert.equal(n,(DATA_PRACTICAL_ROWS.length-(low?1:0))*2);
  assert.ok(count<8000&&count>6000);
  assert.ok(minY>DATA_Y+14);
 }
});
