import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {OT01} from '../dist/ot01-behavior.js';
import {createEnemyFactory} from '../dist/enemies.js';
import {relayVisualContact} from '../dist/enemy-squads.js';
import {specialistVisualRelay} from '../dist/enemy-specialists.js';

function setup(z){
 const g=new ArenaGame([],()=>.5);
 g.beginWave();g.wave=4;g.spawned=7;g.spawnEnemy();g.toSpawn=0;g.nextWave=Infinity;
 const e=g.enemies[0];
 assert.equal(e.form,'spectre');
 Object.assign(e,{x:0,z:0,elevation:0,yaw:0,patrolAngle:Math.PI,homeX:0,homeZ:0,patrolTimer:30,attackTimer:0});
 Object.assign(g.player,{x:0,z,elevation:0});
 return {g,e,step(n=1){for(let i=0;i<n;i++)g.step(1/60)}};
}

test('Patrol ignores noise, rear contact even at one metre and two radio relays',()=>{
 const {g,e,step}=setup(1);
 assert.deepEqual(g.emitNoise('sprint',50),[]);
 const ctx={time:1,seen:true,threat:{x:0,z:1,y:1.25},allies:[e],obstacles:[]};
 relayVisualContact({form:'synth',x:2,z:0},ctx);
 specialistVisualRelay({form:'seer',x:2,z:0},ctx);
 assert.equal(e.awareness,'patrol');
 step(60);
 assert.equal(e.awareness,'patrol');assert.ok(Math.abs(e.motionZ+OT01.walk)<.01);
 assert.equal(g.player.hp,100);assert.equal(e.meleeIntent,null);
});

test('Chasing requires line of sight and a forward cone',()=>{
 const {g,e,step}=setup(-9);
 g.replaceObstacles([{x:0,z:-7,hx:10,hz:.3,y:0,height:4}]);
 step(24);assert.equal(e.awareness,'patrol');
 g.replaceObstacles([]);g.player.x=9;g.player.z=e.z-2;
 step(5);assert.equal(e.awareness,'patrol');
 g.player.x=0;g.player.z=-9;
 step(22);assert.equal(e.awareness,'engaged');assert.ok(-e.motionZ>4.5);
 g.player.z=e.z+1;
 step();assert.equal(e.awareness,'patrol');assert.equal(e.otGuard,false);
 step(30);assert.ok(Math.abs(e.motionZ+OT01.walk)<.01);
});

test('Campaign reaction time still requires sight, with no search after occlusion',()=>{
 const {g,e,step}=setup(-11);
 g.mode='campaign';g.missionLevel=1;
 step(4);assert.equal(e.awareness,'patrol');
 step(50);assert.equal(e.awareness,'engaged');
 g.replaceObstacles([{x:0,z:-7,hx:10,hz:.25,y:0,height:5}]);
 step(2);assert.equal(e.awareness,'patrol');assert.equal(e.alertedUntil,0);
});

for(const mode of ['wall','IEM','dodge','rear','stun'])test('Wind-up cancelled or avoided / '+mode,()=>{
 const {g,e,step}=setup(-1.16);
 step(11);assert.ok(e.meleeIntent&&e.chargeProgress>.35);
 if(mode==='wall')g.replaceObstacles([{x:0,z:-.58,hx:2,hz:.04,y:0,height:4}]);
 if(mode==='IEM')e.iemUntil=g.time+1;
 if(mode==='stun')e.stunnedUntil=g.time+1;
 if(mode==='rear')g.player.z=1;
 if(mode==='dodge')Object.assign(g.player,{x:.92,z:-.76});
 step(13);
 assert.equal(g.player.hp,100);assert.equal(e.meleeIntent,null);
 if(mode==='wall'||mode==='rear')assert.equal(e.awareness,'patrol');
});

test('The two hands close and alternate at damage time, with blades stowed',()=>{
 const {g,e,step}=setup(-1.16),actor=createEnemyFactory({monster:{envMap:null}}).create(false,false,e.form);
 const hits=[];
 for(let i=0;i<115;i++){
  const hp=g.player.hp;
  step();actor.userData.animate(g.time,0,false,e,g.time);
  if(g.player.hp!==hp){
   hits.push(e.punchSide);
   assert.equal(hp-g.player.hp,12);assert.equal(e.lastMeleeAt,g.time);
   assert.ok(Math.abs(actor.getObjectByName('ot01-knuckles-'+e.punchSide).rotation.z)>1.2);
   assert.ok(actor.getObjectByName('spectre-blade-'+e.punchSide).scale.y<.03);
  }
 }
 assert.deepEqual(hits,[1,-1]);assert.equal(e.ranged,false);assert.equal(e.lastShotAt,undefined);
 g.player.z=e.z+3;step(1);
 for(let i=0;i<16;i++){step();actor.userData.animate(g.time,0,true,e,g.time);}
 assert.ok(Math.abs(actor.getObjectByName('ot01-knuckles-1').rotation.z)<.01);
});
