import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTouchOrbit, TOUCH_LOOK_HOLD,TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH} from '../dist/touch-orbit.js';
import {frameDelta,MAX_FRAME_DELTA} from '../dist/frame-timing.js';
import {setSensitivity} from '../dist/sensitivity-options.js';
import {ArenaGame} from '../dist/game-logic.js';
const src=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
function turn(hz,side=1){
 const orbit=createTouchOrbit({swipe:true});orbit.start(4,426,200,852);orbit.move(4,426+side*112,200);
 let yaw=0;for(let i=0;i<hz;i++)yaw+=orbit.step(frameDelta(1/hz))*TOUCH_LOOK_HOLD;
 orbit.end(4);assert.equal(orbit.step(1/hz),0);return yaw;
}
test('same held-look displacement in either direction at 8, 10, 15, 20, 30, 60 and 120 fps',()=>{
 setSensitivity('touch',100);
 for(const hz of [8,10,15,20,30,60,120])for(const side of [-1,1])assert.ok(Math.abs(turn(hz,side)-side*2.73)<1e-10,`${hz} fps, ${side}`);
 const o=createTouchOrbit({swipe:true});o.start(5,426,200,852);o.move(5,538,200);
 assert.equal(o.step(10),o.step(MAX_FRAME_DELTA));assert.equal(o.step(Infinity),0);o.reset();assert.equal(o.step(.125),0);
});
test('swipe and vertical look gains stay identical to N19 reference',()=>{
 const o=createTouchOrbit({swipe:true});o.start(1,430,200,852);
 assert.deepEqual(o.move(1,460,220),{fineX:45,deltaY:30});
 assert.equal(TOUCH_LOOK_YAW,.003);assert.equal(TOUCH_LOOK_PITCH,.0027);assert.equal(TOUCH_LOOK_HOLD,.65);
 setSensitivity('touch',140);try{assert.ok(Math.abs(turn(10)-2.73*1.4)<1e-10);}finally{setSensitivity('touch',100);}
});
test('real ArenaGame movement and mission timer at low frame cadence use elapsed time and bounded collision slices',()=>{
 const run=hz=>{
  const g=new ArenaGame([],()=>.5,{routes:[],lifts:[],height:()=>0,surfaces:[]});g.nextWave=Infinity;g.toSpawn=0;
  g.player.x=g.player.z=0;g.player.elevation=0;g.player.grounded=true;
  for(let i=0;i<hz*2;i++)g.step(frameDelta(1/hz),{z:-1,yaw:0});
  return {time:g.time,z:g.player.z,velocity:g.playerVelocity.z};
 };
 const ref=run(60);for(const hz of [8,10,15,20,30,120]){
  const a=run(hz);assert.ok(Math.abs(a.time-2)<1e-9);assert.ok(Math.abs(a.z-ref.z)<.12,`${hz} fps: ${JSON.stringify(a)} vs ${JSON.stringify(ref)}`);
 }
 console.log('2-second movement distance (metres):',JSON.stringify(Object.fromEntries([8,10,15,20,30,60,120].map(hz=>[hz,Math.abs(run(hz).z)]))));
});
test('N19 fixes the double multiplication of the integrated touch angle; interludes share campaign timing',()=>{
 const n19=src('niveau19.js');assert.match(n19,/dt=frameDelta\(elapsed,xr.active\)/);assert.match(n19,/orbit\*TOUCH_LOOK_HOLD\)\*sens/);assert.doesNotMatch(n19,/orbit\*TOUCH_LOOK_HOLD\*dt/);
 assert.match(src('i2-play.js'),/dt=frameDelta\(Math.max\(\.001,elapsed\)\)/);assert.match(src('i2-play.js'),/orbit=touch.step\(dt\)/);
 assert.match(src('niveau21.js'),/dt=frameDelta\(\(t-last\)\/1000,!!xr\?\.active\)/);
 assert.match(src('vallee-play.js'),/orbit=touch.step\(dt\)/);
});
test('collision and one-shot crouch stay safe on long frames',()=>{
 for(const hz of [8,10,60]){
  const g=new ArenaGame([{x:0,z:-1.6,y:0,hx:5,hz:.06,height:3}],()=>.5,{routes:[],lifts:[],height:()=>0,surfaces:[]});
  g.nextWave=Infinity;g.toSpawn=0;Object.assign(g.player,{x:0,z:0,elevation:0,grounded:true});
  for(let i=0;i<hz*2;i++)g.step(frameDelta(1/hz),{z:-1,yaw:0,sprint:true});
  assert.ok(g.player.z> -1.53,`wall crossed at ${hz} fps: ${g.player.z}`);
  g.step(frameDelta(1/hz),{z:0,crouchToggle:true});assert.equal(g.player.crouched,true);
 }
});
test('N19 HUD remaining, objective and interaction fallback avoid repeated DOM writes',()=>{
 const s=src('niveau19.js');
 for(const id of ['remaining','zone-title','use']){
  assert.ok(s.includes(`writeText($('${id}'),`));
  assert.doesNotMatch(s,new RegExp(`\\$\\('${id}'\\)\\.textContent\\s*=`));
 }
 assert.equal((s.match(/writeText\(\$\('remaining'\)/g)||[]).length,1);
 assert.match(s,/const remainingLabel=patrolInfo\.remaining&&!zoneDefendue\(\)\?/);
 assert.match(s,/hud\.setObjective\(/);assert.match(s,/hud\.setContext\(/);
});
