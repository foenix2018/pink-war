import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.core.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {RoomGame} from '../dist/room-game.js';
import {enemyDischargeKind} from '../dist/enemy-discharge.js';
import {createLaserFX} from '../dist/laser-fx.js';
import {enemySignature,ENEMY_SIGNATURES,MELEE_VOICES,REC03_ALERT} from '../dist/enemy-signatures.js';
import {ENEMY_AUDIO} from '../dist/enemy-audio-profiles.js';
import {playEnemyEvent,stopEnemyShots} from '../dist/laser-sound.js';
import {createEnemyFoley} from '../dist/enemy-foley.js';
import {audioMock} from './audio-mock.mjs';
const actor=(form,more={})=>({id:11,x:0,z:-17,elevation:0,groundY:0,hp:1000,form,speed:0,radius:.8,ranged:true,aimHeight:1.35,
  yaw:Math.PI,attackTimer:0,stunnedUntil:0,awareness:'engaged',fireAllowedAt:0,phase:0,...more});
const config=(g,e,weaponTime=0)=>{
  g.wave=9;g.nextWave=-1;g.toSpawn=0;g.time=weaponTime;g.player.x=g.player.z=0;g.invulnerable=70;g.enemies=[e];return g;
};
function nextShot(g){
  for(let i=0;i<130;i++){
    g.step(1/60,{});
    const release=g.drainEvents().find(e=>e.type==='enemy-shot');
    if(release){const projectile=g.bullets.find(b=>b.id===release.bulletId);assert.ok(projectile);return {release,projectile};}
  }
  assert.fail('No firing event for '+g.enemies[0]?.form);
}
const game=(form,more,time)=>config(new ArenaGame([],()=>.5),actor(form,more),time);
const loadedSource=path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');

test('every existing combat chassis has a distinct presentation without adding weapons to cameras or melee-only units',()=>{
 assert.equal(Object.keys(ENEMY_SIGNATURES).length,17);
 const profiles=Object.values(ENEMY_SIGNATURES);
 assert.equal(new Set(profiles.map(p=>[p.trail.radius,p.trail.length,p.trail.color].join())).size,17);
 assert.equal(new Set(profiles.map(p=>[p.voice.start,p.voice.end,p.voice.seconds].join())).size,17);
 for(const form of Object.keys(ENEMY_AUDIO)){
  if(form==='spectre'){assert.ok(MELEE_VOICES.spectre);assert.equal(enemySignature(form,'enemy'),null);}
  else if(form==='sensor')assert.equal(enemySignature(form,'enemy'),null);
  else assert.ok(enemySignature(form,'enemy',enemyDischargeKind(form,'enemy')),form);
 }
 assert.equal(enemySignature('rec03','enemy'),null);
});
for(const k of [
 ['sp09',{},0,'lance'],['seer'],['stalker'],['synth'],['scuttler'],['listener'],['bulwark'],['brute'],
 ['sentinel',{},0,'r9'],['sentinel',{},4,'nova'],['se04',{},0,'r9'],['se04',{se04Volleys:2},0,'nova']
]){
 const [form,more,time,expectedWeapon]=k;
 test(`${form}${expectedWeapon?' / '+expectedWeapon:''}: actual discharge keeps the chassis from projectile to light and sound`,()=>{
  const g=game(form,more,time),{release,projectile}=nextShot(g);
  assert.equal(release.form,form);assert.equal(projectile.form,form);
  if(expectedWeapon)assert.equal(release.weapon,expectedWeapon);
  const expected=enemySignature(release.form,release.weapon,release.discharge);
  const scene=new T.Scene(),fx=createLaserFX(T,scene);
  fx.shot(release);fx.update([projectile],1/60,g);
  const halo=scene.getObjectByName('Laser / halo de couleur'),tint=new T.Color();
  assert.equal(halo.count,1);halo.getColorAt(0,tint);
  assert.equal(tint.getHex(),expected.trail.color);assert.equal(fx.stats().hostileTrails,1);
  const audio=audioMock();assert.equal(playEnemyEvent(audio.ctx,release,{game:g}),true);
  assert.ok(audio.nodes.some(n=>n.kind==='oscillator'&&n.frequency.automation.some(a=>a.value===expected.voice.start)));
  stopEnemyShots(audio.ctx);fx.dispose();
 });
}
test('real Spectre windup and strike are audible but do not make a projectile',()=>{
 const g=game('spectre',{z:-1.6,ranged:false}),attack=[];
 for(let i=0;i<55;i++){
  g.step(1/60,{});
  attack.push(...g.drainEvents().filter(e=>e.type.startsWith('enemy-')));
 }
 assert.deepEqual(attack.map(e=>e.type),['enemy-melee-windup','enemy-melee']);
 assert.equal(g.bullets.length,0);
 const audio=audioMock();
 assert.ok(attack.every(e=>playEnemyEvent(audio.ctx,e,{game:g})));
 assert.ok(audio.nodes.some(n=>n.kind==='oscillator'&&n.frequency.automation.some(a=>a.value===MELEE_VOICES.spectre.start)));
 stopEnemyShots(audio.ctx);
});
test('REC-03 has a distinct alert, not an enemy discharge',()=>{
 const source=loadedSource('campaign-rec03.js');
 assert.match(source,/sensor-alert[^\n]*form:'rec03'/);assert.doesNotMatch(source,/enemy-shot|turret-shot|bullets\.push/);
 const audio=audioMock(),g=game('seer');
 assert.ok(playEnemyEvent(audio.ctx,{type:'sensor-alert',form:'rec03',id:'rec03',x:3,y:1.5,z:0},{game:g}));
 assert.ok(audio.nodes.some(n=>n.kind==='oscillator'&&n.frequency.automation.some(a=>a.value===REC03_ALERT.start)));
 stopEnemyShots(audio.ctx);
});
test('the room simulation preserves the hostile chassis and casts the same bolt color as the arena',()=>{
 const room={hasFloor:()=>true,floorAt:()=>0,trace:()=>null,canStand:()=>true};
 const g=new RoomGame(room,()=>.5);assert.ok(g.start({x:0,y:1.65,z:0}));
 config(g,actor('listener',{z:-8}));const {release,projectile}=nextShot(g);
 assert.equal(projectile.form,release.form);assert.equal(projectile.discharge,'rail');
 const scene=new T.Scene(),fx=createLaserFX(T,scene);
 fx.shot(release);fx.update([projectile],.016,g);
 const halo=scene.getObjectByName('Laser / halo de couleur'),tint=new T.Color();halo.getColorAt(0,tint);
 assert.equal(tint.getHex(),ENEMY_SIGNATURES.listener.trail.color);fx.dispose();
});
test('slow feet accumulate actual ground travel across high-refresh frames',async()=>{
 const audio=audioMock(),played=[];
 audio.ctx.decodeAudioData=async()=>({duration:.15});
 const foley=createEnemyFoley(audio.ctx,{fetchFile:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}),stepBank:{play:(...args)=>played.push(args)}});
 await foley.load();
 const a=actor('bulwark',{x:5,z:0,grounded:true});
 for(let i=0;i<180;i++){
  a.x+=.010;audio.ctx.tick(1/120);
  foley.update({listener:{x:0,y:1.55,z:0},actors:[a],surfaceAt:()=> 'metal'});
 }
 assert.equal(played.length,1);assert.equal(played[0][0],'metal');foley.dispose();
});
test('all twenty campaign entry modules and every combat host use this single path; final silence stays guarded',()=>{
 const modules=['vesper-combat','level2-test','niveau3','niveau4','ligne9',...Array.from({length:15},(_,i)=>'niveau'+(i+6))];
 assert.equal(modules.length,20);
 for(const m of modules){
  const js=loadedSource(m+'.js');assert.match(js,/createCampaignCombatEffects\(/,m);assert.match(js,/playEnemyEvent\(/,m);
 }
 assert.match(loadedSource('scene.js'),/createLaserFX\(/);
 assert.match(loadedSource('game.js'),/selectedMode==='training'\?new ShootingRangeGame[\s\S]*?new ArenaGame/);
 for(const m of ['at-home','companion-lab'])assert.match(loadedSource(m+'.js'),/playEnemyEvent\(/);
 assert.match(loadedSource('niveau20.js'),/!mission\.inSilence\)playEnemyEvent/);
});
