import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {FORTRESS_WALLS} from '../dist/arena-fortress.js';
import {updateArenaTurrets} from '../dist/arena-defense.js';
import {ENEMY_AUDIO,ENEMY_WEAPON_AUDIO,enemyWeaponAudioProfile} from '../dist/enemy-audio-profiles.js';
import {COMBAT_SAMPLES,loadCombatSamples,playEnemyEvent,stopEnemyShots} from '../dist/laser-sound.js';
import {audioMock} from './audio-mock.mjs';

test('alternate Sentinel weapons have their own timbre, and every audio profile has a bundled shot source',()=>{
 for(const form of ['se04','sentinel']){
  const rapid=enemyWeaponAudioProfile(form,'r9'),heavy=enemyWeaponAudioProfile(form,'nova');
  assert.notEqual(rapid.sample,heavy.sample);assert.ok(rapid.pitch>heavy.pitch);
  assert.ok(rapid.tail<heavy.tail);assert.ok(rapid.rate>heavy.rate);
 }
 for(const p of [...Object.values(ENEMY_AUDIO),...Object.values(ENEMY_WEAPON_AUDIO)]){
  assert.ok(COMBAT_SAMPLES[p.sample]);assert.ok(p.rate>0&&p.tail>0);
 }
});
test('actual arena sentry discharge publishes the emitted weapon and muzzle; lock alone creates no projectile',()=>{
 const game=new ArenaGame([...FORTRESS_WALLS],()=>.5);game.wave=1;game.nextWave=-1;
 const t=game.turrets[0];Object.assign(t,{x:0,z:0});game.turrets=[t];game.player.z=10;
 game.time=5;updateArenaTurrets(game);
 assert.equal(game.bullets.length,0);assert.ok(!game.drainEvents().some(e=>e.type==='turret-shot'));
 game.time=6;updateArenaTurrets(game);
 const shots=game.drainEvents().filter(e=>e.type==='turret-shot');assert.equal(shots.length,1);
 const b=game.bullets[0];assert.equal(shots[0].weapon,b.weapon);
 assert.deepEqual([shots[0].x,shots[0].y,shots[0].z],[b.x,b.y,b.z]);
});
test('weapon tag chooses the correct recorded layer; walls retain the low-pass filter',async()=>{
 const f=audioMock(),paths=Object.values(COMBAT_SAMPLES);
 f.ctx.decodeAudioData=async b=>({duration:.6,id:new Uint8Array(b)[0]});
 await loadCombatSamples(f.ctx,async path=>({ok:true,arrayBuffer:async()=>new Uint8Array([paths.indexOf(path)]).buffer}));
 const game={player:{x:0,z:0,elevation:0},blocked:()=>true};
 for(const [form,weapon] of [['se04','nova'],['se04','r9'],['sentinel','r9'],['sentinel','nova'],['bastion','bastion-pulse'],['rec02','r9'],['probe','probe']]){
  const n=f.nodes.length,p=enemyWeaponAudioProfile(form,weapon);
  assert.equal(playEnemyEvent(f.ctx,{type:form==='bastion'||form==='rec02'?'turret-shot':'enemy-shot',form,weapon,x:5,y:1.55,z:0},{game}),true);
  const recent=f.nodes.slice(n);
  assert.ok(recent.some(x=>x.kind==='buffer'&&x.buffer?.id===paths.indexOf(COMBAT_SAMPLES[p.sample])));
  assert.ok(recent.some(x=>x.kind==='filter'&&x.frequency.value===780));
  stopEnemyShots(f.ctx);
 }
});

test('drones, scout, support, sentry and Bastion have distinct notes and warnings never play a firing layer',()=>{
 const mock=audioMock(),game={player:{x:0,z:0},blocked:()=>false};
 for(const [form,weapon,pitch] of [
  ['probe','probe',2280],['rec04','rec04-ion',3120],['rec02','r9',1110],['turret','enemy',790],['bastion','bastion-pulse',126]
 ]){
  const n=mock.nodes.length,event={x:4,y:1.55,z:0,form,weapon};
  assert.ok(playEnemyEvent(mock.ctx,{...event,type:'turret-lock'},{game}));
  const signature=xs=>xs.some(x=>x.kind==='oscillator'&&x.frequency.automation.some(a=>a.value===pitch));
  assert.equal(signature(mock.nodes.slice(n)),false);
  const started=mock.nodes.length;
  assert.ok(playEnemyEvent(mock.ctx,{...event,type:'turret-shot'},{game}));
  assert.ok(signature(mock.nodes.slice(started)),form);
  stopEnemyShots(mock.ctx);
 }
});
