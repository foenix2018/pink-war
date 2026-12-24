import test from 'node:test';
import assert from 'node:assert/strict';
import {createCompanionFlightAudio,companionFlightMix,registerCompanionFlightContext,clearCompanionFlightContext,FLIGHT_SAMPLE} from '../dist/companion-flight-audio.js';
import {audioMock} from './audio-mock.mjs';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function fixture(){
 const m=audioMock();const {ctx}=m;
 const make=()=>{let data=new Float32Array(4000);return {duration:.5,sampleRate:8000,length:4000,numberOfChannels:1,getChannelData:()=>data}};
 ctx.decodeAudioData=async()=>make();ctx.createBuffer=(channels,length,rate)=>{let a=Array.from({length:channels},()=>new Float32Array(length));return {duration:length/rate,length,numberOfChannels:channels,sampleRate:rate,getChannelData:i=>a[i]}};
 let calls=0;const fetchFile=async url=>{assert.equal(String(url),String(FLIGHT_SAMPLE));calls++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}};
 const src={x:1,y:1.55,z:0},listener={x:0,z:0,y:1.55};let enabled=true;const u={active:true,listener,source:src,yaw:0,audioContext:ctx};
 const doc={hidden:false,events:new Map(),addEventListener(n,f){this.events.set(n,f)},removeEventListener(n){this.events.delete(n)}};
 const audio=createCompanionFlightAudio({fetchFile,readSetting:()=>enabled,document:doc,window:null});
 return {...m,doc,audio,u,enable:x=>{enabled=x},fetches:()=>calls};
}
test('distance décroissante, stéréo, silence hors portée',()=>{let near=companionFlightMix({x:0,z:0,y:1},{x:1,y:1,z:0},0);let far=companionFlightMix({x:0,z:0,y:1},{x:5,y:1,z:0},0);assert(near.gain>far.gain&&far.gain>0);assert(near.gain<.10);assert(near.pan>0);assert(companionFlightMix({x:0,z:0},{x:-1,y:1,z:0}).pan<0);assert.equal(companionFlightMix({x:0,z:0},{x:9,y:1,z:0}).gain,0)});
test('un seul enregistrement CC0, un seul loop, aucun oscillateur et libération',async()=>{const f=fixture();f.audio.update(f.u);await delay(5);f.audio.update(f.u);assert(f.audio.stats().voice);assert.equal(f.fetches(),1);assert.equal(f.calls.starts,1);assert.equal(f.calls.oscillators,0);f.ctx.tick(.1);f.audio.update(f.u);assert.equal(f.calls.starts,1);f.audio.dispose();assert.equal(f.calls.stops,1)});
test('mute à la pause même si le jeu cesse les frames',async()=>{const f=fixture();f.audio.update(f.u);await delay(5);f.audio.update(f.u);assert(f.audio.stats().active);await delay(600);assert(!f.audio.stats().active);assert.equal(f.audio.stats().gain,0);f.audio.dispose()});
test('interface et onglet caché coupent le son',async()=>{const f=fixture();f.audio.update(f.u);await delay(5);f.audio.update(f.u);f.doc.hidden=true;f.doc.events.get('visibilitychange')();assert(!f.audio.stats().active);f.doc.hidden=false;f.ctx.tick(.2);f.audio.update(f.u);assert(f.audio.stats().active);f.enable(false);f.ctx.tick(.3);f.audio.update(f.u);assert(!f.audio.stats().active);f.audio.dispose()});
test('contexte partagé, mute explicite, puis réactivation',async()=>{const f=fixture();registerCompanionFlightContext(f.ctx,true);let u={...f.u,audioContext:null};f.audio.update(u);await delay(5);f.audio.update(u);assert(f.audio.stats().voice);registerCompanionFlightContext(f.ctx,false);f.audio.update(u);assert(!f.audio.stats().active);registerCompanionFlightContext(f.ctx,true);f.audio.update(u);assert(f.audio.stats().active);clearCompanionFlightContext(f.ctx);f.audio.dispose()});
