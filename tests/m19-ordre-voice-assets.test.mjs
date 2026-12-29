import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {ORDRE_FILM_LINES,ORDRE_FILM_DURATION} from '../dist/m19-ordre-cinematic.js';
import {CAMPAIGN_VOICE_CLIPS} from '../dist/campaign-voice-clips.js';
import {lookupCampaignVoice,createTimedCampaignVoice} from '../dist/campaign-voice.js';

test('ORDRE scene keeps exact speaker identities and verified clips inside their original slots',()=>{
 const seen=new Set();
 for(const cue of ORDRE_FILM_LINES){
  const clip=lookupCampaignVoice(cue);
  if(!clip)continue; // subtitles are the defined fallback for work in progress
  assert.equal(clip.voice,cue.speaker.toLowerCase());
  assert.equal(clip.text,cue.text);
  assert.ok(clip.duration + .1 <= cue.end-cue.at+.0001, cue.id);
  assert.ok(cue.at>=0 && cue.end<=ORDRE_FILM_DURATION);
  assert.ok(!seen.has(clip.id));seen.add(clip.id);
  const asset=new URL('../dist/audio/campaign-voice/'+clip.id+'.mp3',import.meta.url);
  assert.ok(existsSync(asset),clip.id);
  assert.ok(readFileSync(asset).length>1000);
 }
 assert.ok(seen.size>=4,'previously verified N19 voices must not disappear');
 assert.equal(ORDRE_FILM_LINES.length,14);
});

test('each recorded cue requests its asset at most once and subtitles never trigger unrecorded voices',async()=>{
 const loads=[],started=[],stopped=[];
 const ctx={state:'running',destination:{},decodeAudioData:async()=>({duration:1}),createGain:()=>({gain:{value:0},connect(){},disconnect(){}}),createBufferSource(){let s={connect(){},disconnect(){},start(){started.push(s)},stop(){stopped.push(s)}};return s}};
 const v=createTimedCampaignVoice({getContext:()=>ctx,fetchFile:async u=>{loads.push(u.pathname);return{ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}}});
 const known=ORDRE_FILM_LINES.filter(c=>lookupCampaignVoice(c));
 for(const cue of ORDRE_FILM_LINES){
  for(let t=cue.at;t<cue.end;t+=.05){
   v.update(cue,t,{scope:'ordre'});
   if(t===cue.at)await new Promise(r=>setImmediate(r));
  }
  v.update(null,cue.end,{scope:'ordre'});
 }
 assert.equal(loads.length,known.length);
 assert.equal(started.length,known.length);
 assert.equal(stopped.length,known.length);
 assert.equal(v.active,false);
});

test('natural speech expands only its own cue while preserving the original script and inter-cue pauses',async()=>{
 const {timeOrdreFilm,ORDRE_FILM_BASE_LINES,ORDRE_FILM_BASE_DURATION}=await import('../dist/m19-ordre-cinematic.js');
 const orig=timeOrdreFilm([]);assert.equal(orig.duration,ORDRE_FILM_BASE_DURATION);
 const base=ORDRE_FILM_BASE_LINES[10],duration=8.16;
 const next=timeOrdreFilm([{voice:'lylu',text:base.text,duration}]);
 assert.ok(next.duration>orig.duration);
 assert.equal(next.lines[10].at,base.at);
 assert.ok(next.lines[10].end-next.lines[10].at>=duration+.24);
 for(let i=0;i<next.lines.length;i++){
  assert.equal(next.lines[i].text,orig.lines[i].text);
  assert.equal(next.lines[i].shot,orig.lines[i].shot);
  if(i)assert.ok(Math.abs((next.lines[i].at-next.lines[i-1].end)-(orig.lines[i].at-orig.lines[i-1].end))<.002);
 }
 assert.equal(next.lines.at(-1).end<next.duration,true);
});
