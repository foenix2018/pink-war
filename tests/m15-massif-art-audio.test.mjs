import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import * as L from '../dist/m15-layout.js';
import {m15RockPlan,m15WorldCollisions,distantRelief,m15Surface,m15Shelter} from '../dist/m15-environment.js';
import {m15Mix,M15_SOUND_SOURCES,M15_AUDIO_FILES,createM15Soundscape} from '../dist/m15-soundscape.js';
import {M15_SCAN_SETS,loadM15Scans,m15ScanPath} from '../dist/m15-scan-materials.js';
test('Every major rock is present in both profiles and clear of all guide points',()=>{
 const normal=m15RockPlan(),compact=m15RockPlan({compact:true}),extra=m15WorldCollisions().filter(c=>c.kind==='rock');
 assert.ok(normal.length>compact.length&&extra.length>20);
 for(const r of normal){assert.ok(!L.inside(r.x,r.z));assert.equal(r.y,L.groundSample(r.x,r.z));}
 for(const c of extra){assert.ok(compact.some(r=>r.x===c.x&&r.z===c.z));
  for(const p of [...L.GUIDES.flat(),...L.EXPLORATION_LOGS,...L.INTERACTIONS,...L.SUPPLIES]){
   assert.ok(Math.hypot(Math.max(0,Math.abs(p.x-c.x)-c.hx),Math.max(0,Math.abs(p.z-c.z)-c.hz))>=2);
  }
 }
 assert.equal(distantRelief(189,-190),0);assert.ok(distantRelief(260,-280)>0);
 assert.equal(L.INTERACTIONS.length,23);assert.equal(L.EXPLORATION.length,4);
});
test('Sound sources follow the authored machines, mission states and terrain',()=>{
 assert.equal(m15Surface(-110,-22),'concrete');assert.equal(m15Surface(-174,38),'gravel');assert.equal(m15Shelter(-25,-100),.88);
 for(const p of L.PODS)assert.ok(M15_SOUND_SOURCES.some(s=>s.id===p.id&&s.x===p.x&&s.z===p.z));
 const mix=(p,stage='',done=[])=>m15Mix({x:p.x,z:p.z,elevation:p.y},0,done,stage);
 const r=L.MACHINES.find(p=>p.id==='reactor'),ship=L.MACHINES.find(p=>p.id==='aircraft');
 assert.ok(mix(r).find(s=>s.id==='reactor').level>(mix(r,'purge',['purge']).find(s=>s.id==='reactor')?.level||0));
 assert.ok(mix(ship,'extract').find(s=>s.id==='aircraft').level>mix(ship).find(s=>s.id==='aircraft').level);
 assert.ok(mix(L.PODS[0]).length<=3);
 for(const path of Object.values(M15_AUDIO_FILES))assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)),path);
});
test('Three local audio loops maximum; no duplicate sources; disposal',async()=>{
 let starts=0,stops=0;const param=()=>({value:0,setTargetAtTime(v){this.value=v;}});const node=()=>({connect(){},disconnect(){},gain:param(),pan:param(),frequency:param()});
 const ctx={state:'running',currentTime:0,destination:{},decodeAudioData:async()=>({duration:12,length:0,sampleRate:44100}),createGain:node,createBiquadFilter:node,createStereoPanner:node,createBufferSource(){return {...node(),start(){starts++},stop(){stops++}}}};
 const n=createM15Soundscape(ctx,{fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)})});await n.ready;
 for(let i=0;i<20;i++)n.update(.016,{active:true,player:{x:-160,z:-25,elevation:14}});
 assert.equal(n.stats().files,Object.keys(M15_AUDIO_FILES).length);assert.equal(n.stats().loops,3);assert.equal(starts,3);n.dispose();assert.equal(stops,3);
});
test('Packaged PBR scans exist and a missing map does not replace one channel alone',async()=>{
 for(const a of Object.values(M15_SCAN_SETS))for(const c of ['diff','normal','rough'])assert.ok(existsSync(new URL('../dist/'+m15ScanPath(a,c,{compact:true}).replace(/^\.\//,''),import.meta.url)));
 const T={TextureLoader:class{async loadAsync(path){if(path.includes('asphalt_03_normal'))throw Error('missing');return {path,dispose(){}};}},RepeatWrapping:1,SRGBColorSpace:'srgb',NoColorSpace:'linear'};
 const material=()=>({normalScale:{set(){}},map:{path:'fallback'}});
 const mats={concrete:[material()],road:[material()],rust:[material()]};const s=loadM15Scans(T,mats);await s.ready;
 assert.equal(s.stats().sets,2);assert.equal(s.stats().failed,1);assert.equal(mats.road[0].map.path,'fallback');s.dispose();
});
