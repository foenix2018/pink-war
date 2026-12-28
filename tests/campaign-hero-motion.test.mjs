import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from '../dist/campaign-hero-motion.js';
import {createFPSMotion,applyFPSCameraMotion} from '../dist/fps-motion.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createLyluMotionRig} from '../dist/lylu-motion-rig.js';
import {COLLISIONS,START,createTraversal,height} from '../dist/m19bis-layout.js';
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const src=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

test('committed displacement, not input or final substep, when wall clips a frame or stick is released',()=>{
 const game={time:1,player:{x:0,z:0,elevation:0,grounded:true},playerVelocity:{x:20,z:0},movement:{sprint:true}};
 const first=campaignHeroMotion(game,{dt:.125});assert.equal(first.motion,undefined);assert.equal(first.moving,false);
 game.time+=.125;game.player.x=.25;game.playerVelocity.x=0;const actual=campaignHeroMotion(game,{dt:.125});
 near(actual.velocity.x,2);assert.equal(actual.moving,true);assert.equal(actual.sprint,true);
 game.time+=.125;const blocked=campaignHeroMotion(game,{dt:.125,sprintHint:true});assert.equal(blocked.speed,0);assert.equal(blocked.moving,false);assert.equal(blocked.sprint,false);
 game.time+=.125;game.player.z-=.36;game.movement.sprint=false;const stop=campaignHeroMotion(game,{dt:.125,sprintHint:true});near(stop.velocity.z,-2.88);assert.equal(stop.sprint,false);
 game.time+=.125;game.player.z-=.3;const explicit=campaignHeroMotion(game,{previous:{x:game.player.x,z:game.player.z+.3,y:0},dt:.125});near(explicit.speed,2.4);
});
test('committed crouch is forwarded to the authored gait, independently of stick or sprint intent',()=>{
 const g={time:1,player:{x:0,z:0,elevation:0,grounded:true,crouched:true},movement:{sprint:true}};
 campaignHeroMotion(g,{dt:.016});g.time+=.016;g.player.z-=.015;
 const pose=campaignHeroMotion(g,{dt:.016});assert.equal(pose.crouched,true);assert.equal(pose.sprint,false);
 const r=createLyluMotionRig();try{r.update(g.time,.016,{position:g.player,yaw:0,...pose});assert.match(r.nativeMotion,/^crouch/);}finally{r.dispose();}
 g.player.crouched=false;g.time+=.016;assert.equal(campaignHeroMotion(g,{dt:.016}).crouched,false);
});
test('ground probe uses exact authored support once per coordinate and only for visible body',()=>{
 let query=0;const g={time:0,player:{x:0,z:0,elevation:4},footGroundHeight(x,z,y){query++;return y+x*.1;}};
 const f=campaignHeroMotion(g,{dt:.016});near(f.ground(.2,.3,4),4.02);near(f.ground(.2,.3,4),4.02);assert.equal(query,1);
 g.time=.016;const next=campaignHeroMotion(g,{dt:.016});near(next.ground(.2,.3,4),4.02);assert.equal(query,2);
 g.time=.032;assert.equal(campaignHeroMotion(g,{dt:.016,ground:false}).ground,undefined);
 g.time=.048;g.player.z-=.05;const climb=campaignHeroMotion(g,{dt:.016,suppressed:true});assert.equal(climb.moving,false);assert.equal(climb.ground,undefined);
});
test('teleport, backward clock, zero time and camera re-entry reset without artificial stride',()=>{
 const g={time:1,player:{x:0,z:0,elevation:0},playerVelocity:{x:5,z:0}};
 campaignHeroMotion(g,{dt:.016});g.time+=.016;g.player.x=9;const t=campaignHeroMotion(g,{dt:.016});
 assert.equal(t.presentationSnap,true);assert.equal(t.speed,0);
 g.time=0;assert.equal(campaignHeroMotion(g,{dt:.016}).presentationSnap,true);
 resetCampaignHeroMotion(g);assert.equal(campaignHeroMotion(g,{dt:.016}).speed,0);
 const same=campaignHeroMotion(g,{dt:.016});assert.equal(same.speed,0);
});
test('reference N19 actual physics and native rig: committed full-frame gait at 8/10/20/60/120 fps',()=>{
 function simulate(hz){
  const g=new ArenaGame(COLLISIONS,()=>.5,createTraversal(),'lylu');
  g.player.x=START.x;g.player.z=START.z;g.player.elevation=height(START.x,START.z);g.player.yaw=START.yaw;g.nextWave=Infinity;g.toSpawn=0;
  const r=createLyluMotionRig();let physical=0,peakGap=0,dt=1/hz;
  const step={x:0,z:-1,yaw:START.yaw,moveYaw:START.yaw,gamepadMoving:true,gamepadRunBlend:1};
  try{
   const first=campaignHeroMotion(g,{dt:0});r.update(0,.016,{position:g.player,yaw:START.yaw,...first});
   for(let i=0;i<4*hz;i++){
    const p=g.player;const old={x:p.x,z:p.z,y:p.elevation};g.step(dt,step);const d=Math.hypot(p.x-old.x,p.z-old.z);physical+=d;
    const pose=campaignHeroMotion(g,{dt,previous:old});
    if(!pose.presentationSnap)near(pose.speed*dt,d,1e-6);
    r.update(g.time,dt,{position:p,yaw:START.yaw,...pose});
    near(r.root.position.x,p.x);near(r.root.position.z,p.z);
    assert.ok(r.actor.bones.every(b=>b.quaternion.toArray().every(Number.isFinite)));
    for(const f of r.feet){const q=f.getWorldPosition(new T.Vector3()),floor=g.footGroundHeight(q.x,q.z,p.elevation);if(Math.abs(floor-p.elevation)<.25)peakGap=Math.max(peakGap,floor-q.y);}
   }
   assert.ok(peakGap<.13,`foot immersion ${peakGap}`);
   near(r.locomotion.gait.distance,physical,.15);
   return {physical,gait:r.locomotion.gait.distance,motion:r.nativeMotion,time:g.time,peakGap};
  }finally{r.dispose();}
 }
 const ref=simulate(60);assert.ok(ref.physical>3,JSON.stringify(ref));
 for(const hz of [8,10,20,120]){const v=simulate(hz);near(v.time,4);assert.ok(Math.abs(v.physical-ref.physical)<.7,JSON.stringify(v));near(v.gait,v.physical,.15);}
});
test('FPS bob clock does not slow down below 20 fps and repeated camera sample is harmless',()=>{
 function sample(hz){const m=createFPSMotion();for(let i=0;i<4*hz;i++)m.update({time:(i+1)/hz,dt:1/hz,velocity:{x:0,z:-3.5},grounded:true,sprinting:true});return {...m.state};}
 const ref=sample(60);for(const hz of [8,10,20,120])for(const [k,v]of Object.entries(sample(hz)))near(v,ref[k],.00001);
 const cam=new T.PerspectiveCamera(),g={time:0,player:{grounded:true,yaw:0},playerVelocity:{x:0,z:-3.5},movement:{sprint:true}};
 cam.position.y=1.67;applyFPSCameraMotion(cam,g);g.time=.125;
 cam.position.y=1.67;cam.rotation.set(0,0,0);applyFPSCameraMotion(cam,g);const y=cam.position.y;
 cam.position.y=1.67;cam.rotation.set(0,0,0);applyFPSCameraMotion(cam,g);near(cam.position.y,y);
});
test('N19 animates once after committed physics and recovery, standard campaign uses same sample',()=>{
 const n=src('niveau19.js'),s=n.indexOf('game.step(dt,{coverMove'),a=n.indexOf('model.animate(game.time,travel.moving',s);
 assert.ok(s>0&&a>s&&n.indexOf('Retour au poste : rester sur les passerelles.',s)<a);
 assert.equal((n.match(/model\.animate\(game\.time/g)||[]).length,1);assert.match(n,/previous:\{x:px,z:pz,y:py\}/);assert.match(n,/playerCover.show\(false\);syncHeroRoot\(\);updateCamera\(\)/);assert.match(n,/if\(next==='third'\)syncHeroRoot\(\)/);
 for(const file of ['niveau3','niveau4','ligne9','niveau6','niveau7','niveau8','niveau9','niveau10','niveau11','niveau12','niveau13','niveau14','niveau15','niveau16','niveau17','niveau18']){
  const t=src(file+'.js');assert.match(t,/campaignHeroMotion\(game,\{dt,sprintHint:sprint,ground:view==='third'&&!xr\?\.active,suppressed\}\)/,file);assert.match(t,/model.animate\(game.time,travel.moving/,file);
 }
 assert.match(src('rlh-firefighter.js'),/flight.campaignClock \? .125 : .08/);
});
