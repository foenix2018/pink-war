import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {primeCampaignEnemyTemplates} from '../dist/campaign-encounter-performance.js';
import {reco1MotionAssets,reco1Assets} from '../dist/reco1-assets.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createEnemyFactory} from '../dist/enemies.js';

test('motion-only users do not materialize REC-01 visuals; full REC-01 gets identical native clips',()=>{
 const motion=reco1MotionAssets();assert.equal(reco1MotionAssets(),motion);
 for(const key of ['parts','textures','materials'])assert.equal(key in motion,false);
 assert.equal(motion.motion.bones.length,41);
 const full=reco1Assets();assert.equal(reco1Assets(),full);assert.equal(full.clips,motion.clips);
 assert.ok(full.parts.every(p=>p.geometry.isBufferGeometry));assert.ok(full.textures.every(t=>t.isDataTexture));
 assert.ok(full.materials.every(m=>m.isMaterial));
 assert.deepEqual(Object.keys(motion.clips).sort(),['idle','rifle','run','walk','walkRifle']);
 const digest=createHash('sha256');let bytes=0;
 const add=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);digest.update(b);bytes+=b.length;};
 for(const part of full.parts){for(const [k,v] of Object.entries(part.geometry.attributes).sort(([a],[b])=>a.localeCompare(b))){digest.update(k);add(v.array);}add(part.geometry.index.array);}
 for(const texture of full.textures)add(texture.image.data);
 for(const clip of Object.values(full.clips))for(const track of clip.tracks){add(track.times);add(track.values);}
 assert.equal(bytes,4675140);assert.equal(digest.digest('hex'),'2319f861bfc0bc5facfe04b381d50a2e345aab0c39a224dd8b4882afd20f61f3');
});
test('preparation prefers actual current enemies, deduplicates normalized forms, respects floor and mobile budget',async()=>{
 const calls=[],factory={warmTemplate:(...args)=>{calls.push(args);return true;}};
 const game={player:{x:0,z:0,elevation:0},enemies:[{form:'stalker',hp:100,elite:false,ranged:false},{form:'stalker',hp:100,ranged:true}]};
 const layout={ENCOUNTERS:{far:[{form:'synth',x:110,z:0}],floor:[{form:'brute',x:0,z:0,y:20}],near:{wave:5,units:[{form:'probe',x:8,z:0},{form:'stalker',x:3,z:0}]} }};
 let n=0,r=await primeCampaignEnemyTemplates(factory,game,layout,{compact:true,yieldFrame:async()=>n++});
 assert.deepEqual(calls,[[false,true,'stalker']]);assert.equal(n,1);assert.equal(r.warmed,1);
 calls.length=0;r=await primeCampaignEnemyTemplates(factory,game,layout,{chapter:4,yieldFrame:async()=>{}});
 assert.deepEqual(calls,[[false,true,'stalker'],[false,true,'probe']]);assert.equal(r.warmed,2);
 calls.length=0;r=await primeCampaignEnemyTemplates(factory,game,layout,{chapter:15,compact:true,yieldFrame:async()=>{throw Error('must not yield')}});
 assert.equal(r.warmed,0);assert.deepEqual(calls,[]);
 r=await primeCampaignEnemyTemplates(factory,game,layout,{headset:true,yieldFrame:async()=>{throw Error('must not yield')}});assert.equal(r.warmed,0);
});
test('actual stock mesh buffers match the previous production rig byte-for-byte; prewarm does not create independent visible actors',()=>{
 const m=()=>new T.MeshStandardMaterial(),g=()=>new T.MeshBasicMaterial();
 const factory=createEnemyFactory({monster:m(),monsterFace:m(),cyan:g(),rose:g(),violet:g(),pale:g()},{detail:'high',crawlerCompact:true});
 const expected={stalker:'eac356ca8ceea76e1e19e94061efb0ac1596e4c902806488e6b9495a65924c84',synth:'e52a91884f40426f43ea59d9ff1830bcf967049b681dca101e2393b1c8e99d63',probe:'2e7e6d542ded7b19959b79b19dbd3e6714a09af616e9fcbc80f16c40f0cd1f5f',scuttler:'811f69cf255ea403f70eac4efc87c5dce857347b34dc2226e5ce30b8955a31d1',brute:'2922decb616e2309be9bdcf3884f805a6b2f343ed9116a98b546aa14abcafd62',listener:'d3e5f6723949929500902b1297fa67ca0fed46d48b3f8b03bc7eb18f6f3f08d6'};
 for(const [form,elite,ranged] of [['stalker',false,true],['synth',false,true],['probe',false,true],['scuttler',false,false],['brute',true,true],['listener',false,true]]){
  assert.equal(factory.warmTemplate(elite,ranged,form),true);
  assert.equal(factory.warmTemplate(elite,ranged,form),false);
  const a=factory.create(elite,ranged,form),b=factory.create(elite,ranged,form),sha=createHash('sha256');
  assert.equal(a.parent,null);assert.notEqual(a.userData.skeleton,b.userData.skeleton);
  a.traverse(o=>{if(o.isMesh){for(const [key,attr] of Object.entries(o.geometry.attributes).sort(([a],[b])=>a.localeCompare(b))){sha.update(key);sha.update(Buffer.from(attr.array.buffer,attr.array.byteOffset,attr.array.byteLength));}if(o.geometry.index){const attr=o.geometry.index;sha.update(Buffer.from(attr.array.buffer,attr.array.byteOffset,attr.array.byteLength));}}});
  assert.equal(sha.digest('hex'),expected[form],form);
  a.dispatchEvent({type:'removed'});b.dispatchEvent({type:'removed'});
 }
});
test('11 campaign entries warm after the first actual draw and before enabling controls',()=>{
 for(const level of ['ligne9',...['4','6','7','8','9','10','11','12','14','15'].map(n=>'niveau'+n)]){
  const s=readFileSync(new URL('../dist/'+level+'.js',import.meta.url),'utf8'),boot=s.slice(s.indexOf('async function boot()'));
  const warm=boot.indexOf('await primeCampaignEnemyTemplates'),ready=boot.indexOf('hud.hidden=false;started=true');
  const firstRender=boot.indexOf(level==='niveau11'?'await blackout.render(renderer,scene,camera,lamp,lampOn)':'await renderer.renderAsync(scene,camera)');
  assert.ok(firstRender>=0&&firstRender<warm&&warm<ready,level);
 }
});
