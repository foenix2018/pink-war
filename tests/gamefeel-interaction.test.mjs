import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createInteractionLatch,doorHardwarePose,gatherVisualPose} from '../dist/interaction-motion.js';
import {createModernSwitch} from '../dist/modern-switch.js';
import {createIndustrialDoor} from '../dist/industrial-door.js';
import {nanoSwapStage,NANO_SWAP_SOLID_AT,NANO_SWAP_END} from '../dist/nano-weapon-swap.js';
import {createNanoReloadBeam} from '../dist/nano-reload-beam.js';
const read=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
test('latch completes in exactly the same elapsed time at 30 and 60fps and reverses without jump',()=>{
 for(const frame of [1/30,1/60]){const a=createInteractionLatch({duration:.24});a.set(1);for(let t=0;t<.13;t+=frame)a.tick(frame);const mid=a.value;assert.ok(mid>0&&mid<1);a.set(0);assert.equal(a.value,mid);for(let t=0;t<.26;t+=frame)a.tick(frame);assert.equal(a.value,0);assert.equal(a.moving,false);}
 const a=createInteractionLatch({reduced:true});a.set(1);assert.equal(a.value,1);assert.equal(a.moving,false);
});
test('real N7/N10 switch progression no longer stops half-way after single markDone',()=>{
 for(const kind of ['rotary','breaker','access','touch']){const parent=new T.Group(),control=createModernSwitch(T,parent,{variant:kind,low:true});control.setState(true,{dt:0});assert.equal(control.root.userData.controlState,'done');for(let i=0;i<24;i++)control.tick(1/60);assert.equal(control.root.userData.controlState,'done');if(kind==='rotary')assert.ok(control.pivot.rotation.z< -2);if(kind==='breaker')assert.equal(control.pivot.rotation.x,-1.1);control.setState(false,{dt:0});for(let i=0;i<24;i++)control.tick(1/60);assert.equal(control.root.userData.controlState,'ready');control.dispose();assert.equal(parent.children.length,0);}
 for(const name of ['m07-art.js','m10-art.js']){const src=read(name);assert.match(src,/\.tick\?\.\(dt\)/);assert.match(src,/setState\([^\n]*dt:0/);}
});
test('door latch and handle have exact endpoints, no idle writes, opening position preserved',()=>{
 const parent=new T.Group(),m=createIndustrialDoor(T,parent,{id:'service',axis:'x',centre:0,fixed:0,width:1.6,height:2.4,style:'fire'},{low:true});
 for(const a of [0,.08,.2,.6,1]){m.update(a,false);const x=m.leaves[0];assert.ok(Math.abs(x.pivot.rotation.y+a*a*(3-2*a)*Math.PI/2)<1e-8);assert.ok(x.handle.rotation.z<=0&&x.handle.rotation.z>=-.28);}
 const count=m.root.userData.statusColorWrites;for(let i=0;i<90;i++)m.update(1,false);assert.equal(m.root.userData.statusColorWrites,count);
 assert.equal(doorHardwarePose(0,false).bolt,0);assert.equal(doorHardwarePose(1,false).bolt,1);assert.equal(doorHardwarePose(.11,true).handle,0);assert.equal(doorHardwarePose(.11,false,true).handle,0);m.dispose();
});
test('nano timeline continues to honour gameplay deadline; reduce motion keeps weapon visible and bounds transfers',()=>{
 assert.equal(nanoSwapStage(NANO_SWAP_SOLID_AT-.0001).visible,false);assert.equal(nanoSwapStage(NANO_SWAP_SOLID_AT).visible,true);assert.ok(NANO_SWAP_END>.25);assert.equal(nanoSwapStage(.1,{reduced:true}).visible,true);assert.equal(nanoSwapStage(.1,{reduced:true}).beam,0);
 const old=globalThis.matchMedia;globalThis.matchMedia=()=>({matches:true});try{const scene=new T.Scene(),beam=createNanoReloadBeam(T,scene,0xff65b1);const root=scene.children[0],points=root.children.find(x=>x.isInstancedMesh);beam.update(new T.Vector3(),new T.Vector3(1,2,-1),1,.5);assert.equal(points.count,21);const a=points.instanceMatrix.array.slice();beam.update(new T.Vector3(),new T.Vector3(1,2,-1),2,.5);assert.deepEqual(points.instanceMatrix.array,a);beam.dispose();}finally{globalThis.matchMedia=old;}
 const samples=Array.from({length:66},(_,i)=>gatherVisualPose(i*.01));assert.equal(samples[0].travel,0);assert.equal(samples.at(-1).travel,1);assert.equal(samples.at(-1).scale,0);for(let i=1;i<samples.length;i++)assert.ok(samples[i].travel>=samples[i-1].travel);assert.equal(gatherVisualPose(.2,{reduced:true}).scatter,0);
});
test('actual packed Convergence has equip event, imports shared V32 player and companions, not another gameplay implementation',()=>{
 const html=read('niveau20.html'),pack=JSON.parse(html.match(/<script[^>]+id="pw-modules"[^>]*>([\s\S]*?)<\/script>/)[1]);const f=JSON.parse(gunzipSync(Buffer.from(pack.__gzip__,'base64')));
 assert.match(f['game-logic.js'],/this\.nanoWeaponSwap=\{from:this\.weaponIndex/);assert.match(f['v32-campaign-entry.mjs'],/hostImport\('m20-v32-player\.mjs'\)/);
 assert.match(read('m20-v32-player.mjs'),/createCampaignPlayerCompanion/);assert.match(read('campaign-player-companion.js'),/createAICompanion/);assert.match(read('ai-companions.js'),/nano-weapon-swap\.js/);assert.match(read('ai-companions.js'),/nano-reload-beam\.js/);assert.match(read('weapons.js'),/drawNanoSwitch/);
});
