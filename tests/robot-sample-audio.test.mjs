import test from 'node:test';
import assert from 'node:assert/strict';
import {ROBOT_SAMPLES,robotSamplePlan,robotShutdownSpatial,createRobotShutdownAudio,loadRobotSamples} from '../dist/enemy-shutdown-audio.js';
import {existsSync} from 'node:fs';
for(const file of Object.values(ROBOT_SAMPLES))test('Local audio '+file,()=>assert.ok(existsSync(new URL('../dist/'+file,import.meta.url))));
test('All robotic cue variants use only approved local samples',()=>{
 for(const form of ['stalker','brute','sentinel','bulwark','seer','probe'])for(const kind of ['fault','glitch','blast','debris'])for(let i=0;i<2;i++){
  const plan=robotSamplePlan(kind,form,i);assert.ok(plan.length);
  for(const p of plan){assert.ok(ROBOT_SAMPLES[p.key]);assert.ok(p.rate>0&&p.duration>0&&p.gain>=0&&p.gain<=1&&p.delay>=0);}
 }
 assert.notEqual(robotSamplePlan('glitch','stalker',0)[0].key,robotSamplePlan('glitch','stalker',1)[0].key);
 assert.deepEqual(robotSamplePlan('invalid'),[]);
 assert.ok(robotSamplePlan('blast','brute')[0].rate<robotSamplePlan('blast','probe')[0].rate);
 assert.equal(robotSamplePlan('blast','brute')[0].key,'blast');
 assert.equal(robotSamplePlan('debris','probe')[0].key,'light');
 assert.equal(robotSamplePlan('debris','brute')[0].key,'medium');
 assert.deepEqual(robotSamplePlan('shutdown'),[]);
 assert.ok(Object.values(ROBOT_SAMPLES).every(p=>!p.includes('force-field')&&!p.includes('computer-noise')));
 assert.ok(robotShutdownSpatial({x:0,y:1.5,z:0},{x:0,z:0,elevation:0}).gain>robotShutdownSpatial({x:50,y:1.5,z:0},{x:0,z:0,elevation:0}).gain);
});
test('Sample playback, capped voices and cleanup without oscillators',async()=>{
 let starts=0;const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){}});const node=()=>({connect(){},disconnect(){},gain:param(),pan:param(),frequency:param()});
 const ctx={state:'running',currentTime:0,destination:{},decodeAudioData:async()=>({duration:2}),createGain:node,createStereoPanner:node,createBiquadFilter:node,createBufferSource(){return {...node(),playbackRate:param(),start(){starts++},stop(){}}}};
 await loadRobotSamples(ctx,async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}));
 const c=createRobotShutdownAudio({getContext:()=>ctx,maxVoices:1});
 assert.equal(c.play('blast'),true);assert.equal(starts,2);assert.equal(c.play('blast'),false);c.stop();assert.equal(c.stats().active,0);
 c.dispose();assert.equal(c.play('blast'),false);
});
