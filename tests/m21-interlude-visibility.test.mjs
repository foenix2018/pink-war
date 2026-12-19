import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildSablesHub} from '../dist/m21-hub.js';
import {createSablesPatrols,onSablesServiceApproach} from '../dist/m21-patrols.js';
import {bodyOverlapsHeight,footprintContains,shotIntersection,solidCollider} from '../dist/world-collision.js';

test('the first lower contacts have real unobstructed placements, before and after the radio cut',()=>{
 const g=buildSablesHub(T,new T.Scene(),{low:true});
 g.setPower(true);g.setDoor('service',true,true);
 const solids=[...g.solids,...g.doorColliders()].map(o=>o.baseY===undefined?o:{...o,y:o.baseY});
 const eye={x:-9.10,y:5.20,z:53.15};
 for(const step of [6,7]){
  const queue=createSablesPatrols(true,step,()=>.5),spawns=[];
  assert.ok(onSablesServiceApproach({x:-11,z:50.5,elevation:3.52},{doorOpen:true}));
  assert.equal(queue.service(0),step===6?'radio':'local');
  const spawn=entry=>{if(entry.ambush)spawns.push(entry);return true;};
  for(let time=1;time<=8;time++)queue.update({time,step,inside:true,enemies:0,spawn,alarmAlive:4});
  const first=spawns.slice(0,3);
  assert.deepEqual(first.map(e=>e.form),['spectre','probe','trooper']);
  for(const entry of first){
   const flying=entry.form==='probe',elevation=flying?2.7:0;
   assert.ok(entry.path.some(([x,z])=>{
    const actor={x,z,elevation,bodyHeight:flying?1.08:1.8};
    if(!flying&&(!g.roofAt||g.roofAt(x,z,0)<2.08))return false;
    const target={x,y:elevation+(flying?.55:1.3),z};
    return !solids.some(b=>solidCollider(b)&&footprintContains(b,x,z,flying?.9:.52)&&bodyOverlapsHeight(actor,b))
       &&solids.every(b=>shotIntersection(eye,target,b)===null);
   }),entry.form);
  }
  if(step===7){assert.equal(spawns.length,3);assert.ok(spawns.every(x=>x.source==='local'));assert.equal(queue.stats().alarmPending,0);}
 }
});
