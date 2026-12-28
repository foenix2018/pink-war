import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createPremiumStrikeFX} from '../dist/melee-flow-fx.js';
import {createWorldStrikeFX,strikeColour} from '../dist/melee-limb-fx.js';
import {createLyluMotionRig} from '../dist/lylu-motion-rig.js';
import {createHeroComboPose,comboFrame} from '../dist/hero-combo-pose.js';

function setup(low=true){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera();camera.position.set(0,2,4);scene.add(camera);scene.updateMatrixWorld(true);
 return {scene,camera,trail:createPremiumStrikeFX(T,scene,{low})};
}
test('fast same-limb trail survives 8–12 Hz frames, retains original colour and same buffers',()=>{
 for(const low of [true,false]){
  const {scene,camera,trail}=setup(low);const buffers=scene.children.filter(m=>m.isMesh).map(m=>m.geometry.attributes.position.array);
  trail.sample(new T.Vector3(0,1,0),0,'7:right:punch',0xff53a6,camera);
  trail.sample(new T.Vector3(.65,1,0),.100,'7:right:punch',0xff53a6,camera);
  assert.equal(trail.stats().activeTrails,1,'real movement must not create an invisible single-point segment');
  trail.sample(new T.Vector3(.72,1.14,0),.125,'7:right:punch',0xff53a6,camera);
  assert.equal(trail.stats().color,'ff53a6');
  assert.equal(trail.stats().samples,3);
  assert.equal(trail.stats().activeTrails,1);
  scene.children.filter(m=>m.isMesh).forEach((m,i)=>assert.equal(m.geometry.attributes.position.array,buffers[i]));
  trail.dispose();
 }
});
test('new limb or stale time cannot create a connecting ribbon; large jump still breaks',()=>{
 const {camera,trail}=setup();
 trail.sample(new T.Vector3(0,1,0),0,'1:left',0xffffff,camera);
 trail.sample(new T.Vector3(.6,1,0),.100,'2:right',0xffffff,camera);
 assert.equal(trail.stats().visible,false);
 trail.sample(new T.Vector3(.7,1,0),.116,'2:right',0xffffff,camera);
 assert.equal(trail.stats().activeTrails,1);
 trail.sample(new T.Vector3(.8,1,0),.400,'2:right',0xffffff,camera);
 assert.equal(trail.stats().visible,false);
 trail.sample(new T.Vector3(3.0,1,0),.500,'2:right',0xffffff,camera);
 assert.equal(trail.stats().visible,false);
 trail.dispose();
});
test('root replacement and same-strike teleport clear existing world ribbon; colours are unchanged',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),root=new T.Group();scene.add(camera,root);camera.position.set(0,2,4);scene.updateMatrixWorld(true);
 let model={root,jointPositions:()=>({rightWrist:new T.Vector3(root.position.x+.3,1,0),rightElbow:new T.Vector3(root.position.x,1,0)})};
 const fx=createWorldStrikeFX(T,{scene,camera,getModel:()=>model});
 const game={state:'playing',time:.08,characterId:'ghju',player:{hp:100,grounded:true},presentationMelee:{kind:'butt',id:7,at:0}};
 fx.update(game,.08);
 root.position.x=.12;game.time=.10;fx.update(game,.02);assert.ok(fx.stats().visible);
 root.position.x+=4;game.time=.125;fx.update(game,.025);assert.equal(fx.stats().visible,false);assert.equal(fx.stats().samples,1);
 game.time=.15;root.position.x+=.1;fx.update(game,.025);assert.ok(fx.stats().visible);
 model={...model,root:new T.Group()};scene.add(model.root);game.time=.18;fx.update(game,.03);assert.equal(fx.stats().samples,1);
 assert.equal(strikeColour(game,true),0xffffff);assert.equal(strikeColour({characterId:'lylu'}),0x45a5ff);assert.equal(strikeColour(game),0xff53a6);
 fx.dispose();
});
test('native LYLU body clip measures actual root speed across 125ms frames, paused frames do not integrate',()=>{
 const model=createLyluMotionRig(),pose=createHeroComboPose(model);let t=0,x=0;
 function step(dt,dx){
  t+=dt;x+=dx;
  model.update(t,dt,{position:{x,z:0,elevation:0},yaw:0,velocity:{x:3,y:0,z:0},moving:false});
  model.root.position.x=x;
  pose.poser({step:0,chain:0,t,delay:.19,turn:0,id:1},dt);
  model.root.updateMatrixWorld(true);
  for(const name of ['Hips','RightHand','LeftFoot','RightFoot'])assert.ok(model.actor.bone(name).matrixWorld.elements.every(Number.isFinite));
  return pose.etat.rootSpeed;
 }
 step(.001,0);
 const v=step(.125,.375);
 assert.ok(Math.abs(v-3)<1e-5,'actual root velocity should be 3m/s, not 7.5: '+v);
 assert.equal(step(0,0),v);
 assert.equal(comboFrame(0,.19,.19).w,1,'authored contact frame unchanged');
});
