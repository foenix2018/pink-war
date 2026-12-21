import test from 'node:test';
import assert from 'node:assert/strict';
import {configureQuestXR,isMetaQuest,rememberQuestQuality} from '../dist/quest-render-budget.js';
import {graphicsProfile,renderPixelRatio} from '../dist/renderer-policy.js';
const meta={userAgent:'Mozilla/5.0 (Linux; Android 14; Quest 3) OculusBrowser/41.1',gpu:{}};
const desktop={userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',platform:'MacIntel',gpu:{}};
const iphone={userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)',platform:'iPhone',gpu:{}};
const pico={userAgent:'Mozilla/5.0 Linux Android PicoBrowser/4.0',gpu:{}};
test('Quest gets WebGL and a bounded preview, but not the phone art or controls',()=>{
 const p=graphicsProfile(meta);
 assert.ok(p.quest&&p.headset&&p.preferWebGL);
 assert.equal(p.phone,false);assert.equal(p.antialias,false);assert.equal(p.shadows,false);
 assert.equal(p.artQuality,'auto');assert.equal(p.skyWidth,1024);
 assert.ok(renderPixelRatio(p,2,2100,1400)<.61);
 assert.equal(graphicsProfile(meta,'high').antialias,true);
 assert.equal(graphicsProfile(meta,'high').shadows,true);
});
test('iPhone, Mac and other headsets keep their original path',()=>{
 assert.ok(graphicsProfile(iphone).ios);assert.ok(graphicsProfile(desktop).mac);
 assert.equal(graphicsProfile(desktop).preferWebGL,false);
 assert.equal(graphicsProfile(pico).headset,true);assert.equal(graphicsProfile(pico).quest,false);
 assert.equal(isMetaQuest(iphone),false);
});
test('compositor scale and foveation are scoped, respect lighter callers and never resize during XR',()=>{
 const calls=[];const xr={setFramebufferScaleFactor:x=>calls.push(['scale',x]),setFoveation:x=>calls.push(['foveation',x])};const r={xr};
 assert.deepEqual(configureQuestXR(r,meta),{scale:.79,foveation:.65});
 assert.deepEqual(calls.splice(0),[['scale',.79],['foveation',.65]]);
 rememberQuestQuality(r,'performance');
 assert.deepEqual(configureQuestXR(r,meta,{scale:.68,foveation:.81}),{scale:.68,foveation:.81});
 rememberQuestQuality(r,'high');
 assert.deepEqual(configureQuestXR(r,meta),{scale:.90,foveation:.55});
 assert.deepEqual(configureQuestXR(r,pico,{scale:.93,foveation:.5}),{scale:.93,foveation:.5});
 calls.length=0;xr.isPresenting=true;configureQuestXR(r,meta);
 assert.deepEqual(calls,[['foveation',.55]]);
 assert.doesNotThrow(()=>configureQuestXR({},meta));
});
