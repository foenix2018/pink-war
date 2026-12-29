import test from 'node:test';
import assert from 'node:assert/strict';
import {radioReadingSeconds,radioDisplaySeconds,radioPageOffsets,radioPageIndex} from '../dist/hologram-comms.js';
test('honors mission duration for visual paging, with at least seven seconds visibility when no next cue',()=>{
 assert.equal(radioReadingSeconds({text:'x'.repeat(250),left:9}),9);
 assert.equal(radioDisplaySeconds({text:'short',left:3.2}),7);
 assert.equal(radioReadingSeconds({text:'x'.repeat(150),left:3.55}),3.55);
 assert.equal(radioDisplaySeconds({text:'x'.repeat(300)}),20);
});
test('pages cover every pixel of a long line without a gap and finish on the last line',()=>{
 for(const h of [16.56,20,12.37])for(const rows of [4,6])for(let n=1;n<40;n++){
  const total=Math.round(n*h),visible=Math.round(rows*h),p=radioPageOffsets(total,visible,h);
  assert.equal(p[0],0); assert.ok(Math.abs(p.at(-1)-Math.max(0,total-visible))<2);
  for(let i=1;i<p.length;i++)assert.ok(p[i]-p[i-1]<=visible+1);
  assert.equal(radioPageIndex(0,9,p.length),0);assert.equal(radioPageIndex(8.99,9,p.length),p.length-1);
 }
});
test('negative or zero time cannot advance a page, late clock cannot overflow',()=>{
 assert.equal(radioPageIndex(-2,9,3),0);assert.equal(radioPageIndex(0,9,3),0);assert.equal(radioPageIndex(100,9,3),2);
});
