import test from 'node:test';
import assert from 'node:assert/strict';
import {DATA,DOORS,START} from '../dist/m09-layout.js';
import {gardenGatePlates,GARDEN_GATE_PYLON as J,GARDEN_CONTROL_INSET as I} from '../dist/m09-sign-placements.js';

test('garden entry labels stay on the fixed pylon, clear of the vents and the opening poles',()=>{
 const door=DOORS[0],access=DATA.platforms.find(p=>p.id==='access');
 for(const p of gardenGatePlates(door,access)){
  assert.ok(p.y-p.h/2-.012>door.y+J.between[0]);
  assert.ok(p.y+p.h/2+.012<door.y+J.between[1]);
  assert.ok(p.w+.03<J.w&&Math.abs(p.x-door.x)-p.w/2>door.width/2);
  assert.ok(p.z<START.z&&p.yaw===0,'front faces the actual approach');
  assert.ok(Math.abs((p.z-.034)-(access.z+J.front+J.panelFront))<1e-8);
 }
});

test('actual Garden control displays fit into their own bay instead of covering glazing',()=>{
 assert.ok(I.frameWidth<I.bayWidth);
 assert.ok(I.centerY+I.frameHeight/2<I.bayY+I.bayHeight/2);
 assert.ok(I.centerY-I.frameHeight/2>I.bayY-I.bayHeight/2);
 assert.ok(I.clearHeight<I.frameHeight&&I.clearWidth<I.frameWidth);
});
