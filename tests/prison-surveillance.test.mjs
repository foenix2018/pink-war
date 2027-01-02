import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame,traceEnemyHit} from '../dist/game-logic.js';
import {PRISON_PROBES,spawnPrisonProbe,alertPrisonProbe,beginPrisonEvacuation,prisonEvacuationUnits,retireContainedEnemies} from '../dist/prison-surveillance.js';
import {newPrisonState,normalizePrisonState,prisonColliders,createPrisonTraversal,GUARDS} from '../dist/prison-state.js';
import {configureUnit} from '../dist/ligne9-mission.js';
const manifest=JSON.parse(readFileSync(new URL('../dist/assets/prison-b/collisions.json',import.meta.url)));
function actual(stage){const state=normalizePrisonState({...newPrisonState(),stage,approach:2,coast:7});const traversal=createPrisonTraversal(manifest);const game=new ArenaGame(prisonColliders(manifest,state.opened),()=>.5,traversal,'lylu');game.mode='campaign';game.campaignArrivalPolicy=false;game.nextWave=Infinity;game.spawnTimer=Infinity;game.toSpawn=0;game.wave=13;return game;}
function advance(g,n){const events=[];for(let i=0;i<n;i++){g.step(.05,{});events.push(...g.drainEvents());}return events;}
test('patrol is a real actor, with native target and durability, and changes to game response when alerted',()=>{
 const g=actual(0),e=spawnPrisonProbe(g,PRISON_PROBES[0]);assert.ok(g.enemies.includes(e));assert.equal(e.form,'probe');assert.equal(e.rotorHp.length,4);assert.ok(e.maxHp>0);
 Object.assign(g.player,{x:e.x,z:e.z+4,elevation:8,grounded:true});
 const events=advance(g,10);assert.ok(e.stepCustom);assert.equal(events.filter(x=>x.type==='enemy-shot').length,0);
 assert.equal(alertPrisonProbe(g,e),true);assert.equal(e.stepCustom,undefined);assert.equal(alertPrisonProbe(g,e),false);
 const response=advance(g,80);assert.ok(g.player.hp<100,'native game damage reaches the player after detection');assert.ok(response.some(x=>x.type==='enemy-shot'&&x.id===e.id),`native probe reacts to alert ${JSON.stringify({x:e.x,z:e.z,awareness:e.awareness,elevation:e.elevation,player:g.player})}`);
 const prev=g.enemies.length;g.damageEnemy(e,e.hp*2+1000,{x:e.x,y:e.elevation+.55,z:e.z},'torso',1);advance(g,2);assert.ok(g.enemies.length<prev);assert.ok(!g.enemies.includes(e));
});
test('evacuation retains guards while the seal is open, retires only contained side after actual closure',()=>{
 const g=actual(8);for(const u of prisonEvacuationUnits(GUARDS[8])){g.spawned=0;g.toSpawn=1;g.spawnEnemy();const e=g.enemies.at(-1);configureUnit(e,u,13);e.worldBounds=g.traversal.bounds;e.worldCanWalk=g.traversal.canWalk;}
 Object.assign(g.player,{x:0,z:-59,elevation:0,grounded:true,hp:1000});beginPrisonEvacuation(g);assert.equal(g.contactMemory,18);assert.ok(g.enemies.every(e=>e.alertedUntil>g.time+10));
 advance(g,160);assert.ok(g.enemies.some(e=>e.form==='scuttler'&&e.z<-49),'native scuttler follows through the open authored gate and enters the next zone');
 const behind={...g.enemies[0],z:-44},ahead={...g.enemies[1],z:-52};g.enemies=[behind,ahead];g.player.z=-64;
 retireContainedEnemies(g,9,false);assert.equal(g.enemies.length,2);retireContainedEnemies(g,9,true);assert.deepEqual(g.enemies,[ahead]);
});

test('native loud game event activates the S-19 patrol without reacting to a slow-step label alone',()=>{
 const g=actual(0),e=spawnPrisonProbe(g,PRISON_PROBES[0]);
 e.lastHeardAt=g.time;e.heardKind='walk';advance(g,2);assert.ok(e.stepCustom);
 e.lastHeardAt=g.time;e.heardKind='sprint';advance(g,2);assert.equal(e.stepCustom,undefined);
});
