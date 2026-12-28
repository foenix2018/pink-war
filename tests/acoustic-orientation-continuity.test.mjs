import test from 'node:test';
import assert from 'node:assert/strict';
import {audioMock} from './audio-mock.mjs';
import {enemySpatialMix} from '../dist/enemy-audio-profiles.js';
import {zoneMix,createRecordedZoneAudio} from '../dist/recorded-zone-audio.js';
import {m01Acoustics,SOURCES as M01} from '../dist/m01-acoustics.js';
import {m03RecordedMix,M03_AUDIO_SOURCES} from '../dist/m03-recorded-audio.js';
import {companionFlightMix} from '../dist/companion-flight-audio.js';
import {waterfallMix} from '../dist/nature-audio.js';
import {nearestRotorMix,servoMix} from '../dist/motor-sample-audio.js';
import {rangeVentMix} from '../dist/environment-machine-mix.js';
import {mixRefugeActivity,refugeRoom} from '../dist/aegis-refuge-acoustics.js';
import {rdPoint,rdLabPoint,RD_COLLIDERS} from '../dist/aegis-rd-layout.js';
import {segmentBox} from '../dist/world-collision.js';
const p={x:0,z:0,elevation:0},s={x:0,y:1.55,z:4};
const nearSource=(source)=>({x:source.x,z:source.z-3,elevation:0});
const find=(list,id)=>list.find(a=>a.id===id);
test('all existing recorded sources use the actual Three.js camera right vector for turns',()=>{
 const first=M01[0],third=M03_AUDIO_SOURCES.find(a=>a.id==='workshop-generator');
 const checks=[
 ['control',yaw=>enemySpatialMix(s,{x:0,y:1.55,z:0},yaw).pan],
 ['zone bed',yaw=>zoneMix(p,yaw,{},[{...s,id:'s',gain:1,r:20,room:'hall'}],()=> 'hall',()=>true).sources[0].pan],
 ['N1 generator',yaw=>find(m01Acoustics(nearSource(first),yaw,true).sources,first.id).pan],
 ['N3 generator',yaw=>find(m03RecordedMix(nearSource(third),yaw).sources,third.id).pan],
 ['companion',yaw=>companionFlightMix({...p,y:1.55},s,yaw).pan],
 ['waterfall',yaw=>waterfallMix(p,s,yaw).pan],
 ['rotor',yaw=>nearestRotorMix(p,1.55,yaw,[{x:0,z:4,elevation:1,form:'probe'}]).pan],
 ['lift',yaw=>servoMix(p,{...s,moving:true},yaw).pan],
 ['stand diffusers',yaw=>rangeVentMix({x:10.7,z:2,elevation:0},yaw).pan],
 ];
 for(const [name,mix] of checks){
  const right=mix(-Math.PI/2),left=mix(Math.PI/2);
  assert.ok(right>.25 && left<-.25,name+': right '+right+' left '+left);
 }
});
test('Z2 physical server, distribution and laboratory have local recorded ambience, with floor separation',()=>{
 const rack=rdPoint(-7,32.3),lab=rdLabPoint(-5.7,38.0);
 assert.equal(refugeRoom(rack,{apartmentV3:true}),'rd-grotte');assert.equal(refugeRoom(lab,{apartmentV3:true}),'rd-labo');
 for(const [position,id] of [[rack,'rd-server-hum'],[lab,'rd-nano-circulation']]){
  const mix=mixRefugeActivity(position,0,{apartmentV3:true});
  assert.ok(mix.sources.some(s=>s.id===id&&s.level>.001),id);
  assert.ok(!mixRefugeActivity({...position,elevation:0},0,{apartmentV3:true}).sources.some(s=>s.id.startsWith('rd-')));
  assert.ok(mix.sources.length<=3);
 }
 const elsewhere=rdPoint(0,8);
 assert.ok(!mixRefugeActivity(elsewhere,0,{apartmentV3:true,obstacles:RD_COLLIDERS,trace:segmentBox}).sources.some(s=>s.id.startsWith('rd-')));
});
function fixture(){
 const m=audioMock();const mk=(channels,length,rate)=>{const a=Array.from({length:channels},()=>new Float32Array(length));return {numberOfChannels:channels,length,sampleRate:rate,duration:length/rate,getChannelData:i=>a[i]};};
 m.ctx.createBuffer=mk;m.ctx.decodeAudioData=async()=>mk(1,1000,100);
 return {...m,fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})};
}
test('room bus does not schedule an identical automation on every frame and fades old loop with a hard resource cap',async()=>{
 const {ctx,nodes,fetchFile,calls}=fixture();let id='a';
 const audio=createRecordedZoneAudio(ctx,{files:{generator:'./audio/cc0-machinery/generator.ogg'},fetchFile,sourceCount:3,mix:()=>({sources:[{id,kind:'generator',level:.05,pan:.3,filter:7500}]})});
 await audio.ready;
 for(let i=0;i<60;i++){ctx.tick(1/60);audio.update(1/60,{active:true});}
 const master=nodes[0];assert.equal(master.gain.automation.length,1);assert.equal(calls.starts,1);
 id='b';ctx.tick(.16);audio.update(.16,{active:true});assert.equal(calls.starts,2);assert.equal(audio.stats().voices,1);
 const first=nodes.find(n=>n.kind==='buffer');assert.equal(first.disconnected,false);
 ctx.tick(.2);assert.equal(first.disconnected,true);
 for(let i=0;i<60;i++){ctx.tick(1/60);audio.update(1/60,{active:false});}
 assert.equal(master.gain.automation.length,2);assert.equal(master.gain.value,0);
 audio.update(.016,{active:true});assert.equal(master.gain.automation.length,3);assert.equal(calls.starts,2);
 audio.dispose();assert.equal(audio.stats().voices,0);
});
test('shared early-reflection room updates immediately at a new scene or distant checkpoint, not a stale prior room',async()=>{
 const {updateLaserRoomAudio,laserRoomState,disposeLaserAudio}=await import('../dist/laser-sound.js');
 const {ctx,nodes}=audioMock(),game={player:{x:0,z:0,elevation:0},acousticRoomAt:eye=>eye.x>10?'hall':'compact'};
 updateLaserRoomAudio(ctx,game);assert.equal(laserRoomState(ctx).room,'compact');
 ctx.tick(.03);game.player.x=20;updateLaserRoomAudio(ctx,game);assert.equal(laserRoomState(ctx).room,'hall');
 ctx.tick(.03);updateLaserRoomAudio(ctx,{player:{x:20,z:0,elevation:0},acousticRoomAt:()=> 'outdoor'});
 assert.equal(laserRoomState(ctx).room,'outdoor');assert.equal(nodes.filter(n=>n.kind==='delay').length,2);
 disposeLaserAudio(ctx);
});
test('N1 and N3 use the shared fading bus without losing mission power or reconstruction options',async()=>{
 const {createM01Acoustics}=await import('../dist/m01-acoustics.js'),{createM03RecordedAudio}=await import('../dist/m03-recorded-audio.js');
 for(const [create,options,off] of [
  [createM01Acoustics,{player:{x:-91,z:48},powered:true},{powered:false}],
  [createM03RecordedAudio,{player:{x:-28.1,z:-88.91},reconstruction:true,done:[]},{reconstruction:true,done:['chaine']}],
 ]){
  const {ctx,nodes,fetchFile,calls}=fixture(),audio=create(ctx,{fetchFile});await audio.ready;
  audio.update(.2,{active:true,...options});assert.ok(calls.starts>0);
  const old=nodes.filter(n=>n.kind==='buffer');
  ctx.tick(.2);audio.update(.2,{active:true,...options,...off});assert.equal(audio.stats().voices,0);
  assert.ok(old.every(n=>!n.disconnected));ctx.tick(.2);assert.ok(old.every(n=>n.disconnected));
  audio.dispose();audio.dispose();
 }
});
