import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tryJump,endSlide,SLIDE_RULES} from '../dist/locomotion.js';
import {characterForId,CHARACTERS,NOX_PROFILE,NOX_ENABLED} from '../dist/characters.js';

// 12 décembre 2026 : NOX-1, nouveau personnage (derrière ?character=nox). Corps = GLB fourni, 38 clips « nox_* » retargetés depuis
// Mixamo / Quaternius ; mobilité propre (triple saut, jambes plus vives, glissade rechargée plus vite) sans toucher GHJU / LYLU.
const glb=readFileSync(new URL('../dist/assets/nox/nox-1.glb',import.meta.url));
const json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString('utf8'));
const clips=new Map(json.animations.map(a=>[a.name,a]));

test('the NOX-1 GLB carries every clip the soldier plays, with metres-per-second for the loops',()=>{
  const need=['idle','walk','run','sprint','ninjaRun','walkBack','runBack','walkLeft','walkRight','runLeft','runRight','crouchIdle','crouchWalk','crouchBack','crouchLeft','crouchRight',
    'jump','doubleJump','fall','land','landHard','hit','rifleIdle','roll','slideStart','slideLoop','slideExit','climb','flipStart','flipLoop','flipLand'];
  for(const n of need)assert.ok(clips.has('nox_'+n),`nox_${n} missing`);
  assert.ok([...clips.keys()].filter(n=>n.startsWith('nox_')).length>=38);
  for(const n of ['walk','run','sprint','walkBack','runLeft','crouchWalk'])assert.ok(clips.get('nox_'+n).extras?.speed>0,`nox_${n} has no speed`);
  for(const a of json.animations.filter(a=>a.name.startsWith('nox_')))assert.ok(a.samplers.length>20,`${a.name} animates too few channels`);
});
test('the robot keeps its grip bones and the Mixamo skeleton the retarget needs',()=>{
  const names=new Set(json.nodes.map(n=>n.name));
  for(const n of ['CARG1_Grip_L','CARG1_Grip_R','mixamorig:Hips','mixamorig:Spine2','mixamorig:LeftArm','mixamorig:RightForeArm','mixamorig:LeftHand'])assert.ok(names.has(n)||names.has(n.replace(':','')),n);
});
test('provenance is recorded for every borrowed clip',()=>{
  const p=JSON.parse(readFileSync(new URL('../dist/assets/nox/nox-sources.json',import.meta.url),'utf8'));
  assert.equal(p.clips.count,38);assert.ok(p.sources.some(s=>/Mixamo/.test(s.author))&&p.sources.some(s=>s.license==='CC0 1.0'));
});
test('extra air jumps: one for everybody, two for a hero who declares maxAirJumps',()=>{
  const mk=extra=>({grounded:true,crouched:false,verticalSpeed:0,airJumps:0,doubleJumpEnabled:true,...extra});
  const hero=mk({});assert.equal(tryJump(hero,[],0),'ground');assert.equal(tryJump(hero,[],.5),'double');assert.equal(tryJump(hero,[],1),null,'a normal hero cannot triple-jump');
  const nox=mk({maxAirJumps:2,jumpMul:1.08});assert.equal(tryJump(nox,[],0),'ground');assert.ok(Math.abs(nox.verticalSpeed-7.25*1.08)<1e-9);
  assert.equal(tryJump(nox,[],.5),'double');assert.equal(tryJump(nox,[],1),'triple');assert.equal(tryJump(nox,[],1.5),null);assert.equal(nox.airJumps,2);
});
test('slide recovery scales with slideCooldownMul and is untouched otherwise',()=>{
  const a={sliding:true,slideTime:.4};endSlide(a);assert.equal(a.slideCooldown,SLIDE_RULES.cooldown);
  const b={sliding:true,slideTime:.4,slideCooldownMul:.45};endSlide(b);assert.ok(Math.abs(b.slideCooldown-SLIDE_RULES.cooldown*.45)<1e-9);
});
test('NOX stays out of the roster and out of characterForId unless the flag is on',()=>{
  assert.equal(NOX_ENABLED,false);assert.ok(!CHARACTERS.some(c=>c.id==='nox'));assert.equal(characterForId('nox').id,'ghju');
  assert.equal(NOX_PROFILE.name,'NOX-1');assert.ok(NOX_PROFILE.robot);assert.equal(NOX_PROFILE.mobility.maxAirJumps,2);assert.ok(NOX_PROFILE.mobility.speedMul>1);
});
test('the game applies the mobility block and the scene builds the robot soldier for it',()=>{
  const game=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8'),scene=readFileSync(new URL('../dist/scene.js',import.meta.url),'utf8');
  assert.match(game,/applyHeroMobility\(session\)/);assert.match(game,/airJumps:\s*game\.player\.airJumps/);
  assert.match(scene,/profile\.robot\?createNoxSoldier\(/);assert.match(readFileSync(new URL('../dist/game-logic.js',import.meta.url),'utf8'),/\(p\.speedMul\|\|1\)/);
});
