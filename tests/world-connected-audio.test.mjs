import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {audioMock} from './audio-mock.mjs';
import {createWeatherWorldAudio,rainCoverHeight,rainLevels} from '../dist/weather-world-audio.js';
import {createDistantStormTrace} from '../dist/local-atmosphere-fx.js';
import {m03RainCover} from '../dist/m03-layout.js';
import {M12_RAIN_ROOFS} from '../dist/m12-layout.js';
import {WORLD_CONTROL_SAMPLES,resolveControl,playWorldControl,preloadWorldControls,stopWorldControls} from '../dist/world-controls-audio.js';

const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url));
function fixture(){
 const x=audioMock(),requests=[];
 x.ctx.decodeAudioData=async()=>({duration:3});
 const fetchFile=async url=>{requests.push(String(url));return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)};};
 return {...x,fetchFile,requests};
}
test('dry by default; shelter crossfades rain into quieter recorded roof texture',async()=>{
 const f=fixture(),w=createWeatherWorldAudio(f.ctx,{fetchFile:f.fetchFile}),out=rainLevels({rain:.8}),roof=rainLevels({rain:.8,cover:1});
 assert.ok(out.outside>roof.outside*10&&roof.roof>0&&roof.lowpass<1000);
 w.update({active:true});assert.equal(f.requests.length,0);
 w.update({active:true,weather:{rain:.8}});await w.load('rain');w.update({active:true,weather:{rain:.8}});
 assert.equal(w.stats.loops,1);assert.equal(f.requests.length,1);
 w.update({active:true,weather:{rain:.8,cover:1}});await w.load('roof');w.update({active:true,weather:{rain:.8,cover:1}});
 assert.equal(w.stats.loops,2);assert.equal(f.requests.length,2);
 w.update({active:false});assert.equal(w.stats.loops,0);assert.ok(f.nodes.every(x=>x.disconnected));
});
test('weather roof uses authored coordinates, not arbitrary boundaries',()=>{
 assert.equal(m03RainCover(-29,32),true);
 assert.equal(m03RainCover(0,51),false);
 assert.equal(rainCoverHeight(-40,-36,1.55,M12_RAIN_ROOFS),4.6);
 assert.equal(rainCoverHeight(-40,-36,6,M12_RAIN_ROOFS),Infinity);
});
test('only visible storm event triggers distant thunder, once per cycle; pause cancels',async()=>{
 const f=fixture(),w=createWeatherWorldAudio(f.ctx,{fetchFile:f.fetchFile}), root=new T.Group();
 w.update({active:true,weather:{storm:true}});await w.load('thunder');
 const at=[];const storm=createDistantStormTrace(T,root,[[343,25,0],[344,8,2]],{onFlash:source=>{at.push(source);w.rumble(source,{x:0,y:1.55,z:0},0);}});
 storm.update(9.8,{reduced:true});assert.equal(at.length,0);
 storm.update(9.8,{reduced:false});storm.update(10.02,{reduced:false});assert.equal(at.length,1);
 assert.equal(w.stats.thunder,true);w.update({active:false});assert.equal(w.stats.thunder,false);assert.ok(f.nodes.every(x=>x.disconnected));
 storm.update(42.8,{reduced:false});assert.equal(at.length,2);storm.dispose();w.dispose();
});
test('controls sound from physical placement and silent navigation stays silent',async()=>{
 const f=fixture();await preloadWorldControls(f.ctx,f.fetchFile);
 const it={id:'a',label:'Alimentation',x:3,z:-2,y:4};
 const layout={DEVICES:[{...it,x:5,z:-2,kind:'switch'}]};
 assert.deepEqual(resolveControl(it,layout),{category:'power',x:5,z:-2,y:5.13});
 assert.equal(resolveControl({id:'step',label:'Traverser le corridor',x:3,z:2}),null);
 const player={x:0,z:0,elevation:4};
 assert.equal(playWorldControl(f.ctx,it,{layout,player}),true);
 assert.ok(f.nodes.filter(n=>n.kind==='pan').some(n=>n.pan.value>.8));
 assert.ok(f.nodes.filter(n=>n.kind==='filter').every(n=>n.frequency.value<=3950));
 assert.equal(playWorldControl(f.ctx,{...it,x:400},{player}),false);
 stopWorldControls(f.ctx);assert.ok(f.nodes.every(n=>n.disconnected));
});
test('every production mission has control routing; final silence remains an explicit guard',()=>{
 for(const page of ['vesper-combat','level2-test','ligne9',...Array.from({length:18},(_,i)=>'niveau'+(i+3)).filter(n=>n!=='niveau5'),'planque','game']){
  assert.match(read(page+'.js').toString(),/playWorldControl\(/,page);
 }
 assert.match(read('niveau20.js').toString(),/!mission\.inSilence&&!mission\.farewell\.active\)playWorldControl/);
});
test('the four short licensed clips are valid compact PCM and checksum-matched',()=>{
 const m=JSON.parse(read('audio/cc0-controls/manifest.json'));let bytes=0;
 for(const x of m){const b=read('audio/cc0-controls/'+x.file);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(createHash('sha256').update(b).digest('hex'),x.sha256);bytes+=b.length;}
 assert.equal(m.length,4);assert.ok(bytes<29000);
});
test('the replacement foley is credited, compact and checksum-matched',()=>{
 const m=JSON.parse(read('audio/cc0-mechanical/manifest.json'));let total=0;
 for(const x of m){
  const b=read('audio/cc0-mechanical/'+x.file);
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.readUInt16LE(22),1);assert.equal(b.readUInt32LE(24),24000);
  assert.equal(createHash('sha256').update(b).digest('hex'),x.sha256);
  if(x.file.startsWith('contact'))assert.ok(b.length<7000,'no long contact tail');
  total+=b.length;
 }
 assert.equal(m.length,5);assert.ok(total<65000);
 for(const f of Object.values(WORLD_CONTROL_SAMPLES).flat())assert.ok(f.includes('cc0-mechanical')&&m.some(x=>f.endsWith(x.file)));
});
test('Ligne 9 pumps, sluice and rising water follow mission flags without a duplicate oscillator',async()=>{
 const {mix,acousticFlags}=await import('../dist/ligne9-acoustics.js');
 const at={x:-86,z:36,elevation:0};
 assert.ok(!mix(at).sources.some(s=>s.id.startsWith('p9-')));
 assert.ok(mix(at,0,{done:acousticFlags({hold:{name:'pompes'}})}).sources.some(s=>s.id.startsWith('p9-')));
 assert.ok(mix({x:-12,z:66,elevation:0},0,{done:acousticFlags({done:['ecluse']},true)}).sources.some(s=>s.id==='return-water'));
 assert.doesNotMatch(read('ligne9.js').toString(),/function createUnderground/);
});
