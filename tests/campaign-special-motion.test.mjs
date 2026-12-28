import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createLocalHeroMotion,campaignHeroMotion,resetCampaignHeroMotion} from '../dist/campaign-hero-motion.js';
import {createLyluMotionRig} from '../dist/lylu-motion-rig.js';
import {ArenaGame} from '../dist/game-logic.js';
import {creerTraversee,obstacles,hauteurIle,ETAPES} from '../dist/ile-plan.js';
import {creerChute,LARGAGE} from '../dist/ile-chute.js';
import '../dist/ile-entree.js';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
test('custom chapter tracker consumes actual movement, not an unrelated combat proxy, and preserves crouch',()=>{
 const tracker=createLocalHeroMotion();const p={x:0,z:0,elevation:0,crouched:false};
 let now=0;
 const model=createLyluMotionRig();
 try{
  for(const [hz,speed,crouch] of [[60,2.2,false],[8,4.375,false],[20,1.1,true],[60,0,true],[30,2.2,false]]){
   const dt=1/hz;let dist=0;const start=model.locomotion?.gait?.distance??0;
   for(let i=0;i<2*hz;i++){
    const prev={x:p.x,z:p.z,y:p.elevation};p.z-=speed*dt;p.crouched=crouch;now+=dt;dist+=speed*dt;
    const f=tracker.sample(p,{dt,previous:prev,sprint:speed>3.5});
    assert.equal(f.crouched,crouch);
    close(f.speed,speed);assert.equal(f.moving,speed>.035);assert.equal(f.sprint,!crouch&&speed>3.5);
    model.update(now,dt,{position:p,yaw:0,...f});
    close(model.root.position.z,p.z);
   }
   close(model.locomotion.gait.distance-start,dist,.15);
   if(crouch)assert.match(model.nativeMotion,/^crouch/);
  }
  // Recovery, trial view, aircraft and scene transfer never create a phantom stride.
  p.x+=12;let f=tracker.sample(p,{dt:.125,snap:true});assert.equal(f.presentationSnap,true);assert.equal(f.speed,0);
  p.z-=1;f=tracker.sample(p,{dt:.125,suppressed:true});assert.equal(f.moving,false);
  f=tracker.sample(p,{dt:0,active:false});assert.equal(f.presentationSnap,true);assert.equal(f.speed,0);
  p.z-=.1;f=tracker.sample(p,{dt:.05,previous:{x:p.x,z:p.z+.1,y:p.elevation}});close(f.speed,2);
 }finally{model.dispose();}
});
test('N19 actual island drop remains the live start and the native ground rig follows actual terrain displacement',()=>{
 const route=globalThis.pinkWarsPasseParIle;
 assert.equal(route(new URLSearchParams('character=lylu&source=campaign&creator=play&resume=0'),null),true);
 assert.equal(route(new URLSearchParams('ile=0'),null),false);
 const drop=creerChute({sol:hauteurIle});let time=0;const phases=new Set([drop.phase]);
 for(let i=0;i<1200&&drop.phase!=='pose';i++){drop.avancer(.05,0,0,0);time+=.05;phases.add(drop.phase);}
 assert.ok(phases.has('chute')&&phases.has('reacteurs')&&phases.has('pose'));assert.ok(time>20&&time<60);
 const g=new ArenaGame(obstacles(),()=>.5,creerTraversee(),'lylu');g.mode='campaign';g.reset('lylu');g.nextWave=Infinity;g.toSpawn=0;
 const start=ETAPES[0].depart;Object.assign(g.player,{x:start.x,z:start.z,elevation:hauteurIle(start.x,start.z),grounded:true});
 const rig=createLyluMotionRig();let travel=0;const dt=1/20;
 try{
  resetCampaignHeroMotion(g);rig.update(0,.016,{position:g.player,yaw:0,...campaignHeroMotion(g,{dt:0})});
  for(let i=0;i<50;i++){
   const p=g.player,prev={x:p.x,z:p.z,y:p.elevation};
   g.step(dt,{x:0,z:-.5,yaw:0,gamepadMoving:true,gamepadRunBlend:0});
   travel+=Math.hypot(p.x-prev.x,p.z-prev.z);const f=campaignHeroMotion(g,{dt,previous:prev});
   rig.update(g.time,dt,{position:p,yaw:0,...f});close(rig.root.position.x,p.x);close(rig.root.position.z,p.z);
  }
  assert.ok(travel>1);close(travel,rig.locomotion.gait.distance,.1);
 }finally{rig.dispose();}
});
test('all special player render entrypoints use committed travel while keeping the island fall branch',()=>{
 for(const n of ['m01bis-play.js','m02bis-play.js','ile-play.js','m01-creuset-play.js','i2-play.js','i3-play.js','niveau21.js','m20-v32-player.mjs']){
  const s=source(n);assert.match(s,/campaign-hero-motion\.js/,n);assert.match(s,/travel\.moving/,n);assert.match(s,/presentationSnap|\.\.\.travel/,n);
 }
 for(const n of ['m01bis-play.js','m02bis-play.js'])assert.match(source(n),/previous:dt\?heroPrior:undefined/);
 assert.match(source('ile-play.js'),/vol\?marche:travel\.moving/);
 assert.match(source('ile-play.js'),/vol\?\{fall:corps,jetpack:false/);
 const n20=source('m20-v32-player.mjs');assert.match(n20,/const changed=lastExterior!==null&&lastExterior!==exterior/);assert.match(n20,/motionDt=.*time-lastTime/);
 // Actual N20 packed entry uses the host module; its packed geometry is untouched.
 const html=source('niveau20.html');const pack=JSON.parse(html.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1]);
 const entry=JSON.parse(gunzipSync(Buffer.from(pack.__gzip__,'base64')))['v32-campaign-entry.mjs'];
 assert.match(entry,/hostImport\('m20-v32-player.mjs'\)/);assert.match(entry,/playerControl\.update\(\{position:playerPosition\(\)/);
});
