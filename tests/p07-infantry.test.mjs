import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,traceEnemyHit,WEAPONS} from '../dist/game-logic.js';
import {enemyDurability,rangedMuzzle,enemyVolley} from '../dist/enemy-combat.js';
import {createEnemyFactory} from '../dist/enemies.js';
import {Vector3} from '../dist/vendor/three.webgpu.min.js';
import {createM13Mission} from '../dist/m13-mission.js';
import {INTERACTIONS,ENCOUNTERS} from '../dist/m13-layout.js';
import {configureUnit} from '../dist/ligne9-mission.js';
import {fortressWaveUnit} from '../dist/arena-defense.js';

function encounter(){
 const g=new ArenaGame([],()=>.5);
 g.beginWave();g.spawned=1;g.spawnEnemy();g.toSpawn=0;g.nextWave=Infinity;
 const e=g.enemies[0];
 Object.assign(g.player,{x:0,z:0,elevation:0});
 Object.assign(e,{x:0,z:18,elevation:0,homeX:0,homeZ:18,yaw:0,awareness:'engaged',lastSeenAt:0});
 return {g,e};
}
test('P-07 keeps light infantry health and rifle damage at late waves',()=>{
 for(const wave of [1,5,13,20,45]){
  assert.equal(enemyDurability(wave,'stalker'),60);
  assert.deepEqual(enemyVolley(wave,'stalker'),{count:2,gap:.14,damage:3});
 }
 assert.equal(enemyDurability(1,'synth'),250);
 assert.equal(enemyDurability(1,'se04'),1200);
 assert.equal(fortressWaveUnit(1,0).form,'stalker');
});
test('M13 uses the rifle at access and in all authored P-07 encounters',()=>{
 const game=new ArenaGame([],()=>.5),mission=createM13Mission({game,storage:null});
 mission.start();
 const a=INTERACTIONS[0].zoneAnchor??INTERACTIONS[0];
 Object.assign(game.player,{x:a.x,z:a.z,elevation:a.y});mission.update();
 const e=game.enemies.find(u=>u.form==='stalker');
 assert.ok(e.ranged&&e.hp===60&&e.maxHp===60&&!e.shield);
 assert.ok(game.enemies.some(u=>u.form==='synth'));
 for(const u of Object.values(ENCOUNTERS).flat().filter(u=>u.form==='stalker')){
  const a=configureUnit({ranged:false},u,13);
  assert.ok(a.ranged&&a.hp===60&&a.attackTimer<.5);
 }
});
test('P-07 closes from a flank and fires two weak rounds',()=>{
 const {g,e}=encounter();assert.equal(e.form,'stalker');assert.ok(e.ranged);
 const shots=[];
 for(let i=0;i<80;i++){
  g.step(1/60);
  if(e.lastShotAt===g.time){shots.push(g.time);assert.equal(g.bullets.at(-1).damage,3);}
 }
 assert.equal(shots.length,2);
 // Il ajuste son tir une fraction de seconde avant de déborder.
 for(let i=0;i<40;i++)g.step(1/60);assert.ok(shots[0]<.8&&Math.abs(shots[1]-shots[0]-.14)<.02);
 assert.ok(Math.abs(e.x)>1&&e.z<16);
});
test('No shots through walls or during an EMP',()=>{
 for(const blocked of [true,false]){
  const {g,e}=encounter();
  if(blocked)g.replaceObstacles([{x:0,z:9,hx:15,hz:1,y:0,height:5}]);
  else e.iemUntil=5;
  for(let i=0;i<105;i++)g.step(1/60);
  assert.equal(e.lastShotAt,undefined);
 }
});
test('An unmodified VX-9 requires three chest hits or one head hit',()=>{
 const {e}=encounter();
 for(const [zone,y,count] of [['head',1.83,1],['torso',1.38,3]]){
  const hit=traceEnemyHit({x:0,y,z:0},{x:0,y,z:20},e);
  assert.equal(hit.zone,zone);
  assert.equal(Math.ceil(e.hp/(WEAPONS[0].damage*hit.multiplier)),count);
 }
});
for(const detail of ['low','high'])test('Animated P-07 grips, shared buffers and muzzle / '+detail,()=>{
 const factory=createEnemyFactory({monster:{envMap:null}},{detail}),root=factory.create(false,false,'stalker');
 const second=factory.create(false,true,'stalker'),meshes=root.children.filter(m=>m.isMesh);
 assert.ok(meshes.length<=6);
 assert.ok(meshes.every(m=>second.children.some(k=>k.geometry===m.geometry)));
 const rifle=root.userData.fieldRifle,emitter=root.getObjectByName('weapon-ready-emitter');
 assert.ok(rifle&&emitter);
 let time=0;
 for(const [aimPitch,coverCrouch] of [[0,0],[.4,0],[-.55,0],[.05,1],[0,.4]]){
  const e={form:'stalker',ranged:true,awareness:'engaged',aimPitch,coverCrouch,x:2,z:5,yaw:.71,elevation:1.75,combatPose:coverCrouch?'cover':'flank'};
  root.position.set(e.x,e.elevation,e.z);root.rotation.y=e.yaw;
  for(let j=0;j<20;j++){time+=1/60;root.userData.animate(time,0,false,e,time);}
  root.updateMatrixWorld(true);
  assert.ok(emitter.getWorldPosition(new Vector3()).distanceTo(rangedMuzzle(e))<1e-5);
  const t=rifle.targets();
  for(const a of rifle.arms){
   const grip=rifle.bone.parent.localToWorld(a.side===1?t.right:t.left);
   assert.ok(a.wrist.getWorldPosition(new Vector3()).distanceTo(grip)<.002);
  }
 }
});
