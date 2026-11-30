import test from 'node:test';
import assert from 'node:assert/strict';
import {ambienceChapter,AMBIENCE_PROFILES} from '../dist/ambience.js';
import {NATURE_FILES,createNatureAudio} from '../dist/nature-audio.js';
import {existsSync} from 'node:fs';
test('All twenty actual chapter URLs and hideout resolve to distinct authored profiles',()=>{
 const paths=['vesper-level1-v7.html','level2-test.html','niveau3.html','niveau4.html','ligne9.html','niveau6.html','foret.html',...Array.from({length:13},(_,i)=>'niveau'+(i+8)+'.html'),'planque.html'];
 const keys=paths.map(ambienceChapter);
 assert.equal(new Set(keys).size,21);for(const k of keys)assert.ok(AMBIENCE_PROFILES[k],k);
});
test('Recorded ventilation has a local file and uses documented loop points',async()=>{
 assert.ok(existsSync(new URL('../dist/'+NATURE_FILES.ventilation,import.meta.url)));
 const started=[],param=()=>({value:0,setTargetAtTime(v){this.value=v;}}),node=()=>({connect(){},disconnect(){},gain:param(),pan:param()});
 const ctx={state:'running',currentTime:0,decodeAudioData:async()=>({duration:10,length:0,sampleRate:44100,numberOfChannels:1}),createGain:node,createStereoPanner:node,createBufferSource(){return {...node(),start(t,offset){started.push({offset,start:this.loopStart,end:this.loopEnd});},stop(){}}}};
 const n=createNatureAudio(ctx,{ventilation:true,fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})});await n.ready;
 const dest={};for(let i=0;i<8;i++)n.update({destination:dest,enabled:true,ventGain:.03});
 assert.deepEqual(started,[{offset:.25,start:.25,end:9.25}]);n.dispose();assert.equal(n.stats().loops,0);
});
