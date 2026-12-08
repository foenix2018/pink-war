import test from 'node:test';
import assert from 'node:assert/strict';
import {graphicsProfile} from '../dist/renderer-policy.js';
import {hubMacProfile,refugeCameraClearance,createRefugeShadowCadence} from '../dist/hub-performance.js';
import {refugeStartupPolicy} from '../dist/refuge-startup.js';
import {segmentBox} from '../dist/game-logic.js';
import {ShootingRangeGame} from '../dist/shooting-range.js';

test('Mac hub presets cap the 3D canvas, preserve High and keep mobile unchanged',()=>{
 const browser={platform:'MacIntel',gpu:{}};
 const auto=graphicsProfile(browser,'auto');
 assert.equal(hubMacProfile(auto,'auto').maxPixels,380000);
 assert.equal(hubMacProfile(auto,'auto').preferWebGL,true);
 assert.equal(hubMacProfile(auto,'auto',{preferCompatible:false}).preferWebGL,false);
 const high=graphicsProfile(browser,'high');
 const ultra=hubMacProfile(high,'high');
 assert.equal(ultra.maxPixels,1450000);assert.equal(ultra.artQuality,'high');
 assert.equal(ultra.shadows,true);assert.equal(ultra.antialias,high.antialias);
 assert.equal(ultra.preserveFrameEffects,true);assert.equal(ultra.gradeSceneSamples,2);
 assert.equal(refugeStartupPolicy(high,{quality:'high'}).staged,false);
 const pc=graphicsProfile({platform:'Win32',gpu:{}},'high');assert.equal(hubMacProfile(pc,'high'),pc);
 assert.equal(refugeStartupPolicy(auto,{quality:'performance'}).render.maxPixels,300000);
 assert.equal(refugeStartupPolicy(graphicsProfile({...browser,maxTouchPoints:5},'auto')).render.maxPixels,550000);
});

test('planque camera rejects distant colliders without losing any door or wall stop',()=>{
 const make=(x,z,opts)=>({x,z,hx:.12,hz:.2,y:0,height:2,...opts});
 const start={x:0,y:1.4,z:0},end={x:.4,y:1.8,z:2.55};
 const distant=Array.from({length:300},(_,i)=>make(-i-4,9+i)),door=make(.22,1.3);
 const statics=[...distant,make(.03,.6,{kind:'Gym rameur'}),make(.39,2.2)],doors=[door];
 const exact=(skip)=>[...statics,...doors].reduce((r,b)=>{
  if(b.noCollision||b.kind===skip&&skip)return r;
  const hit=segmentBox(start,end,{...b,hx:b.hx+.10,hz:b.hz+.10});return hit===null?r:Math.min(r,Math.max(.10,hit-.04));
 },1);
 let tested=0;
 const actual=skip=>refugeCameraClearance(start,end,statics,doors,skip,(...args)=>{tested++;return segmentBox(...args);});
 assert.equal(actual('Gym rameur'),exact('Gym rameur'));assert.ok(tested<4);
 const closed=actual('Gym rameur');door.noCollision=true;
 assert.equal(actual('Gym rameur'),exact('Gym rameur'));assert.ok(actual('Gym rameur')>closed);
});

test('range clock and movement do not slow down at 10 fps; single press is not repeated',()=>{
 function run(hz){
  const g=new ShootingRangeGame([],()=>.5);g.trainingActive=true;
  for(let i=0;i<hz;i++)g.step(1/hz,{z:1});
  return {elapsed:g.trainingElapsed,displacement:g.player.z-22};
 }
 const normal=run(60),low=run(10);
 assert.ok(Math.abs(low.elapsed-normal.elapsed)<1e-8);
 assert.ok(Math.abs(low.displacement-normal.displacement)<1e-8);
 const g=new ShootingRangeGame([],()=>.5);g.step(.1,{crouchToggle:true});
 assert.equal(g.player.crouched,true);
});

test('refuge shadow maps keep resolution and refresh promptly on actual transitions',()=>{
 const cadence=createRefugeShadowCadence();
 assert.equal(cadence.due(0,{key:'fps'}),true);
 assert.equal(cadence.due(17,{key:'fps'}),false);
 assert.equal(cadence.due(90,{key:'fps',moving:true}),true);
 assert.equal(cadence.due(100,{key:'fps'}),false);
 assert.equal(cadence.due(101,{key:'overview'}),true);
 cadence.reset();assert.equal(cadence.due(120,{key:'overview'}),true);
});

test('iOS Ultra is opt-in in the two hubs and keeps the safe refuge staged',()=>{
 const ios={userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X)',platform:'iPhone',maxTouchPoints:5,gpu:{}};
 const raw=graphicsProfile(ios,'high');
 assert.equal(raw.artQuality,'low','campaign policy unchanged');
 assert.equal(raw.adaptive,false);
 const ultra=hubMacProfile(raw,'high');
 assert.deepEqual([ultra.iosUltra,ultra.hubUltra,ultra.artQuality,ultra.maxPixels],[true,true,'high',520000]);
 assert.equal(ultra.preferWebGL,true);
 assert.equal(ultra.preserveFrameEffects,true);
 assert.equal(ultra.adaptive,true);
 const refuge=refugeStartupPolicy(raw,{quality:'high'});
 assert.equal(refuge.staged,true);
 assert.equal(refuge.previewWidth,256);
 assert.equal(refuge.civilTextureEdge,512);
 assert.equal(refuge.render.iosUltra,true);
 assert.equal(refuge.render.shadows,true);
 const safe=refugeStartupPolicy(raw,{safe:true,quality:'high'});
 assert.equal(safe.render.iosUltra,undefined);
 assert.equal(safe.render.shadows,false);
 assert.equal(safe.startInFirstPerson,true);
 const compatible=graphicsProfile({...ios,rendererHint:'webgl'},'high');
 assert.equal(hubMacProfile(compatible,'high'),compatible);
 const auto=graphicsProfile(ios,'auto');
 assert.equal(hubMacProfile(auto,'auto'),auto);
 const android=graphicsProfile({userAgent:'Android Mobile',gpu:{}},'high');
 assert.equal(hubMacProfile(android,'high'),android);
});

test('phone atlas keeps idle maps cached and responds to a different refuge sector',()=>{
 const cadence=createRefugeShadowCadence({mobile:true});
 assert.equal(cadence.due(0,{key:'entry'}),true);
 assert.equal(cadence.due(180,{key:'entry'}),false);
 assert.equal(cadence.due(181,{key:'stairs',moving:true}),true);
 assert.equal(cadence.due(271,{key:'stairs',moving:true}),false);
 assert.equal(cadence.due(281,{key:'stairs',moving:true}),true);
});
