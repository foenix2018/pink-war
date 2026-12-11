import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m20-layout.js';
import {planRelayServices,renderRelayServices} from '../dist/m20-relay-services.js';

const room=L.ROOMS.find(r=>r.id==='sector-2'),p=planRelayServices(room,L.STORY_PROPS);
test('turbine service lids are flush and the crossing is outside the moving campaign objective',()=>{
 const boxes=[],rails=[],light=[];
 const stats=renderRelayServices(room,L.STORY_PROPS,{box:(...a)=>boxes.push(a),beam:(...a)=>rails.push(a),light:(...a)=>light.push(a)});
 const dev=L.objectiveStations().filter(x=>['s2-0','s2-1'].includes(x.id));
 const {deck,roof,serviceX,axisZ,machine}=p;
 assert.equal(stats.plates,5);assert.equal(stats.lifters,1);
 assert.ok(stats.minClearance>5.3&&stats.parts<70);
 const floor=boxes.filter(o=>o[1]<deck+1);
 assert.ok(floor.length>25);
 for(const [x,y,z,w,h,d] of boxes){
  assert.ok([x,y,z,w,h,d].every(Number.isFinite));
  assert.ok(Math.abs(x-room.x)+w/2<room.w/2&&Math.abs(z-room.z)+d/2<room.d/2);
  if(y-h/2<deck+1){
   assert.ok(y+h/2<=deck+.10);
   assert.equal(L.groundSample(x,z),deck);
   assert.ok(dev.every(s=>Math.hypot(s.face.x-x,s.face.z-z)>8));
  }else assert.ok(y-h/2>deck+5.25);
 }
 const lids=floor.filter(([x,y,z,w,h,d,m])=>x===serviceX&&m==='grate');
 assert.equal(lids.length,5);
 assert.ok(lids.every(([x,y,z,w])=>x+w/2<machine.x-machine.w/2));
 const pads=boxes.filter(([,y])=>y===roof-.034);
 assert.equal(pads.length,3);
 assert.ok(pads.every(([,y,,w,h])=>y+h/2>=roof));
 assert.ok(rails.every(([a,b])=>Math.min(a[1],b[1])>deck+5.25));
 assert.ok(light.every(([x,y,z])=>Math.abs(x-machine.x)<2.1&&Math.abs(z-axisZ)<.5&&y>deck+5));
});
