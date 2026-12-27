import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {createM02bisPad} from '../dist/m02bis-gamepad.js';
import {gamepadTravelMotion,gamepadRunBlend,gamepadRunning} from '../dist/gamepad-travel.js';
import {playerTravelSpeed,PLAYER_SPEEDS,ANALOG_RUN_SPEED,GAMEPAD_SPEED_MULTIPLIER,TOUCH_SPEED_MULTIPLIER} from '../dist/locomotion.js';
import {createLyluMotionRig} from '../dist/lylu-motion-rig.js';
const pad=()=>({id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)',mapping:'standard',index:0,connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))});
const game=()=>{const g=new ArenaGame([],()=>.5,{routes:[],lifts:[],height:()=>0,surfaces:()=>[]});g.nextWave=Infinity;g.toSpawn=0;g.player.x=g.player.z=0;g.player.elevation=0;g.player.grounded=true;return g;};
const speed=g=>Math.hypot(g.playerVelocity.x,g.playerVelocity.z);
function drive(pct,hz,{l3=false,fallback=false,aim=false}={}){
 const input=createPinkWarsInput(),p=pad(),keys=new Set(),g=game();input.read(1/hz,keys,[p]);
 p.axes[1]=-pct;p.buttons[10]={pressed:l3,value:Number(l3)};g.precisionAiming=aim;
 for(let i=0;i<hz*2;i++){
  const c=input.read(1/hz,keys,[p]);g.step(1/hz,{x:c.moveX,z:c.moveZ,gamepadMoving:c.gamepadMoving,gamepadRunBlend:fallback?undefined:c.gamepadRunBlend,sprint:c.sprint});
 }
 const c=input.read(1/hz,keys,[p]);return{speed:speed(g),blend:c.gamepadRunBlend,analog:g.analogPadRunning,sprint:g.movement.sprint,manual:c.sprint};
}
test('real desktop gamepad adapter + ArenaGame: 0/25/50/100% walks to runs without L3 on every simulation rate',()=>{
 const rows=[];
 for(const hz of [30,60,120]){
  const values=[0,.25,.5,1].map(pct=>drive(pct,hz));rows.push({hz,values});
  assert.equal(values[0].speed,0);assert.ok(values[1].speed>.15&&values[1].speed<.6);
  assert.ok(values[2].speed>1.0&&values[2].speed<2.1);
  assert.ok(Math.abs(values[3].speed-ANALOG_RUN_SPEED*GAMEPAD_SPEED_MULTIPLIER)<.01);
  assert.equal(values[2].analog,false);assert.equal(values[3].analog,true);assert.equal(values[3].sprint,true);assert.equal(values[3].manual,false);
  const optional=drive(1,hz,{l3:true});assert.ok(optional.speed>values[3].speed*1.25);
  assert.ok(Math.abs(drive(1,hz,{fallback:true}).speed-values[3].speed)<.005);
  assert.ok(drive(1,hz,{aim:true}).speed<values[3].speed);
 }
 for(let i=0;i<4;i++)assert.ok(Math.abs(rows[0].values[i].speed-rows[2].values[i].speed)<.006);
 console.log('Analog pad measured m/s:',JSON.stringify(rows));
});
test('stick transitions preserve inertia and actual authored walk/run switching without L3',()=>{
 const input=createPinkWarsInput(),p=pad(),keys=new Set(),g=game(),rig=createLyluMotionRig(),dt=1/60;
 input.read(dt,keys,[p]);let prev=0,maxDelta=0;const actual=[];
 try{
 for(const pct of [0,.25,.5,.75,1,.75,.5,.25,0]){
  p.axes[1]=-pct;
  for(let i=0;i<75;i++){
   const c=input.read(dt,keys,[p]);g.step(dt,{x:c.moveX,z:c.moveZ,gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,sprint:c.sprint});
   const v=speed(g);maxDelta=Math.max(maxDelta,Math.abs(v-prev));prev=v;
   rig.update(g.time,dt,{position:g.player,yaw:0,velocity:g.playerVelocity,ground:()=>0,moving:v>.025,sprint:g.movement.sprint,crouched:g.player.crouched});
  }
  actual.push({pct,speed:speed(g),clip:rig.nativeMotion,sprint:g.movement.sprint});
 }
 assert.ok(actual[2].clip==='walk');assert.ok(actual[4].clip==='run'&&actual[4].sprint);assert.ok(actual[8].speed<.003);assert.equal(actual[8].clip,'idle');assert.ok(maxDelta<.7);console.log('Real authored gait:',JSON.stringify(actual));
 }finally{rig.dispose();}
});
test('stick deadzone is radial, full side/back/diagonal respects limits, legacy inputs unaffected',()=>{
 assert.deepEqual(gamepadTravelMotion(.1,-.1),{x:0,z:0,runBlend:0});
 assert.equal(gamepadTravelMotion(1,0).runBlend,0);
 assert.equal(gamepadTravelMotion(0,1).runBlend,1);
 const d=gamepadTravelMotion(1,-1);assert.ok(Math.abs(Math.hypot(d.x,d.z)-1)<1e-8);assert.ok(d.runBlend>0&&d.runBlend<1);
 assert.equal(gamepadRunning(true,true,{speed:2.9,runBlend:.3}),true);assert.equal(gamepadRunning(true,false,{speed:2.9,runBlend:.3}),false);
 function calc(control){const g=game();for(let i=0;i<180;i++)g.step(1/60,control);return speed(g);}
 assert.ok(Math.abs(calc({z:-1})-PLAYER_SPEEDS.walk)<.01);
 assert.ok(Math.abs(calc({z:-1,sprint:true})-PLAYER_SPEEDS.sprint)<.01);
 assert.ok(Math.abs(calc({z:-1,touchMoving:true})-PLAYER_SPEEDS.walk*TOUCH_SPEED_MULTIPLIER)<.01);
 assert.ok(Math.abs(calc({z:-1,touchMoving:true,sprint:true})-PLAYER_SPEEDS.sprint*TOUCH_SPEED_MULTIPLIER)<.01);
 assert.ok(Math.abs(calc({z:-1,xrRunBlend:.8,gamepadMoving:true})-playerTravelSpeed({xr:{runBlend:.8}})*GAMEPAD_SPEED_MULTIPLIER)<.01,'XR unchanged');
 const input=createPinkWarsInput(),p=pad();input.read(1/60,new Set(),[p]);p.axes[1]=-.5;const c=input.read(1/60,new Set(['KeyW']),[p]);assert.equal(c.gamepadMoving,false);assert.equal(c.gamepadRunBlend,0);
 const m=createM02bisPad();const q=pad();m.poll(q);for(const n of [.25,.5,1]){q.axes[1]=-n;assert.deepEqual(m.poll(q).move,gamepadTravelMotion(0,-n));}
});
