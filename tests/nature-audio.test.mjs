import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {smoothLoop,waterfallMix,createNatureAudio,NATURE_FILES} from '../dist/nature-audio.js';
import {forestFootSurface} from '../dist/forest-foot-surface.js';
const mk=(channels,length,rate)=>{const a=Array.from({length:channels},()=>new Float32Array(length));return {numberOfChannels:channels,length,sampleRate:rate,duration:length/rate,getChannelData:i=>a[i]};};
test('Crossfade preserves stereo and splices the actual sample boundaries',()=>{
 const input=mk(2,100,20);for(let c=0;c<2;c++)for(let i=0;i<100;i++)input.getChannelData(c)[i]=Math.sin(i*.27+c);
 const out=smoothLoop({createBuffer:mk},input,.5);assert.equal(out.length,90);assert.equal(out.numberOfChannels,2);
 for(let c=0;c<2;c++){const a=input.getChannelData(c),b=out.getChannelData(c);assert.equal(b[0],a[90]);assert.equal(b[9],a[9]);}
});
test('Waterfall distance and shelter, terrain audio and local files',()=>{
 const source={x:18,z:-59,y:0},near=waterfallMix({x:18,z:-59},source),far=waterfallMix({x:18,z:-104},source),shelter=waterfallMix({x:18,z:-59},source,0,1);
 assert.ok(near.gain>0&&far.gain===0&&shelter.gain<near.gain);
 assert.equal(forestFootSurface('grotte'),'concrete');assert.equal(forestFootSurface('sousbois'),'gravel');
 for(const path of Object.values(NATURE_FILES))assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)));
});
test('Two loops at most; reuse and disposal',async()=>{
 let starts=0,stops=0;const param=()=>({value:0,setTargetAtTime(v){this.value=v;}});const node=()=>({connect(){},disconnect(){},gain:param(),pan:param()});
 const ctx={state:'running',currentTime:0,decodeAudioData:async()=>mk(2,100,20),createBuffer:mk,createGain:node,createStereoPanner:node,createBufferSource(){return {...node(),start(){starts++},stop(){stops++}}}};
 const n=createNatureAudio(ctx,{fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}),waterfall:{x:18,z:-59,y:0}});await n.ready;
 const dest={};for(let i=0;i<10;i++)n.update({destination:dest,enabled:true,windGain:.1,position:{x:18,z:-59}});
 assert.equal(starts,2);n.mute();n.dispose();assert.equal(stops,2);assert.equal(n.stats().loops,0);
});
