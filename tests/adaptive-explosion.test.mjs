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
