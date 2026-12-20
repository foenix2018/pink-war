import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame,traceEnemyHit,levelCount} from '../dist/game-logic.js';
import {fortressWaveUnit} from '../dist/arena-defense.js';
import {FORTRESS_WALLS} from '../dist/arena-fortress.js';
import {rangedMuzzle,aimReco1} from '../dist/enemy-combat.js';
import {SP09} from '../dist/sp09-profile.js';

test('SP-09 appears once from wave four; OT-01 remains in the roster from wave two',()=>{
 for(let wave=1;wave<=20;wave++){
  const roster=Array.from({length:levelCount(wave)},(_,i)=>fortressWaveUnit(wave,i).form);
  assert.equal(roster.filter(f=>f==='sp09').length,wave<4?0:1);
  assert.equal(roster.includes('spectre'),wave>=2); // First wave uses only the first five slots of the P-07 opening roster.
 }
 const game=new ArenaGame([...FORTRESS_WALLS],()=>.5);
 game.wave=4;game.spawned=6;game.toSpawn=1;game.spawnEnemy();
 const actor=game.enemies.at(-1);
 assert.equal(actor.form,'sp09');assert.equal(actor.hp,380);assert.equal(actor.ranged,true);
});
function fixture(distance=44){
 const g=new ArenaGame([],()=>.5);g.wave=4;g.nextWave=-1;g.toSpawn=0;
 g.player.x=0;g.player.z=0;
 const e={id:17,form:'sp09',x:0,z:-distance,yaw:Math.PI,hp:380,radius:.49,elevation:0,
  awareness:'engaged',attackTimer:0,phase:0,stunnedUntil:0,speed:1.95,ranged:true};
 g.enemies=[e];return {g,e};
}
const step=(g,n)=>{for(let i=0;i<n;i++)g.step(1/60,{});};
test('SP-09 signals a single precision shot, then waits before firing again',()=>{
 const {g,e}=fixture();step(g,35);
 assert.ok(e.chargeProgress>0&&e.chargeProgress<1);assert.equal(g.bullets.length,0);
 step(g,25);assert.equal(g.bullets.length,1);
 const b=g.bullets[0];assert.equal(b.discharge,'rail');assert.equal(b.damage,32);
 assert.equal(b.form,'sp09');assert.ok(e.attackTimer>3);
 const muzzle=rangedMuzzle(e),shot=g.events.find(a=>a.type==='enemy-shot');
 assert.ok(Math.hypot(muzzle.x-shot.x,muzzle.y-shot.y,muzzle.z-shot.z)<.001);
 step(g,105);assert.equal(g.events.filter(a=>a.type==='enemy-shot').length,1);
});
test('breaking sight cancels the lock, EMP prevents firing and out-of-range shots never start',()=>{
 const {g,e}=fixture();step(g,30);assert.ok(e.shotIntent);
 g.obstacles.push({x:0,z:-17,y:0,height:5,hx:10,hz:1});step(g,60);assert.equal(e.shotIntent,null);
 g.obstacles.length=0;step(g,15);assert.equal(g.bullets.length,0);
 e.iemUntil=g.time+2;step(g,90);assert.equal(g.events.some(a=>a.type==='enemy-shot'),false);
 const far=fixture(66);step(far.g,100);assert.equal(far.e.shotIntent,null);
});
test('visor, plate and negative space are distinct, including rotated aim',()=>{
 const e={x:0,z:0,elevation:0,form:'sp09',yaw:0};
 const fire=(x,y)=>traceEnemyHit({x,y,z:-5},{x,y,z:1},e);
 assert.equal(fire(0,SP09.opticY).multiplier,2.5);
 assert.equal(fire(0,1.52).multiplier,1);assert.equal(fire(.65,1.5),null);
 e.yaw=1.1;e.coverCrouch=.4;
 const target={x:-19,y:4,z:-10};aimReco1(e,target);const m=rangedMuzzle(e);
 assert.ok(Math.abs(Math.atan2(m.x-target.x,m.z-target.z)-e.aimYaw-e.yaw)<1e-4);
 assert.ok(Math.abs(e.aimPitch-Math.atan2(target.y-m.y,Math.hypot(target.x-m.x,target.z-m.z)))<1e-4);
});
test('both GLBs embed the same skeleton, body, optics, rifle and idle action',()=>{
 for(const suffix of ['','_Lite']){
  const b=readFileSync(new URL('../dist/assets/enemies/SP09_Spectre'+suffix+'.glb',import.meta.url));
  const gltf=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
  assert.equal(gltf.skins[0].joints.length,52);
  assert.deepEqual(gltf.meshes.map(m=>m.name).sort(),['SP09_Body','SP09_Optic','SP09_Rifle']);
  assert.ok(gltf.images.every(i=>i.bufferView!==undefined));
  assert.equal(gltf.animations[0].name,'SP09_Veille');
 }
});
