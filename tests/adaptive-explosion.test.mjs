import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {chassisRadius,explosionProfile} from '../dist/explosion-profile.js';
import {createEnemyDestructionFX} from '../dist/enemy-destruction-fx.js';
import {createArmorFeedback} from '../dist/armor-feedback.js';
import {createGrenadeExplosionV4} from '../dist/grenade-explosion-v4.js';
import {loadRobotSamples,robotSamplePlan,createRobotShutdownAudio} from '../dist/enemy-shutdown-audio.js';
import {audioMock} from './audio-mock.mjs';

test('size drives duration, gain and tuning together across rigs and charges',()=>{
 const sizes=['probe','scuttler','seer','stalker','bulwark','brute','se04'].map(f=>chassisRadius(f));
 for(let i=1;i<sizes.length;i++){
  const small=explosionProfile(sizes[i-1]),big=explosionProfile(sizes[i]);
  assert.ok(big.radius>small.radius&&big.gain>small.gain&&big.tempo>small.tempo);
  assert.ok(big.rate<small.rate&&big.duration>small.duration);
 }
 assert.equal(explosionProfile(Infinity).radius,5.5);
 assert.equal(explosionProfile(9999).radius,10);
 const grenade=r=>robotSamplePlan('blast','grenade',0,r);
 assert.ok(grenade(7.5)[0].rate<grenade(5.5)[0].rate);
 assert.equal(grenade(7.5)[1].key,'rubble');
});
test('scaled elite detonation plays once at landing using the rendered size',()=>{
 const scene=new T.Scene(),body=new T.Group(),sounds=[];
 const fx=createEnemyDestructionFX(T,scene,{onSound:(kind,s)=>{if(kind==='blast')sounds.push(s);}});
 body.scale.setScalar(1.3);body.position.y=2;scene.add(body);
 fx.kill(body,{form:'brute',groundY:0,id:7});
 for(let i=0;i<60;i++)fx.update(.025);
 assert.equal(sounds.length,1);assert.ok(Math.abs(sounds[0].radius-5.25*1.3)<1e-6);
 assert.equal(sounds[0].groundY,0);assert.ok(sounds[0].y>0);
 fx.dispose();assert.equal(scene.children.length,0);
});
test('rapid chain stays capped and small plume clears sooner than large one',()=>{
 const scene=new T.Scene(),fx=createGrenadeExplosionV4(T,scene,{quality:'low',maxBlasts:2});
 for(const radius of [4,7.5,1.75])fx.spawn({x:1,y:.04,z:2,radius});
 assert.equal(scene.children.length,6);fx.update(3);assert.equal(fx.stats().active,1);
 fx.update(2);assert.equal(scene.children.length,0);fx.dispose();
});
async function samples(){
 const a=audioMock();a.ctx.decodeAudioData=async()=>({duration:3});
 await loadRobotSamples(a.ctx,async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}));
 return a;
}
test('real charge events play two stereo layers once and the first frame preserves them until mute',async()=>{
 const {ctx,nodes,calls}=await samples();let enabled=true;
 const fx=createArmorFeedback({T,scene:new T.Scene(),camera:new T.PerspectiveCamera(),audio:()=>enabled?ctx:null,getGame:()=>({player:{x:0,z:0}})});
 fx.handle({type:'charge-blast',x:-4,y:.1,z:0,radius:7.5});fx.update({},.016);
 assert.equal(calls.starts,2);assert.equal(calls.stops,0);assert.equal(calls.oscillators,0);
 assert.ok(nodes.find(n=>n.kind==='pan').pan.value<0);
 enabled=false;fx.update({},.016);assert.equal(calls.stops,2);fx.dispose();
});
test('blast wins a busy voice without exceeding the budget',async()=>{
 const {ctx}=await samples(),audio=createRobotShutdownAudio({getContext:()=>ctx,maxVoices:1});
 assert.ok(audio.play('fault'));assert.ok(audio.play('blast'));assert.equal(audio.stats().active,1);
 assert.equal(audio.play('debris'),false);audio.dispose();assert.equal(audio.stats().active,0);
});
test('all blast layers have matching local files and redistribution credits',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url));
 const manifest=JSON.parse(read('audio/blast/manifest.json'));
 assert.equal(manifest.length,3);
 for(const entry of manifest){
  assert.equal(createHash('sha256').update(read(entry.file)).digest('hex'),entry.sha256);
  assert.ok(read('index.html').toString().includes(entry.author));
 }
});

test('overlapping volumes share one texture but never share animated UVs, even when recycled',()=>{
 let loads=0,disposed=0;
 const texture=new T.Texture();
 texture.addEventListener('dispose',()=>disposed++);
 class TextureLoader{
  load(url,onLoad){
   assert.match(url,/assets\/fx\/billow\.webp$/);
   loads++;onLoad(texture);
  }
 }
 const runtime={...T,TextureLoader};
 const previous=globalThis.document;
 globalThis.document={createElementNS(){}};
 try{
  const scene=new T.Scene(),fx=createGrenadeExplosionV4(runtime,scene,{maxBlasts:2});
  const other=createGrenadeExplosionV4(runtime,scene,{quality:'low'});
  const first=fx.spawn({radius:5.5}),map=first.fire.geometry.attributes.uv;
  fx.update(.29);
  const second=fx.spawn({radius:5.5});
  assert.equal(loads,1);
  assert.equal(first.fire.material.map.uuid,second.smoke.material.map.uuid);
  assert.notDeepEqual(map.array,second.fire.geometry.attributes.uv.array);
  assert.equal(first.smoke.geometry.userData.frame,31);
  const reused=fx.spawn({radius:1.75});
  assert.equal(first.fire.uuid,reused.fire.uuid);
  assert.equal(first.fire.geometry.userData.frame,0);
  assert.equal(scene.children.length,6);
  fx.dispose();assert.equal(disposed,0);other.dispose();other.dispose();
  assert.equal(disposed,1);assert.equal(scene.children.length,0);
 }finally{
  if(previous===undefined)delete globalThis.document;
  else globalThis.document=previous;
 }
});

test('smoke outlasts the hot phase, dims and frees its slot without another allocation',()=>{
 const scene=new T.Scene(),fx=createGrenadeExplosionV4(T,scene,{quality:'low'});
 const event={x:1,y:2.1,z:0,groundY:2,radius:5.5};
 const b=fx.spawn(event);
 const m=new T.Matrix4();b.smoke.getMatrixAt(1,m);
 assert.ok(Math.abs(m.elements[13]-2.018)<.001);
 fx.update(.26);const peak=b.smoke.material.opacity;
 fx.update(1.3);
 assert.equal(b.fire.visible,false);
 assert.equal(b.shards.visible,false);
 assert.ok(b.smoke.visible&&b.smoke.material.opacity<peak);
 fx.update(3);
 assert.equal(scene.children.length,0);
 const air=fx.spawn({...event,y:12});
 assert.equal(air.smoke.uuid,b.smoke.uuid);
 assert.ok(air.fire.visible&&air.shards.visible);
 air.smoke.getMatrixAt(1,m);assert.equal(m.elements[13],-100);
 fx.dispose();
});

test('engine atlas contains the original 32 square frames',()=>{
 const file=readFileSync(new URL('../dist/assets/fx/billow.webp',import.meta.url));
 assert.equal(file.subarray(8,16).toString(),'WEBPVP8X');
 assert.equal(file.readUIntLE(24,3)+1,1280);
 assert.equal(file.readUIntLE(27,3)+1,640);
 assert.ok(file.length<320*1024);
});
