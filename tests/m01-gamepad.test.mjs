import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {M01_GAMEPAD,createM01PadSprint,m01StickMotion} from '../dist/m01-gamepad.js';

test('Rond interacts, Cross jumps and L3 toggles sprint until the stick centres',()=>{
 assert.deepEqual(M01_GAMEPAD,{interact:1,jump:0,sprint:10});
 const sprint=createM01PadSprint(),neutral=m01StickMotion(0,0),stick=m01StickMotion(0,-1);
 assert.equal(sprint.update(stick,false),false);
 assert.equal(sprint.update(stick,true),true);
 assert.equal(sprint.update(stick,false),true);
 assert.equal(sprint.update(neutral,false),false);
 assert.equal(sprint.update(stick,false),false);
 sprint.update(stick,true);assert.equal(sprint.update(stick,false,true),false);
 assert.deepEqual(m01StickMotion(.1,-.1),neutral);
});
test('analog walking, running and sprinting are distinct in both directions',()=>{
 const velocity=(raw,sprint=false)=>{
  const g=new ArenaGame([],()=>.5),stick=m01StickMotion(0,raw);
  for(let i=0;i<60;i++)g.step(1/60,{x:stick.x,z:stick.z,gamepadMoving:true,gamepadRunBlend:stick.runBlend,sprint});
  return Math.abs(g.playerVelocity.z);
 };
 for(const sign of [-1,1]){
  const walk=velocity(.45*sign),run=velocity(sign),sprint=velocity(sign,true);
  assert.ok(walk>0&&run>walk*2&&sprint>run*1.25,JSON.stringify({walk,run,sprint}));
 }
});
