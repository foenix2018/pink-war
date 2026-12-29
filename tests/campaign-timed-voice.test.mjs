import test from 'node:test';
import assert from 'node:assert/strict';
import {createVoiceIndex,lookupCampaignVoice,createTimedCampaignVoice} from '../dist/campaign-voice.js';
import {EVAC_LINES} from '../dist/m16-evacuation-plan.js';
import {MORNING_LINES} from '../dist/m20-first-morning.js';
import {readFileSync} from 'node:fs';
const index=createVoiceIndex([{id:'short',voice:'gaby',text:'On vous couvre !',duration:1.05},{id:'long',voice:'ghju',text:'Oui.',duration:2}]);
const line=EVAC_LINES.find(x=>x.text==='On vous couvre !');
const flush=()=>new Promise(r=>setImmediate(r));
function fixture(){
 const starts=[],stops=[],downloads=[];let enabled=true;
 const ctx={state:'running',destination:{},decodeAudioData:async()=>({duration:1.05}),createGain:()=>({gain:{value:0},connect(){},disconnect(){}}),createBufferSource(){let s={connect(){},disconnect(){},start(){starts.push(s);},stop(){stops.push(s);}};return s;}};
 const timed=createTimedCampaignVoice({voiceIndex:index,getContext:()=>ctx,enabled:()=>enabled,fetchFile:async u=>{downloads.push(u.pathname);return{ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}}});
 return {ctx,timed,starts,stops,downloads,mute(){enabled=false;}};
}
test('isolated timed-player fixture plays once and stops at cue end; films do not mount it',async()=>{
 const f=fixture();assert.equal(f.timed.update(line,line.start,{scope:'evac'}),true);
 await flush();for(let i=1;i<72;i++)f.timed.update(line,line.start+i*.015,{scope:'evac'});
 assert.equal(f.downloads.length,1);assert.equal(f.starts.length,1);
 f.timed.update(null,line.end,{scope:'evac'});assert.equal(f.stops.length,1);
});
test('late arrival and voice longer than the fixed roof shot are skipped; captions remain independent',async()=>{
 const f=fixture();assert.equal(f.timed.update(line,line.start+.4,{scope:'evac'}),false);
 const yes=MORNING_LINES.find(l=>l.text==='Oui.');
 assert.equal(f.timed.update(yes,yes.at,{scope:'toit'}),false);await flush();
 assert.equal(f.downloads.length,0);assert.equal(f.starts.length,0);
});
test('if sound unlocks at cue start it may play once, but audio mute stops immediately',async()=>{
 const f=fixture();f.ctx.state='suspended';assert.equal(f.timed.update(line,line.start),false);f.ctx.state='running';
 assert.equal(f.timed.update(line,line.start+.05),true);await flush();assert.equal(f.starts.length,1);
 f.mute();f.timed.update(line,line.start+.10);assert.equal(f.stops.length,1);
});
test('actual narrative films preserve captions and ambience without loading spoken lines',()=>{
 const s=id=>readFileSync(new URL('../dist/'+id,import.meta.url),'utf8');
 assert.match(s('m16-evacuation.js'),/if\(plan\.line!==lastCaption\)/);
 for(const file of ['m16-evacuation.js','m20-film-controller.js'])assert.doesNotMatch(s(file),/createTimedCampaignVoice|dialogueVoice\./);
 assert.match(s('m16-evacuation.js'),/sons\?\.arreter/);
 assert.match(s('m20-film-controller.js'),/audio.stop\(\)/);
 assert.match(s('niveau13.js'),/capture.start\(\{sound:false\}\)/);
 assert.match(s('niveau19.js'),/mountOrdreAnimatic/);
});

test('valley guard identities stay distinct and actual answer and farewell paths use recorded voices',()=>{
 const i=createVoiceIndex([{id:'roche',voice:'roche',text:'Halte !',duration:1},{id:'bastien',voice:'bastien',text:'Halte !',duration:1}]);
 assert.equal(lookupCampaignVoice({speaker:'SERGENTE ROCHE',text:'Halte !'},i)?.id,'roche');
 assert.equal(lookupCampaignVoice({speaker:'BASTIEN',text:'Halte !'},i)?.id,'bastien');
 const s=readFileSync(new URL('../dist/vallee-play.js',import.meta.url),'utf8');
 assert.match(s,/valleyVoice\.play\(\{speaker:c\.nom,text:texte\}\)/);
 assert.match(s,/valleyVoice\.stop\(\);const c=parler\.c/);
});
