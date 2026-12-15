import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CORE_DISCHARGES,CORE_DISCHARGE_PERIOD,coreDischargeAt,planCoreDischarge,attachCoreDischarge} from '../dist/m08-core-discharge.js';
import {INVERTER_SECONDS,writeInverterPCM,inverterMix,createJanusInverterAudio} from '../dist/m08-inverter-audio.js';
import {readFileSync} from 'node:fs';

test('short, intermittent arcs are bounded by the reactor cage, in both detail modes',()=>{
 assert.ok(CORE_DISCHARGES.length===3&&CORE_DISCHARGE_PERIOD>=6);
 for(let i=0;i<CORE_DISCHARGES.length;i++){
  const p=CORE_DISCHARGES[i],next=CORE_DISCHARGES[i+1]?.at||CORE_DISCHARGE_PERIOD;
  assert.ok(p.len<.25&&next-p.at>1.5);
  assert.equal(coreDischargeAt(p.at+p.len+.02),null);
  assert.ok(coreDischargeAt(p.at+.07).strength>0);
 }
 for(const low of [false,true])for(let s=0;s<6;s++)for(let b=0;b<4;b++){
  const route=planCoreDischarge(s,b,2,low);
  for(const [x,y,z] of [...route.line,...route.branch]){
   assert.ok(Math.hypot(x,z)<2.79&&y>=3&&y<13.75);
  }
 }
 const root=new T.Group(),arcs=attachCoreDischarge(T,root);
 arcs.update(.63,false);assert.equal(arcs.stats().bursts,0);
 arcs.update(.63,true);assert.equal(arcs.stats().triangles,36);
 arcs.update(.65,true);assert.equal(arcs.stats().bursts,1);
 arcs.update(1.0,true);assert.equal(arcs.stats().visible,false);
 arcs.dispose();assert.equal(root.children.length,0);
});

test('the original hum loops quietly, is limited to the centre room, and fades with distance',()=>{
 const sr=22050,n=INVERTER_SECONDS*sr,arr=writeInverterPCM(new Float32Array(n),sr);
 let peak=0;for(const x of arr)peak=Math.max(peak,Math.abs(x));
 assert.ok(peak>.45&&peak<.85);
 const seam=arr[0]-arr[n-1],slope=(arr[1]-arr[0]+arr[n-1]-arr[n-2])*.5;
 assert.ok(Math.abs(seam-slope)<.002&&Math.abs(seam)<.08);
 assert.equal(inverterMix({x:20,z:0},false).gain,0);
 assert.ok(inverterMix({x:24,z:0},true).gain>inverterMix({x:29,z:0},true).gain);
 assert.equal(inverterMix({x:20,z:20},true).gain,0);
 assert.ok(inverterMix({x:24,z:0,yaw:0},true).pan<0);
});

test('the audio context creates just one source and mutes it on pause or exit',()=>{
 const gainCalls=[],nodes=[];let starts=0,stops=0;
 const make=()=>{const n={connect(){},disconnect(){}};nodes.push(n);return n;};
 const param=()=>({setValueAtTime(){},setTargetAtTime(v){gainCalls.push(v);}});
 const ctx={sampleRate:24000,currentTime:1,state:'suspended',destination:make(),
  createBuffer(_c,n){const pcm=new Float32Array(n);return {getChannelData:()=>pcm};},
  createBufferSource(){return {...make(),start(){starts++;},stop(){stops++;}};},
  createStereoPanner(){return {...make(),pan:param()};},createGain(){return {...make(),gain:param()};}};
 const unit=createJanusInverterAudio(ctx),p={x:26,z:0,yaw:0};
 unit.update(p,true);assert.equal(starts,0);
 ctx.state='running';unit.update(p,false);assert.equal(starts,0);
 unit.update(p,true);unit.update(p,true);assert.equal(starts,1);assert.equal(unit.stats().playing,true);
 unit.mute();assert.equal(unit.stats().playing,false);assert.equal(gainCalls.at(-1),0);
 unit.update(p,true);assert.equal(starts,1);unit.update(p,false);assert.equal(unit.stats().playing,false);
 unit.dispose();assert.equal(stops,1);
 const boot=readFileSync(new URL('../dist/niveau8.js',import.meta.url),'utf8');
 assert.match(boot,/inverter.update\([^\n]*running&&!paused&&!reading&&enableAudio&&!document.hidden&&area==='centre'/);
});
