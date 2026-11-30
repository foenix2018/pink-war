import test from 'node:test';
import assert from 'node:assert/strict';
import {companionIdentity,companionCuePlan,preloadCompanionCues,createCompanionCuePlayer} from '../dist/companion-cue-audio.js';
test('companion cue identities, urgency and sample-only playback',async()=>{
 assert.equal(companionIdentity({who:'Gaby'}),'gab');assert.equal(companionIdentity({speaker:{name:'CAR-14'}}),'car');assert.equal(companionIdentity({who:'GHJU'}),null);
 assert.ok(companionCuePlan('gab','danger',.8)[0].gain>companionCuePlan('gab','message',.8)[0].gain);
 let enabled=true,started=[],stops=0;const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){}});
 const ctx={state:'running',currentTime:0,destination:{},decodeAudioData:async(data)=>({duration:.4,id:data.id}),createGain:()=>({gain:param(),connect(){},disconnect(){}}),createBufferSource(){return {playbackRate:param(),connect(){},disconnect(){},start(){started.push(this.buffer.id);},stop(){stops++;}}}};
 await preloadCompanionCues(ctx,async(url)=>({ok:true,arrayBuffer:async()=>({id:url.href})}));const c=createCompanionCuePlayer({getContext:()=>ctx,enabled:()=>enabled});
 assert.equal(c.play({who:'Gaby'},{duration:.8}),true);await Promise.resolve();assert.equal(started.length,2);assert.ok(started.every(x=>x.endsWith('gab.ogg')));
 assert.equal(c.play({who:'Cara'},{duration:.8}),true);await Promise.resolve();assert.equal(started.length,4);assert.ok(started.slice(2).every(x=>x.endsWith('car.ogg')));assert.equal(stops,2);
 enabled=false;assert.equal(c.play({who:'Cara'}),false);c.stop();assert.equal(c.active,0);c.dispose();
});
