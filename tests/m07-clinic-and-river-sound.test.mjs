import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildM07ClinicCeiling,buildM07ClinicCanopy,m07ClinicPlan,M07_CLINIC_APPROACH} from '../dist/m07-clinic-finish.js';
import {MEDICAL_BAY as B,MEDICAL_CASES} from '../dist/m07-medical-bay-spec.js';
import {m07PlantOnHardscape} from '../dist/m07-masonry.js';
import {riverInfo,waterY,terrainHeight} from '../dist/foret.js';
import {createM07RiverSound,riverSoundMix,riverSoundURL} from '../dist/m07-river-sound.js';
test('the ceiling is joined and above the equipment; the canopy mounts outside the opening',()=>{
 const plan=m07ClinicPlan();
 assert.equal(plan.tiles.length,25);
 for(const t of plan.tiles){
  assert.ok(t.x-t.w/2>B.x1&&t.x+t.w/2<B.x2);
  assert.ok(t.z-t.d/2>B.z1&&t.z+t.d/2<B.z2);
  assert.ok(t.y+.036<B.top);
  assert.ok(t.y-.036>Math.max(...MEDICAL_CASES.map(x=>x.h)));
 }
 for(const x of plan.canopy.anchors)assert.ok(x<B.x1-.12||x>B.x2+.12);
 assert.ok(plan.canopy.y-.64>2.65);
 const app=M07_CLINIC_APPROACH;
 assert.ok(m07PlantOnHardscape((app.x1+app.x2)/2,(app.z1+app.z2)/2));
 const g=new T.Group();
 const a=buildM07ClinicCeiling(T,g,{low:true}),b=buildM07ClinicCanopy(T,g,3.8,{low:true});
 assert.ok(a.draws<=10&&a.triangles<1800&&b.draws<=3&&b.triangles<750);
});
test('recorded creek follows the actual river, recedes with distance / elevation, and leaves the cascade distinct',()=>{
 const sample=(x,z,elevation,yaw=0,opt)=>riverSoundMix({x,z,elevation},yaw,riverInfo,waterY,opt);
 const n=sample(-26,13,2);
 assert.ok(n.gain>.33&&n.pan>0);
 assert.ok(sample(-26,13,2,Math.PI).pan<0);
 assert.equal(sample(-70,13,4).gain,0);
 assert.equal(sample(-26,13,21).gain,0);
 assert.equal(sample(-26,13,2,0,{sheltered:true}).gain,0);
 assert.equal(sample(18,-63,3).gain,0);
 assert.ok(statSync(riverSoundURL).size>150_000&&statSync(riverSoundURL).size<280_000);
});
test('native loop uses one decoded recording and pauses without recreating a source',async()=>{
 const param=()=>({value:0,setTargetAtTime(v){this.value=v;}});
 const node=()=>({connect(x){return x;},disconnect(){}});
 let starts=0,stops=0,s;
 const C={currentTime:2,destination:node(),createGain:()=>({...node(),gain:param()}),createBiquadFilter:()=>({...node(),frequency:param()}),
  createStereoPanner:()=>({...node(),pan:param()}),decodeAudioData:async b=>({b}),
  createBufferSource:()=>s={...node(),start:()=>starts++,stop:()=>stops++}};
 const a=createM07RiverSound(C,riverInfo,waterY,{load:async()=>new ArrayBuffer(16)});
 assert.equal(await a.ready,true);assert.equal(s.loop,true);
 a.update(.2,{x:-26,z:13,y:2},0);assert.ok(a.stats().gain>.38);
 a.update(.2,{x:-26,z:13,y:2},0,{active:false});assert.equal(a.stats().gain,0);
 assert.equal(starts,1);a.dispose();assert.equal(stops,1);
});
