import test from 'node:test';
import assert from 'node:assert/strict';
import {createM00Audio,sceneRoom,sceneMix} from '../dist/m00-scene-audio.js';
import {STAGES} from '../dist/m00-playable-state.js';
const stage=id=>STAGES.find(s=>s.id===id);
const at=(x,z,yaw=0)=>({x,z,yaw});
const item=(s,p,id)=>sceneMix(stage(s),p).find(x=>x.id===id);
function fake(){
 const nodes=[];const param=(value=0)=>({value,setTargetAtTime(v){this.value=v;}});
 const node=(type)=>{const n={type,connections:[],connected:true,connect(x){this.connections.push(x);return x;},disconnect(){this.connections=[];this.connected=false;}};nodes.push(n);return n;};
 const buf={duration:5,sampleRate:10,length:50,numberOfChannels:1,getChannelData:()=>new Float32Array(50)};
 const ctx={nodes,destination:node('destination'),currentTime:0,state:'running',resume:async()=>{},
 createGain(){return Object.assign(node('gain'),{gain:param()});},createDelay(max){return Object.assign(node('delay'),{delayTime:param(),max});},
 createBiquadFilter(){return Object.assign(node('filter'),{frequency:param()});},createStereoPanner(){return Object.assign(node('pan'),{pan:param()});},
 createBufferSource(){return Object.assign(node('source'),{start(){this.started=true;},stop(t){this.stopped=t??true;}});},
 createBuffer:()=>buf,decodeAudioData:async()=>buf};
 const fetcher=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)});
 return {ctx,fetcher};
}
test('real lobby cabin spatial threshold and all ten prequel spaces retain acoustics',()=>{
 assert.equal(sceneRoom(stage('lobby'),at(0,-5.7)),'hall');assert.equal(sceneRoom(stage('lift'),at(0,-6.8)),'compact');
 for(const s of STAGES){assert.ok(['outdoor','compact','corridor','hall'].includes(sceneRoom(s,s.spawn)));assert.ok(sceneMix(s,s.spawn).length<=2);}
});
test('blackout attenuates street, family apartment and elevator muffle outside sound',()=>{
 assert.deepEqual(sceneMix(stage('repli'),at(0,-40)).map(q=>q.id),['wind-night']);
 assert.ok(item('home-motif',at(0,0),'street').filter<1000);
 assert.ok(item('lift',at(0,-6.8),'street').gain<item('lobby',at(0,4),'street').gain);
 assert.ok(item('lift',at(0,-6.8),'street').filter<item('lobby',at(0,4),'street').filter);
});
test('machine hum and schoolyard change with listener location and orientation',()=>{
 const near=item('sample-ghju',at(0,-3.3),'power-hum'),far=item('lab-arrival',at(6,4),'power-hum');assert.ok(near.gain>far.gain*2);
 const a=item('school',at(-6,14,0),'schoolyard'),b=item('school',at(-6,14,Math.PI),'schoolyard');assert.ok(a.pan<-.5);assert.ok(b.pan>.5);assert.equal(item('school',at(-6,-100),'schoolyard').gain,0);
 const radio=item('adult-brief',at(-2,-2),'power-hum');assert.ok(radio.gain>item('adult-radio-entry',at(0,5),'air-room').gain*.5);
});
test('dry footsteps plus two bounded nonfeedback reflections, no new audio assets',async()=>{
 const {ctx,fetcher}=fake();const a=createM00Audio(ctx,{fetcher});await a.set(stage('lobby'),at(0,4));
 assert.equal(a.stats().room,'hall');assert.equal(a.stats().reflectionTaps,2);assert.equal(ctx.nodes.filter(n=>n.type==='delay').length,2);
 const lines=ctx.nodes.filter(n=>n.type==='delay');assert.ok(lines.every(n=>n.max===.25&&n.delayTime.value<=.25));assert.equal(lines[1].delayTime.value,.172);
 await a.set(stage('lift'),at(0,-6.8));assert.equal(lines[1].delayTime.value,.054);
 assert.equal(a.stats().loops,2);assert.equal(a.stepOutput.connections.length,2);
 assert.ok(await a.cue('click'));assert.equal(a.stats().oneShots,1);
 a.stopAll();assert.equal(a.stats().loops,0);assert.equal(a.stats().oneShots,0);a.dispose();assert.ok(ctx.nodes.filter(n=>n.type!=='destination').every(n=>!n.connected));
});
test('quiet beats fade all beds and keep retiring/sound nodes bounded',async()=>{
 const {ctx,fetcher}=fake();const a=createM00Audio(ctx,{fetcher});for(let i=0;i<20;i++){await a.set(stage('school'),at(-10,14));await a.set(stage('sample-ghju'),at(0,-3));assert.ok(a.stats().loops<=2);assert.ok(a.stats().retiring<=2);}
 await a.set(stage('sample-ghju'),at(0,-3),{quiet:true});assert.equal(a.stats().loops,0);assert.equal(a.stats().sources.length,0);a.stopAll();assert.equal(a.stats().retiring,0);a.dispose();
});
test('late fetch cannot play after pause or override latest position',async()=>{
 const {ctx}=fake();let release;const gate=new Promise(r=>release=r);
 const a=createM00Audio(ctx,{fetcher:()=>gate});const old=a.set(stage('school'),at(-6,14,0));const latest=a.set(stage('school'),at(-6,14,Math.PI));release({ok:true,arrayBuffer:async()=>new ArrayBuffer(2)});await Promise.all([old,latest]);assert.ok(a.stats().sources.find(x=>x.id==='schoolyard').pan>.5);assert.equal(a.stats().loops,2);a.dispose();
 let unblock;const gate2=new Promise(r=>unblock=r);const b=createM00Audio(ctx,{fetcher:()=>gate2});const p=b.set(stage('school'),at(-6,14));b.stopAll();unblock({ok:true,arrayBuffer:async()=>new ArrayBuffer(2)});await p;assert.equal(b.stats().loops,0);b.dispose();
});
test('cold one-shot decode cannot revive a previous paused cue',async()=>{
 const {ctx}=fake();let unblock;const gate=new Promise(r=>unblock=r);const a=createM00Audio(ctx,{fetcher:()=>gate});
 const old=a.cue('lift-close');a.stopAll();const fresh=a.cue('lift-close');unblock({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)});
 assert.equal(await old,false);assert.equal(await fresh,true);assert.equal(a.stats().oneShots,1);
 assert.equal(ctx.nodes.filter(n=>n.type==='source'&&n.started).length,1);a.dispose();
});
