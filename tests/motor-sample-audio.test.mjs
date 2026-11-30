import test from 'node:test';
import assert from 'node:assert/strict';
import {nearestRotorMix,servoMix,createMotorAudio,MOTOR_FILES} from '../dist/motor-sample-audio.js';
import {existsSync} from 'node:fs';
test('rotor distance, thrust and damaged rotor state change sample mix',()=>{
 const l={x:0,z:0},p={form:'probe',x:3,z:0,elevation:.7};
 const near=nearestRotorMix(l,1.25,0,[p]);
 assert.ok(near.gain>0&&near.pan>0);
 assert.ok(nearestRotorMix(l,1.25,0,[{...p,motionX:8}]).rate>near.rate);
 assert.ok(nearestRotorMix(l,1.25,0,[{...p,rotorDestroyed:[true,false,false,false]}]).gain<near.gain);
 assert.equal(nearestRotorMix(l,1.25,0,[{...p,x:50}]),null);
 assert.equal(servoMix(l,{x:1,z:0,moving:false}),null);
 assert.ok(servoMix(l,{x:1,z:0,moving:true,speed:3}).gain>0);
 for(const f of Object.values(MOTOR_FILES))assert.ok(existsSync(new URL('../dist/'+f,import.meta.url)));
});
test('sample-only playback is limited to two loops and releases both',async()=>{
 let starts=0,stops=0;const param=()=>({value:0,setTargetAtTime(v){this.value=v;}}),node=()=>({connect(){},disconnect(){},gain:param(),pan:param()});
 const ctx={state:'running',currentTime:0,destination:{},decodeAudioData:async()=>({length:0,sampleRate:44100,duration:1}),createGain:node,createStereoPanner:node,createBufferSource(){return {...node(),playbackRate:param(),start(){starts++},stop(){stops++}}}};
 const audio=createMotorAudio(ctx,{servo:true,fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})});await audio.ready;
 for(let i=0;i<20;i++)audio.update({active:true,listener:{x:0,z:0},probes:[{form:'probe',x:3,z:0,elevation:.7}],lift:{x:1,z:0,moving:true}});
 assert.equal(starts,2);audio.mute();audio.dispose();assert.equal(stops,2);assert.equal(audio.stats.voices,0);
});
