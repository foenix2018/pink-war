import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createEnemyFactory} from '../dist/enemies.js';
import {enemyDurability,enemyVolley,rangedMuzzle,robotTargetSpheres} from '../dist/enemy-combat.js';
import {ArenaGame} from '../dist/game-logic.js';
const mats={monster:{envMap:null}};
const f=createEnemyFactory(mats);
const lo=createEnemyFactory(mats,{detail:'low'});
const parts=a=>a.children.filter(c=>c.isSkinnedMesh);
const tris=a=>parts(a).reduce((n,c)=>n+c.geometry.attributes.position.count/3,0);
const names=a=>a.userData.skeleton.bones.map(b=>b.name);
test('SY-05 shares rigid skin batches, including low-detail and elite variants',()=>{
 const a=f.create(false,true,'synth'),b=f.create(false,true,'synth'),c=lo.create(false,true,'synth'),elite=f.create(true,true,'synth');
 assert.equal(a.userData.designRevision,'sy05-tactical-1');assert.equal(a.name,'SY-05 / Synthétique');
 assert.ok(names(a).includes('aimed-field-rifle'));assert.ok(names(a).includes('sensor-head'));
 assert.ok(parts(a).length<=8);assert.ok(tris(c)<tris(a));assert.ok(tris(a)<25000);
 assert.ok(parts(a).every((p,i)=>p.geometry===parts(b)[i].geometry));
 assert.ok(parts(elite).length===parts(a).length);
 for(const p of parts(a))assert.ok(p.geometry.attributes.position.array.every(Number.isFinite));
});
test('native patrol, rifle, sprint and cover retain the projectile origin',()=>{
 const a=f.create(false,true,'synth');let z=0;const clips=new Set();
 for(let i=0;i<240;i++){
  const t=i/60,speed=i<60?0:i<120?1.35:i<180?3.5:0,cover=i>=210?.85:0;
  z-=speed/60;a.position.z=z;const e={form:'synth',x:0,z,yaw:0,ranged:true,awareness:i<60?'patrol':'engaged',motionZ:-speed,aimPitch:.18,coverCrouch:cover,lastShotAt:i>=180?t:-99};
  a.userData.animate(t,0,speed>0,e,t);a.updateMatrixWorld(true);clips.add(a.userData.nativeMotion);
  if(i>=180){const bone=a.userData.skeleton.bones.find(b=>b.name==='weapon-ready-emitter');const p=bone.getWorldPosition(new T.Vector3()),m=rangedMuzzle(e);assert.ok(p.distanceTo(new T.Vector3(m.x,m.y,m.z))<.003);}
 }
 assert.ok(clips.has('run'));assert.ok(clips.has('walkRifle'));assert.ok(clips.has('rifle'));
 assert.equal(enemyDurability(1,'synth'),250);assert.equal(enemyVolley(1,'synth').damage,11);
 assert.ok(robotTargetSpheres({form:'synth',x:0,z:0}).some(s=>s.zone==='head'&&s.r<.2));
});
test('arena synth patrols until contact and uses the existing real attack logic',()=>{
 const g=new ArenaGame([],()=>.5);g.beginWave();g.wave=3;g.spawned=1;g.spawnEnemy();g.toSpawn=0;g.nextWave=Infinity;const e=g.enemies[0];
 Object.assign(e,{x:0,z:0,elevation:0,yaw:0,patrolAngle:Math.PI,patrolTimer:30,homeX:0,homeZ:0});Object.assign(g.player,{x:0,z:28,elevation:0});
 for(let i=0;i<90;i++)g.step(1/60);
 assert.equal(e.form,'synth');assert.equal(e.awareness,'patrol');
 g.player.z=-10;
 for(let i=0;i<180;i++)g.step(1/60);
 assert.equal(e.awareness,'engaged');assert.ok(e.lastShotAt>0);assert.ok(g.player.hp<100);
});
