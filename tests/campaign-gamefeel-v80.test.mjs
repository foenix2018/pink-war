import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {campaignGoldLook,campaignGoldMove,campaignGoldPointer,GOLD_LOOK_LIMIT} from '../dist/campaign-gold-look.js';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD,createTouchOrbit} from '../dist/touch-orbit.js';
import {setSensitivity,padLook,touchLook} from '../dist/sensitivity-options.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
const reference=(yaw,pitch,c,st,orbit,dt,sens)=>({yaw:yaw-(c.lookX*dt+st.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD)*sens,pitch:clamp(pitch-(c.lookY*dt+st.lookDY*TOUCH_LOOK_PITCH)*sens,-1.34,1.34)});
test('The reference is the unchanged actual N19 loop and calibrated shared adapter',()=>{
 const n=read('dist/niveau19.js'),a=read('dist/level2-input.js');
 assert.ok(n.includes('yaw-=(c.lookX*dt+st.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD)*sens;'));
 assert.ok(n.includes('pitch=clamp(pitch-(c.lookY*dt+st.lookDY*TOUCH_LOOK_PITCH)*sens,-1.34,1.34)'));
 assert.ok(a.includes('lookX:desktopAxis(normalized[2])*1.6*padLook()'));assert.ok(a.includes('lookY:desktopAxis(normalized[3])*1.35*padLook()'));
});
test('Gamepad horizontal/vertical: exact N19 for 30/60/120 simulated FPS, 40-200% user setting and optics',()=>{
 for(const rate of [30,60,120])for(const sensitivity of [40,100,200])for(const aim of [1,.28]){
  setSensitivity('pad',sensitivity);const c={lookX:1.6*padLook(),lookY:.8*1.35*padLook()};let a={yaw:0,pitch:0},b={...a};
  for(let i=0;i<rate;i++){a=campaignGoldLook(a.yaw,a.pitch,{controls:c,touch:{},orbit:0,dt:1/rate,sensitivity:aim});b=reference(b.yaw,b.pitch,c,{lookDX:0,lookDY:0},0,1/rate,aim);}
  near(a.yaw,b.yaw);near(a.pitch,b.pitch);
 }
});
test('A complete look-up/down reaches the same symmetric +/-76.78 degrees, in FPS or 3P',()=>{
 for(const view of ['fps','third']){let p=campaignGoldLook(0,0,{controls:{lookY:-3},dt:1}).pitch;near(p,GOLD_LOOK_LIMIT);p=campaignGoldLook(0,0,{controls:{lookY:3},dt:1}).pitch;near(p,-GOLD_LOOK_LIMIT);}
});
test('Touch portrait and landscape, fine drag + sustained hold, respect independent touch sensitivity',()=>{
 for(const width of [393,852])for(const setting of [40,100,200]){
  setSensitivity('touch',setting);setSensitivity('pad',200);const orbit=createTouchOrbit();orbit.start(1,width*.65,150,width);
  const d=orbit.move(1,width*.84,184),t={lookDX:d.fineX,lookDY:d.deltaY},held=orbit.step(1/60);
  const expected=reference(.4,-.25,{lookX:0,lookY:0},{...t},held,1/60,1);
  const actual=campaignGoldLook(.4,-.25,{controls:{},touch:t,orbit:held,dt:1/60,sensitivity:1});
  near(actual.yaw,expected.yaw);near(actual.pitch,expected.pitch);near(t.lookDX,0);near(t.lookDY,0);
  const next=campaignGoldLook(actual.yaw,actual.pitch,{touch:t,dt:1/60});near(next.yaw,actual.yaw);near(next.pitch,actual.pitch);
  orbit.reset();
 }
});
test('Mouse pointer uses N19 gain rather than unnecessary extra gain',()=>{
 const p=campaignGoldPointer(0,0,100,-100,1);near(p.yaw,-.3);near(p.pitch,.3);near(campaignGoldPointer(0,0,0,-9999,1).pitch,1.34);
});
test('Movement retains analog travel and bounds combined controller and touch just like N19',()=>{
 assert.deepEqual(campaignGoldMove({moveX:.25,moveZ:-.42},{}),{x:.25,z:-.42});
 assert.deepEqual(campaignGoldMove({moveX:.8,moveZ:-.9},{x:.7,z:-.6}),{x:1,z:-1});
 assert.deepEqual(campaignGoldMove({},{x:0,z:0}),{x:0,z:0});
});
test('Missing release-gated or suspended input never yields NaN or stale deltas',()=>{
 assert.deepEqual(campaignGoldLook(0,0,{controls:{lookX:NaN},touch:{lookDY:undefined},dt:1/60}),{yaw:0,pitch:0});
 const touch={lookDX:30,lookDY:22};campaignGoldLook(0,0,{touch});assert.deepEqual(touch,{lookDX:0,lookDY:0});
});
const levels=[3,4,6,7,8,9,10,11,12,13,14,15,16,17,18];
for(const n of levels)test(`N${n} real entry route, look pipeline, FPS/3P reset and pause boundary`,()=>{
 const s=read(`dist/niveau${n}.js`),h=read(n===7?'dist/foret.html':`dist/niveau${n}.html`);
 const active=[...h.matchAll(/import\(\s*['"]\.\/niveau(\d+)\.js\?v=([^'"\s]+)['"]\s*\)/g)];
 assert.equal(active.length,1,'one active campaign level module');
 assert.equal(Number(active[0][1]),n,'correct chapter entry');
 const revision=active[0][2],prefix={6:'queue-v87-r1-v84-',15:'pbr-v86-r1-v84-',17:'restore-v88-r1-v84-'}[n];
 if(prefix)assert.ok(revision.startsWith(prefix),'current chapter-specific cache bust');
 assert.ok(revision.endsWith(n===7?'-feel-v80-v89':'-feel-v80'),'current gameplay cache bust');
 if(n===7){assert.match(s,/\.\/foret\.js\?v=m07-vegetation-cache-v89/);assert.match(s,/\.\/m07-art\.js\?v=[^']+-v89/);}
 assert.match(s,/campaignGoldLook\(yaw,pitch,\{controls,touch,orbit:touchControls\?\.step\(dt\)\|\|0,dt,sensitivity\}\)/);
 assert.match(s,/campaignGoldMove\(controls,touch\)/);
 assert.equal(s.includes('controls.lookX*1.8'),false);
 assert.match(s,/if\(view!==selected\)\{resetFPSCameraMotion\(camera\);resetShoulderBoom\(camera\);/);
 assert.match(s,/touchControls\?\.reset\(\);pinkControls\.reset\(\);keys\.clear\(\);jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;/);
 if(n===17){
  assert.match(s,/function unpauseMission\(\)\{\s*if\(recovering\|\|!paused\)return;keys\.clear\(\);jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;/);
  assert.match(s,/\.\/m17-context-recovery\.js\?v=88/);
 }else assert.match(s,/function unpauseMission\(\)\{\s*if\(!paused\)return;keys\.clear\(\);jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;/);
 assert.ok(s.includes('mountCombatHud')||s.includes('mountCombatHud'));
 assert.ok(s.includes('game.step(dt,'));
});
