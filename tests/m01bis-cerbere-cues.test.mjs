import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {attachM01Cerbere,bindM01CerbereModel,cerbereTellPose} from '../dist/m01bis-cerbere.js';

test('Cerbère warns once with a strike-specific cue before it can inflict damage',()=>{
 for(const leap of [false,true]){
  const events=[];
  const game={time:1,player:{x:119.4,z:-28,elevation:0},blocked:()=>false,event:(kind,data)=>events.push([kind,data]),damage:()=>events.push(['damage'])};
  const e=attachM01Cerbere({},game);
  e.strikes=leap?1:0;
  e.motionEnd=game.time;
  e.stepCustom(game,1/60);
  assert.equal(e.bossMotion,'tell');
  assert.equal(events[0][0],'enemy-melee-windup');
  assert.equal(events[0][1].cerbereAttack,leap?'leap':'rush');
  assert.equal(events[0][1].duration,e.motionEnd-e.motionSince);
  game.time=e.motionEnd-.06;
  e.stepCustom(game,1/60);
  assert.ok(e.tellProgress>.8);
  assert.equal(events.length,1);
  game.time=e.motionEnd+.001;
  e.stepCustom(game,1/60);
  assert.equal(e.bossMotion,leap?'leap':'rush');
  assert.deepEqual(events.map(x=>x[0]),['enemy-melee-windup','enemy-melee']);
  assert.equal(e.hp,2000);
 }
});

test('the actual GLB drops its shoulders in a rush tell and loads the rear in a leap tell',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/cerbere-omega-v16.glb',import.meta.url));
 const a=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .register(()=>({name:'Node test textures',loadTexture:()=>Promise.resolve(new T.Texture())}))
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 const model=bindM01CerbereModel(T,a);
 const e={x:120,z:-27,elevation:0,yaw:0,bossMotion:'tell',tellProgress:1};
 const chest=a.scene.getObjectByName('COFFRE'),hip=a.scene.getObjectByName('BASSIN');
 const frame=leap=>{e.leap=leap;for(let i=0;i<120;i++)model.update(e,1/60);return chest.position.y-hip.position.y;};
 assert.ok(cerbereTellPose(false,1).light>1.5);
 const rush=frame(false),leap=frame(true);
 assert.ok(rush<-.12,`rush posture ${rush}`);
 assert.ok(leap>.38,`leap posture ${leap}`);
 assert.equal(model.root.position.y,0);
 e.bossMotion='pursuit';
 for(let i=0;i<120;i++)model.update(e,1/60);
 assert.ok(Math.abs(chest.position.y-hip.position.y)<.13);
});
