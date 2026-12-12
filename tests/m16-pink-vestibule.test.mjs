import test from 'node:test';
import assert from 'node:assert/strict';
import {GATE} from '../dist/m16-objectives.js';
test('le fronton et le parvis sont hors du volume mobile, avec une voie continue',async()=>{
 const {pinkEntryPlan,ENTRY_BOOTH,ENTRY_BUFFERS}=await import('../dist/m16-pink-entry-finish.js');
 const {PROPS,groundSample}=await import('../dist/m16-layout.js');
 const p=pinkEntryPlan(GATE);
 assert.ok(p.fasciaZ-.27>p.leaf.maxZ);
 assert.ok(p.clearance>=GATE.height+.70);
 assert.ok(p.wetZ[0]>GATE.z&&p.openWidth===GATE.width);
 for(const id of [ENTRY_BOOTH,...ENTRY_BUFFERS]){
  const body=PROPS.find(p=>p.id===id);
  assert.ok(body);
  assert.ok(Math.abs(body.x-GATE.x)-body.w/2>5);
 }
 const route=Array.from({length:81},(_,i)=>GATE.z-12+.48*i);
 assert.ok(route.every(z=>Math.abs(groundSample(GATE.x,z)-GATE.y)<.06));
});
