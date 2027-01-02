import test from 'node:test';
import assert from 'node:assert/strict';
import {civilCycle,civilTransferTime,createCivilTravelHeading} from '../dist/civil-directional-motion.js';
const phase=(n,t,d)=>{const [c,o]=civilCycle(n),a=(t/d-o)*c;return a-Math.floor(a);};
test('civil native takes share homologous gait phase across all moving transitions, including crouch double cycles',()=>{
 const clips=['walk','run','walkBack','runBack','walkLeft','walkRight','runLeft','runRight','crouchWalk','crouchBack','crouchLeft','crouchRight'];
 for(const a of clips)for(const b of clips)for(const t of [0,.16,.53,.74,1.05]){
  const oldPhase=phase(a,t,1.13),target=civilTransferTime(a,t,1.13,b,1.67),newPhase=phase(b,target,1.67);
  assert.ok(Math.min(Math.abs(oldPhase-newPhase),1-Math.abs(oldPhase-newPhase))<1e-10);
  assert.ok(target>=0&&target<1.67);
 }
 assert.equal(civilTransferTime('civil_idle',.4,1,'civil_walk',1),0);
});
test('civil heading follows the diagonal without changing cardinal unarmed side/back takes; no flicker near split',()=>{
 for(const hz of [30,60,120]){
  const rig=createCivilTravelHeading(),dt=1/hz;
  function settle(x,z,options={}){let t;for(let i=0;i<2*hz;i++)t=rig.step(dt,{x,z,speed:Math.hypot(x,z),moving:true,...options});return t;}
  let s=settle(1,-1);assert.equal(s.name,'walk');assert.ok(Math.abs(s.bias+Math.PI/4)<.002);
  s=settle(1,1);assert.equal(s.name,'walkBack');assert.ok(Math.abs(s.bias-Math.PI/4)<.002);
  s=settle(1,0);assert.equal(s.name,'walkRight');assert.ok(Math.abs(s.bias)<.002);
  s=settle(-1,0,{crouched:true});assert.equal(s.name,'crouchLeft');assert.ok(Math.abs(s.bias)<.002);
  s=settle(0,-4.1,{sprint:true});assert.equal(s.name,'run');assert.ok(Math.abs(s.bias)<.002);
  let name=settle(1.42,-1).name;
  for(let n=0;n<100;n++){s=rig.step(dt,{x:1.42+(n%2?.1:-.1),z:-1,moving:true,speed:1.75});assert.equal(s.name,name);}
  for(let i=0;i<hz;i++)s=rig.step(dt,{x:0,z:0,speed:0,moving:false,crouched:true});
  assert.equal(s.name,'crouchIdle');assert.ok(Math.abs(s.bias)<.002);
 }
});
test('frequency uses true stride in each clip and smooths changes at any frame rate',()=>{
 const run=(hz)=>{const m=createCivilTravelHeading();let old=0,s=0,maxDelta=0;for(let i=0;i<4*hz;i++){const speed=i<hz?1.6:i<2*hz?4.1:i<3*hz?1.1:0;const [nominal,dur,cycles]=i<hz?[1.6,1.0,1]:i<2*hz?[4.1,.7,1]:[2.15,1.67,2];s=m.rate(1/hz,speed,nominal,dur,cycles);assert.ok(Number.isFinite(s)&&s>=0&&s<=2.5);maxDelta=Math.max(maxDelta,Math.abs(s-old));old=s;}return {last:s,maxDelta};};
 for(const hz of [30,60,120])assert.ok(run(hz).last<.002);
 assert.ok(run(120).maxDelta<run(30).maxDelta);
});

test('civil run selection follows physical acceleration and retains the run until braking',()=>{
 const r=createCivilTravelHeading(),dt=1/60;
 const step=(speed,sprint,crouched=false)=>r.step(dt,{x:0,z:-speed,speed,moving:speed>0,sprint,crouched});
 assert.equal(step(1.1,true).name,'walk');assert.equal(step(2.98,true).name,'run');
 assert.equal(step(2.6,false).name,'run');assert.equal(step(2.32,false).name,'run');
 assert.equal(step(2.28,false).name,'walk');assert.equal(step(2.45,false).name,'walk');assert.equal(step(2.75,false).name,'run');
 assert.equal(step(1.1,false,true).name,'crouchWalk');assert.equal(step(0,false,true).name,'crouchIdle');
});

import {createCivilBodyYaw,createCivilClipBlend,civilBlendDuration} from '../dist/civil-directional-motion.js';
test('un demi-tour de caméra ne téléporte pas la silhouette civile, même au passage de ±pi',()=>{
 const a=(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y));
 for(const hz of [30,60,120]){
  const body=createCivilBodyYaw(),dt=1/hz,position={x:1,z:2};
  let yaw=0,world=body.step(dt,{yaw,position}),previous=world;
  yaw=Math.PI*.95;
  for(let i=0;i<hz*2;i++){
   world=yaw+body.step(dt,{yaw,position,moving:true});
   assert.ok(Math.abs(a(world,previous))<=6.2*dt+1e-8);
   previous=world;
  }
  assert.ok(Math.abs(a(world,yaw))<.003);
  yaw=-Math.PI*.98;
  world=yaw+body.step(dt,{yaw,position,moving:false});
  assert.ok(Math.abs(a(world,previous))<=4.2*dt+1e-8);
  position.x=100;
  assert.ok(Math.abs(body.step(dt,{yaw,position}))<.001,'le changement de salle ne crée pas de rotation retardée');
  body.reset();assert.equal(body.step(dt,{yaw,position,active:false}),0);
 }
});
test('les transitions interrompues ne repartent jamais à 100 % et gardent les poids normalisés',()=>{
 const f=createCivilClipBlend(),check=({weights})=>{assert.ok([...weights.values()].every(w=>w>=0&&w<=1));assert.ok(Math.abs([...weights.values()].reduce((a,b)=>a+b,0)-1)<1e-8);};
 let result=f.start(new Map([['civil_walk',1]]),'civil_run',.22);check(result);
 result=f.sample(.06);check(result);const old=new Map(result.weights);
 result=f.start(old,'civil_crouchWalk',.25);check(result);
 for(const [name,w]of old)assert.ok(Math.abs(result.weights.get(name)-w)<1e-8);
 for(let i=0;i<5;i++){result=f.sample(1/60);check(result);}
 result=f.start(result.weights,'civil_walk',.25);check(result);
 result=f.sample(1);check(result);assert.equal(result.done,true);assert.equal(result.weights.get('civil_walk'),1);
 assert.ok(civilBlendDuration('civil_run','civil_crouchWalk')>civilBlendDuration('civil_walkLeft','civil_walkRight'));
});
