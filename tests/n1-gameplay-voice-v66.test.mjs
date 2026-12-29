import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {linesFor} from '../dist/m01-extension-story.js';
import {lookupCampaignVoice,createCampaignVoicePlayer} from '../dist/campaign-voice.js';
const cases=[['groupe','ghju','2d2dac4cdaa195111d1b'],['hall','ghju','4442a241a02e58ac2d2b'],['hall','lylu','94c5512f626f1fe11506'],['couloir','lylu','99ed3016f45b61725369']];
test('actual N1 gameplay prompts map to exact voice assets, never narrative film lines',()=>{
 for(const [event,hero,id] of cases){
  const cue=linesFor(event,hero).find(l=>lookupCampaignVoice(l)?.id===id);
  assert.ok(cue,event);assert.ok(existsSync(new URL('../dist/audio/campaign-voice/'+id+'.mp3',import.meta.url)));assert.ok(lookupCampaignVoice(cue).revision);
 }
});
test('N1 in-level line loads once and plays through existing dialogue context, no silence on unrelated line',async()=>{
 const cue=linesFor('couloir','lylu').find(l=>lookupCampaignVoice(l)?.id==='99ed3016f45b61725369');
 let loads=[],starts=0;
 const ctx={state:'running',destination:{},decodeAudioData:async()=>({}),createGain:()=>({gain:{},connect(){},disconnect(){}}),createBufferSource(){return {connect(){},disconnect(){},start(){starts++},stop(){}}}};
 const player=createCampaignVoicePlayer({getContext:()=>ctx,fetchFile:async u=>{loads.push(u.pathname);return{ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}}});
 assert.equal(player.play(cue),true);await new Promise(r=>setImmediate(r));assert.equal(starts,1);assert.equal(loads.length,1);assert.match(loads[0],/99ed3016f45b61725369/);player.stop();
 assert.equal(player.play({speaker:'CAR-14',text:'Ligne non enregistrée.'}),false);
});
