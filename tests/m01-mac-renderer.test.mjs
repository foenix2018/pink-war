import test from 'node:test';
import assert from 'node:assert/strict';
import { graphicsProfile, vesperGraphicsProfile } from '../dist/renderer-policy.js';

const mac={platform:'MacIntel',userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7)',gpu:{}};
const ios={...mac,maxTouchPoints:5};
const pc={platform:'Win32',userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',gpu:{}};
test('level 1 automatically prefers WebGL 2 on Mac without reducing its selected visual tier',()=>{
 for(const quality of ['auto','low','balanced','performance','high']){
  assert.equal(graphicsProfile(mac,quality).preferWebGL,false);
  assert.deepEqual(vesperGraphicsProfile(mac,quality),{...graphicsProfile(mac,quality),preferWebGL:true});
 }
});
test('iPhone/iPad and PC keep their existing backend; explicit WebGPU is diagnostic only on compatible profiles',()=>{
 assert.deepEqual(vesperGraphicsProfile(ios,'auto'),graphicsProfile(ios,'auto'));
 assert.equal(vesperGraphicsProfile(ios,'auto',{renderer:'webgpu'}).preferWebGL,true);
 assert.deepEqual(vesperGraphicsProfile(pc,'auto'),graphicsProfile(pc,'auto'));
 assert.equal(vesperGraphicsProfile(mac,'auto',{renderer:'webgpu'}).preferWebGL,false);
 assert.equal(vesperGraphicsProfile(mac,'auto',{renderer:'webgpu',immersive:true}).preferWebGL,true);
 assert.equal(vesperGraphicsProfile(pc,'auto',{renderer:'webgl'}).preferWebGL,true);
});
