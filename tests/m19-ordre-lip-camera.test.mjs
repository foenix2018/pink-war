import test from 'node:test';
import assert from 'node:assert/strict';
import {ordreLipAt,syncOrdreCue} from '../dist/m19-ordre-lip-sync.js';
import {createTimedCampaignVoice,createVoiceIndex} from '../dist/campaign-voice.js';
import {ORDRE_FILM_LINES,ordreFilmFrame} from '../dist/m19-ordre-cinematic.js';
import {ORDRE_ROOM} from '../dist/m19bis-ordre-plan.js';
const beat={id:'a',speaker:'ORDRE',at:10,end:15},tracks={a:{clipId:'clip',hz:10,values:[0,255,128,0,0]}};
test('mouth motion follows actual recording position, stops in silence and never flaps during missing or delayed audio',()=>{
 assert.equal(ordreLipAt(beat,0,tracks),0);assert.equal(ordreLipAt(beat,.1,tracks),1);
 assert.ok(Math.abs(ordreLipAt(beat,.15,tracks)-.75098)<.001);
 assert.equal(ordreLipAt(beat,.4,tracks),0);
 assert.equal(ordreLipAt(beat,10,tracks),0);
 const cue={age:12,beat,speaking:true,lip:.8};
 assert.equal(syncOrdreCue(cue,null,{tracks}).lip,0);
 assert.equal(syncOrdreCue(cue,{id:'wrong',elapsed:.1},{tracks}).lip,0);
 assert.equal(syncOrdreCue(cue,{id:'clip',elapsed:.1},{tracks}).lip,1);
 assert.equal(syncOrdreCue(cue,{id:'clip',elapsed:.1},{tracks,paused:true}).lip,0);
 assert.ok(Math.abs(syncOrdreCue({...cue,age:10.1},null,{tracks,soundEnabled:false}).lip-1)<1e-8);
 assert.equal(syncOrdreCue({...cue,beat:{...beat,speaker:'GHJU'}},{id:'clip',elapsed:.1},{tracks}).lip,0);
});
test('exact WebAudio playback position is reported after decoding, not subtitle start time',async()=>{
 const ctx={state:'running',currentTime:7,destination:{},decodeAudioData:async()=>({duration:2}),createGain:()=>({gain:{value:0},connect(){},disconnect(){}}),createBufferSource(){return {connect(){},disconnect(){},start(){},stop(){}}}};
 const i=createVoiceIndex([{id:'clip',voice:'ordre',text:'Test',duration:2}]);
 const v=createTimedCampaignVoice({voiceIndex:i,getContext:()=>ctx,fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})});
 assert.equal(v.update({speaker:'ORDRE',text:'Test',at:0,end:3},0),true);
 assert.equal(v.playback,null);
 await new Promise(r=>setImmediate(r));assert.equal(v.playback.id,'clip');assert.equal(v.playback.elapsed,0);
 ctx.currentTime=7.65;assert.ok(Math.abs(v.playback.elapsed-.65)<1e-9);
 v.stop();assert.equal(v.playback,null);
});
test('all solo hero lines, including the final exchange, cut to the correct isolated speaker',()=>{
 for(const cue of ORDRE_FILM_LINES.filter(l=>l.speaker!=='ORDRE')){
  const frame=ordreFilmFrame(ORDRE_ROOM,(cue.at+cue.end)/2);
  assert.equal(frame.shot,cue.speaker.toLowerCase(),cue.id);
  assert.ok(frame.eye[0]-frame.look[0]<1.6);
 }
});
test('generated tracks correspond to the actual verified ORDRE clips, close at tail, and match the scene durations',async()=>{
 const {ORDRE_LIP_TRACKS}=await import('../dist/m19-ordre-lip-data.js');
 const {lookupCampaignVoice}=await import('../dist/campaign-voice.js');
 let count=0;
 for(const cue of ORDRE_FILM_LINES.filter(l=>l.speaker==='ORDRE')){
  const clip=lookupCampaignVoice(cue),track=ORDRE_LIP_TRACKS[cue.id];
  if(!clip){assert.equal(track,undefined);continue;}
  count++;assert.equal(track.clipId,clip.id);assert.equal(track.hz,30);
  assert.ok(Math.abs((track.values.length-1)/track.hz-clip.duration)<.08);
  assert.equal(track.values.at(-1),0);assert.ok(Math.max(...track.values)>100);
  assert.ok(track.values.some(v=>v===0));assert.ok(track.values.every(v=>Number.isInteger(v)&&v>=0&&v<=255));
 }
 assert.ok(count>=2,'the two earlier lines must now be redubbed with the new voice');
});
