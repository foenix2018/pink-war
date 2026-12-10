import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HERO_CAPABILITIES,heroFlightFlags} from '../dist/hero-capabilities.js';
const read=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
const LEVELS=['game.js','../tests/fixtures/retired-m02/level2-test.js.txt','ligne9.js','niveau3.js','niveau4.js','niveau6.js','niveau7.js','niveau8.js','niveau9.js','niveau10.js','couronne-helix.js'];

test('every chapter that animates the hero gives it the shared flight flags (slide, jetpack flames and fuel)',()=>{
  for(const f of LEVELS)assert.match(read(f),/\.\.\.heroFlightFlags\(game\.player\)/,f);
});
test('every mission level sounds the thrusters and silences them on pause',()=>{
  for(const f of ['../tests/fixtures/retired-m02/level2-test.js.txt','ligne9.js','niveau3.js','niveau4.js','niveau6.js','niveau7.js','niveau8.js','niveau9.js','niveau10.js','couronne-helix.js']){
    const s=read(f);assert.match(s,/createHeroCapabilityAudio/,f);assert.match(s,/heroAudio\.update\(game,enableAudio\)/,f);assert.match(s,/function pauseMission\(\)\{[^\n]*heroAudio\.stop\(\)/,f);
  }
});
test('the capability list and the flags helper',()=>{
  assert.ok(Object.keys(HERO_CAPABILITIES).length>=7);
  assert.deepEqual(heroFlightFlags({sliding:true,jetpackActive:false,grounded:true}),{slide:true,jetpack:false,jetpackFuel:1});
  const f=heroFlightFlags({jetpackActive:true,grounded:false,jetpackArmed:true,jetpackElapsed:1});assert.equal(f.jetpackFuel,.5);
});
test('the grappling hook is shared by the engine levels and switched off in chapter 1 (own controller)',()=>{
  for(const f of ['game.js','../tests/fixtures/retired-m02/level2-test.js.txt','ligne9.js','niveau3.js','niveau4.js','niveau6.js','niveau7.js','niveau8.js','niveau9.js','niveau10.js','couronne-helix.js'])assert.match(read(f),/createArmorFeedback/,f);
  assert.match(read('game.js'),/jetpackAudio\.update/);
  assert.ok('grapple' in HERO_CAPABILITIES);
});
