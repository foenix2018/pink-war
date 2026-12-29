import test from 'node:test';
import assert from 'node:assert/strict';
import {createFPSMotion,applyFPSCameraMotion} from '../dist/fps-motion.js';
import {createFootfallCadence,footfallLength} from '../dist/player-footfall-cadence.js';
const PI=Math.PI, near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<=t,`${a} vs ${b}`);
const phaseDist=p=>Math.min(p%PI,PI-p%PI);
for(const [label,speed,crouched] of [['walk',3,false],['crouch',1.8,true],['run',6,false]]){
 test(`${label}: physical footfalls and FPS absorption share one stride at 8–120 Hz`,()=>{
  for(const hz of [8,10,20,30,60,120]){
   const fps=createFPSMotion({reduced:false}),cad=createFootfallCadence(),dt=1/hz;
   let steps=0,turns=0,prev=0;
   for(let i=0;i<=hz*10;i++){
    const t=i/hz,p={x:0,z:-speed*t,grounded:true,crouched};
    const hit=cad.step(dt,p);
    const state=fps.update({time:t,dt:i?dt:0,velocity:{x:0,z:-speed},grounded:true,crouched,sprinting:!crouched&&speed>3.2});
    const phase=fps.stridePhase;
    // Unwrap one half-turn per step, allowing the last boundary's FP epsilon.
    const delta=phase<prev?phase+2*PI-prev:phase-prev;
    turns+=delta/PI;prev=phase;
    if(hit){
     steps++;
     assert.ok(phaseDist(phase)<=PI*speed*dt/footfallLength(speed,crouched)+1e-6);
     if(hz>=60)assert.ok(state.cameraY<0,`foot strike should compress camera at ${hz} fps`);
    }
   }
   assert.equal(steps,Math.floor(speed*10/footfallLength(speed,crouched)+1e-6));
   near(turns,speed*10/footfallLength(speed,crouched),1e-7);
  }
 });
}
test('walk to crouch to sprint preserves distance-driven phase rather than jumping to a fixed frequency',()=>{
 const fps=createFPSMotion({reduced:false}),cad=createFootfallCadence(),dt=1/60,p={x:0,z:0,grounded:true};
 let expected=0,steps=0,t=0;
 cad.step(dt,p);fps.update({time:0,dt:0});
 for(const [speed,crouched] of [[2.4,false],[1.8,true],[6.2,false],[3.1,false]]){
  p.crouched=crouched;
  for(let i=0;i<60;i++){
   p.z-=speed*dt;t+=dt;expected+=speed*dt/footfallLength(speed,crouched);
   if(cad.step(dt,p))steps++;
   fps.update({time:t,dt,velocity:{x:0,z:-speed},grounded:true,crouched,sprinting:speed>4});
   near(fps.stridePhase,(expected*PI)%(2*PI),1e-7);
  }
 }
 assert.equal(steps,Math.floor(expected+1e-7));
});
const camera=()=>({userData:{},position:{y:1.67},rotation:{x:0,z:0}});
const sample=(c,g)=>{c.position.y=1.67;c.rotation.z=0;applyFPSCameraMotion(c,g);return c.position.y-1.67;};
test('committed camera displacement is authoritative: pushing a wall is silent and still even if intent is high',()=>{
 const c=camera(),g={time:0,player:{x:0,z:0,elevation:0,grounded:true,yaw:0},playerVelocity:{x:0,z:-6},movement:{sprint:true}};
 sample(c,g);
 for(let i=1;i<=180;i++){
  g.time=i/60;
  near(sample(c,g),0);
 }
 assert.equal(c.userData.fpsMotion.driver.stridePhase,0);
 for(let i=181;i<=240;i++){
  g.time=i/60;g.player.z-=.05;sample(c,g);
 }
 assert.ok(c.userData.fpsMotion.driver.stridePhase>0);
 const phase=c.userData.fpsMotion.driver.stridePhase,y=sample(c,g);
 near(sample(c,g),y);near(c.userData.fpsMotion.driver.stridePhase,phase);
});
test('lift, slide, vault and jetpack suppress only walking cadence; teleport or long stall resets the history',()=>{
 const c=camera(),g={time:0,player:{x:0,z:0,elevation:0,grounded:true,yaw:0},playerVelocity:{x:0,z:-5},movement:{sprint:true}};
 sample(c,g);
 for(let i=1;i<=45;i++){g.time=i/60;g.player.z-=.08;sample(c,g);}
 for(const flag of ['onLift','sliding','mantle','jetpackActive']){
  g.player[flag]=true;
  for(let i=0;i<30;i++){g.time+=1/60;g.player.z-=.08;near(sample(c,g),0);near(c.userData.fpsMotion.driver.stridePhase,0);}
  g.player[flag]=false;
  g.time+=1/60;sample(c,g);near(c.userData.fpsMotion.driver.stridePhase,0);
 }
 g.player.z=500;g.time+=1/60;near(sample(c,g),0);near(c.userData.fpsMotion.driver.stridePhase,0);
 g.player.z-=.5;g.time+=.7;near(sample(c,g),0);near(c.userData.fpsMotion.driver.stridePhase,0);
});
test('true landing still absorbs impact and reduced motion and tracked view remain protected',()=>{
 const normal=createFPSMotion({reduced:false}),reduced=createFPSMotion({reduced:true});let maxN=0,maxR=0;
 for(let i=0;i<120;i++){
  const t=i/60,opts={time:t,dt:1/60,velocity:{z:-3},grounded:true};
  maxN=Math.max(maxN,Math.abs(normal.update(opts).cameraY));
  maxR=Math.max(maxR,Math.abs(reduced.update(opts).cameraY));
 }
 assert.ok(maxR<maxN*.25);
 normal.update({time:2,dt:.05,grounded:false,verticalSpeed:-8});
 const landed=normal.update({time:2.05,dt:.05,grounded:true,verticalSpeed:0});
 assert.ok(landed.cameraY<-.02);near(normal.stridePhase,0);
 normal.update({time:2.1,dt:.05,tracked:true,velocity:{z:-7}});
 near(normal.state.cameraY,0);near(normal.stridePhase,0);
});
test('an invalid game clock or view handoff cannot retain or strand camera history',()=>{
 const c=camera(),g={time:0,player:{x:0,z:0,elevation:0,grounded:true,yaw:0},playerVelocity:{x:0,z:-5}};
 sample(c,g);
 g.time=.05;g.player.z=-.2;sample(c,g);assert.ok(c.userData.fpsMotion.driver.stridePhase>0);
 g.time=NaN;near(sample(c,g),0);assert.equal(c.userData.fpsMotion,undefined);
 g.time=.1;near(sample(c,g),0);
 g.time=.15;g.player.z=-.4;sample(c,g);assert.ok(c.userData.fpsMotion.driver.stridePhase>0);
 c.position.y=1.67;applyFPSCameraMotion(c,g,{active:false});near(c.position.y,1.67);assert.equal(c.userData.fpsMotion,undefined);
});
test('N19 film and pause handoffs clear the FPS presentation and the real step clock',async()=>{
 const {readFileSync}=await import('node:fs');
 const {resetFPSCameraMotion}=await import('../dist/fps-motion.js');
 const c=camera(),g={time:0,player:{x:0,z:0,elevation:0,grounded:true,yaw:0}};
 sample(c,g);g.time=.05;g.player.z=-.2;sample(c,g);
 const y=c.position.y;resetFPSCameraMotion(c);near(c.position.y,y);
 assert.equal(c.userData.fpsMotion,undefined);
 const n19=readFileSync(new URL('../dist/niveau19.js',import.meta.url),'utf8');
 for(const name of ['enterOrdreFilm','endOrdreFilm']){
  const start=n19.indexOf('function '+name+'()'),end=n19.indexOf('\n }',start),body=n19.slice(start,end);
  assert.match(body,/resetFPSCameraMotion\(camera\)/);
  assert.match(body,/resetCampaignHeroMotion\(game\)/);
  assert.match(body,/playerFootfalls\.reset\(\)/);
 }
 assert.match(n19,/function setPaused\(on\)\{paused=on;pad\.reset\(\);if\(on\)\{resetFPSCameraMotion\(camera\)/);
});
