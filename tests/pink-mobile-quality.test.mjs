import test from 'node:test';
import assert from 'node:assert/strict';
import {gradeMobileRun,gradeMobileSuite,MOBILE_SCENARIOS} from '../tools/pink-mobile-quality.mjs';
function sample(delta=16.667){
 return {device:{model:'iPhone 14 Pro',physical:true,browser:'Safari',os:'test'},renderer:'webgpu',profile:'auto',
  revision:'test',scenario:'stand',presentedFrameIntervalsMs:Array(Math.ceil(610000/delta)).fill(delta),
  coldStartMs:[4030,4510,4100],crashes:0,contextLosses:0,
  checks:{touchControls:true,pauseResume:true,audioDirection:true,objectivesReadable:true,checkpointResume:true}};
}
test('emulation and short samples cannot pass the physical mobile target',()=>{
 const full=sample(),emulated={...full,device:{...full.device,physical:false}};
 assert.equal(gradeMobileRun(emulated).status,'unverified');
 assert.equal(gradeMobileRun({...full,presentedFrameIntervalsMs:[16.67,16.67]}).status,'unverified');
 assert.equal(gradeMobileRun({...full,presentedFrameIntervalsMs:[16.67,0]}).status,'invalid');
});
test('distinguishes sustained 60-class reference, credible 30 fallback, and degraded frame pacing',()=>{
 const full=sample(16.667);
 const pass=gradeMobileRun(full);assert.equal(pass.status,'reference');assert.equal(pass.stats.fps,60);
 assert.deepEqual([pass.stats.coldMedianMs,pass.stats.coldWorstMs],[4100,4510]);
 assert.equal(gradeMobileRun({...sample(33.34),renderer:'webgl2',profile:'performance'}).status,'fallback');
 for(let i=0;i<full.presentedFrameIntervalsMs.length;i+=40)full.presentedFrameIntervalsMs[i]=68;
 assert.equal(gradeMobileRun(full).status,'below-budget');
});
test('a session crash, lost GPU context or inaccessible UI cannot be masked by a good frame rate',()=>{
 const full=sample();
 assert.equal(gradeMobileRun({...full,crashes:1}).status,'blocked');
 assert.equal(gradeMobileRun({...full,contextLosses:1}).status,'blocked');
 assert.equal(gradeMobileRun({...full,checks:{...full.checks,touchControls:false}}).status,'blocked');
});
test('same revision must meet all four benchmark scenes',()=>{
 const all=MOBILE_SCENARIOS.map(s=>({...sample(),scenario:s}));
 assert.equal(gradeMobileSuite(all).status,'reference');
 assert.equal(gradeMobileSuite(all.slice(0,3)).status,'unverified');
 assert.equal(gradeMobileSuite([...all,{...all[0],crashes:1}]).status,'blocked');
 assert.equal(gradeMobileSuite([...all.slice(0,3),{...all[3],revision:'other'}]).mixedRevisions,true);
});
