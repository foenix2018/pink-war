import test from 'node:test';
import assert from 'node:assert/strict';
import {addTerminalFurniture,TERMINAL_BENCH} from '../dist/m20-pixels-terminal-furniture.js';

test('bench keeps its exact existing dimensions and grounds its feet and drawer hangers',()=>{
 const box=[],cables=[],mats=Object.fromEntries(['enamel','black','slate','silver','olive','rust','rubber','bronze'].map(k=>[k,k]));
 const result=addTerminalFurniture(null,mats,(_,...p)=>box.push(p),(_,...p)=>cables.push(p));
 const [style,x,y,z,w,h,d]=box[0];
 assert.equal(w,TERMINAL_BENCH.width);
 assert.equal(d,TERMINAL_BENCH.depth);
 assert.ok(Math.abs(y+h/2-TERMINAL_BENCH.top)<1e-10);
 assert.equal(result.drawers,3);
 assert.equal(result.leads,3);
 assert.ok(result.parts<65);
 const feet=box.filter(([,,,,w,h])=>w===.156&&h===.073);
 assert.equal(feet.length,4);
 assert.ok(feet.every(([,,y,,,h])=>y-h/2<.022));
 const hangers=box.filter(([,,,,w,h])=>w===.047&&h===.085);
 assert.equal(hangers.length,2);
 assert.ok(hangers.every(([,,y,,,h])=>y+h/2>1.045&&y-h/2<.995));
 // Right-side leads remain behind the CRT glass plane and don't cross the knee opening.
 for(const [,pts] of cables)for(const [x,y,z] of pts){
  assert.ok([x,y,z].every(Number.isFinite));
  assert.ok(z<-.25&&Math.abs(x)<1.17&&y>.06&&y<1.31);
 }
 assert.ok(cables[0][1].some(([x,y,z])=>x===.748&&y===1.157&&z===-.459));
});
