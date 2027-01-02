import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {graphicsProfile} from '../dist/renderer-policy.js';
import {refugeStartupPolicy} from '../dist/refuge-startup.js';
const ua='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148';
test('standard iPhone entry and saved Ultra cannot flood the native drawing buffer',()=>{
 for(const q of ['auto','high','performance']) {
  const request=graphicsProfile({userAgent:ua,maxTouchPoints:5,gpu:{}},q);
  const s=refugeStartupPolicy(request,{quality:q});
  assert.equal(s.compact,true);
  assert.equal(s.staged,true);
  assert.equal(s.render.preferWebGL,true);
  assert.equal(s.render.antialias,false);
  assert.equal(s.render.shadows,false);
  assert.equal(s.render.maxPixels,330000);
  assert.equal(s.civilTextureEdge,320);
 }
});
test('desktop and intended explicit WebXR playback retain existing art policy',()=>{
 for(const env of [{userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'},{userAgent:'Mozilla/5.0 OculusBrowser/33 Android'}]){
  assert.equal(refugeStartupPolicy(graphicsProfile(env,'high'),{quality:'high'}).compact,false);
 }
});
test('compact stage uses base fixtures, no timed display payload and a static outdoor backdrop',()=>{
 const source=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
 assert.match(source('hideout-art.js'),/optionalDecor=\(load,options\)=>compactBoot\?Promise.resolve\(null\)/);
 assert.match(source('hideout-art.js'),/createRefugeBootMaps\(T,\{[^}]*compact:compactBoot/);
 assert.match(source('refuge-boot-assets.js'),/compact\?queue\.then\(get\):get\(\)/);
 assert.match(source('planque.js'),/if\(stagedRefuge&&!compactAppleRefuge\)setTimeout/);
 assert.match(source('planque.js'),/compactAppleRefuge&&\['weapons','workshop','robots','outfits'\].+art.startShowcase/);
 assert.match(source('planque.js'),/const panoramicOnly=\(compactAppleRefuge\|\|/);
});
