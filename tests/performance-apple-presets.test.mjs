import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CHAPTER_ROUTES} from '../dist/hideout-state.js';
import {graphicsProfile,renderPixelRatio} from '../dist/renderer-policy.js';
const mac={platform:'MacIntel',userAgent:'Mozilla (Macintosh; Intel Mac OS X 14_0) Safari/605.1.15',maxTouchPoints:0,gpu:{}};
const phone={platform:'iPhone',userAgent:'Mozilla (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/605.1.15',maxTouchPoints:5,gpu:{}};
test('Performance on Retina Mac renders fewer pixels than Auto with expensive passes kept off',()=>{
 const auto=graphicsProfile(mac),performance=graphicsProfile(mac,'performance'),low=graphicsProfile(mac,'low'),high=graphicsProfile(mac,'high');
 const size=(p)=>renderPixelRatio(p,2,1440,900);
 assert.ok(size(performance)<size(low)&&size(low)<=size(auto)&&size(auto)<size(high));
 assert.equal(performance.maxPixels,850000);assert.equal(performance.economy,true);
 assert.equal(performance.shadows,false);assert.equal(performance.antialias,false);assert.equal(performance.artQuality,'low');assert.equal(performance.adaptive,true);
 assert.equal(performance.preferWebGL,false);assert.equal(high.shadows,true);assert.equal(high.maxPixels,3200000);
});
test('iPhone Economy and Performance cap only the canvas and preserve the iOS backend',()=>{
 const [f,l,a,h]=['performance','low','auto','high'].map(q=>graphicsProfile(phone,q));
 assert.deepEqual([f,l,a,h].map(p=>p.pixelRatioCap),[.82,.9,1,1.15]);
 assert.ok(renderPixelRatio(f,3,852,393)<renderPixelRatio(l,3,852,393));
 assert.equal(f.preferWebGL,true);assert.equal(l.shadows,false);assert.equal(f.shadows,false);assert.equal(h.shadows,true);
});
test('Quest keeps its explicitly separate render profile',()=>{
 const p=graphicsProfile({userAgent:'OculusBrowser Quest 3',gpu:{}},'performance');
 assert.equal(p.headset,true);assert.equal(p.adaptive,false);assert.equal(p.shadows,true);assert.equal(p.maxPixels,2400000);
});

test('every campaign route and both hub experiences use the shared renderer policy',()=>{
 const source=s=>readFileSync(new URL('../dist/'+s,import.meta.url),'utf8');
 for(const [chapter,route] of Object.entries(CHAPTER_ROUTES)){
  const boot=chapter==='1'?'vesper-combat.js':chapter==='2'?'level2-test.js':chapter==='5'?'ligne9.js':'niveau'+chapter+'.js';
  assert.ok(source(route).includes(boot),'boot of '+route);
  assert.match(source(boot),/from '.\/renderer-policy\.js(?:\?[^']*)?'/);
 }
 assert.match(source('scene.js'),/from '.\/renderer-policy\.js'/);
 assert.match(source('scene.js'),/createShootingRangeArt/);
 assert.match(source('planque.js'),/from '.\/renderer-policy\.js'/);
});

test('stand Auto uses contact shadows alone on phones while High restores dynamic maps',async()=>{
 const {rangeDynamicShadows}=await import('../dist/range-shadows.js');
 for(const q of ['auto','low','performance'])assert.equal(rangeDynamicShadows(graphicsProfile(phone,q),q),false);
 assert.equal(rangeDynamicShadows(graphicsProfile(phone,'high'),'high'),true);
 assert.equal(rangeDynamicShadows(graphicsProfile(mac,'auto'),'auto'),false);
 assert.equal(rangeDynamicShadows(graphicsProfile(mac,'high'),'high'),true);
 const quest=graphicsProfile({userAgent:'OculusBrowser Quest 3',gpu:{}},'auto');
 assert.equal(rangeDynamicShadows(quest,'auto'),true);
});
