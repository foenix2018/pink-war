import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {SHADOW_REACH,shadowReachWeight,setShadowFocus} from '../dist/shadow-reach-policy.js';
import {createWorldShadows,localShadowMapsAllowed,shadowBudget} from '../dist/world-shadows.js';
import {setShadowMode} from '../dist/shadow-options.js';
test('full shadows nearby, continuous fade from 15 m, strictly zero at and beyond 20 m',()=>{
 assert.equal(SHADOW_REACH,20);
 assert.equal(shadowReachWeight(0),1);
 assert.equal(shadowReachWeight(15),1);
 assert.equal(shadowReachWeight(17.5),.5);
 assert.equal(shadowReachWeight(20),0);
 assert.equal(shadowReachWeight(30),0);
 assert.equal(shadowReachWeight(NaN),0);
});
test('world-space origin tracks player floor elevation, not the shoulder camera',()=>{
 const scene=new T.Scene();setShadowFocus(scene,{x:5,z:-12,elevation:3.4,y:9});
 assert.deepEqual(scene.userData.pwShadowFocus,{x:5,y:3.4,z:-12});
 setShadowFocus(scene,{x:52,z:20,y:2});assert.deepEqual(scene.userData.pwShadowFocus,{x:52,y:2,z:20});
});
test('on compact devices a single local atlas is bounded and economy or headset can skip it',()=>{
 setShadowMode('realistic');
 assert.equal(localShadowMapsAllowed({phone:true},'auto'),true);
 assert.equal(localShadowMapsAllowed({phone:true},'performance'),false);
 assert.equal(localShadowMapsAllowed({headset:true},'high'),false);
 assert.deepEqual(shadowBudget({localOnly:true}),{size:768,span:46,hz:5,torchSize:256});
 const scene=new T.Scene(),light=new T.DirectionalLight(),renderer={shadowMap:{}};
 const shadows=createWorldShadows(T,{scene,light,renderer,profile:{localOnly:true}});
 shadows.update(0,{x:0,z:0},{entities:[{x:0,z:0},{x:35,z:0}]});
 assert.equal(shadows.contacts.count,1);assert.equal(renderer.pwLocalShadowBudget,true);
 setShadowMode('soft');assert.equal(localShadowMapsAllowed({phone:true},'auto'),false);
 setShadowMode('realistic');shadows.dispose();
});
