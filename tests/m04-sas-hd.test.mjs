import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {buildCollisions,createTraversal,INTERACTIONS,DOORS,START,areaAt} from '../dist/m04bis-layout.js';
import {createM04Mission} from '../dist/m04bis-mission.js';

test('Sas JANUS: ten fit-out groups are present and the front reader sits outside the central walking lane',()=>{
 const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');
 assert.equal(new Set([...art.matchAll(/SAS HD ([0-9]{2})/g)].map(m=>Number(m[1]))).size,10);
 assert.deepEqual(DOORS.filter(d=>d.id==='quai'||d.id==='sas').map(d=>[d.id,d.fixed,d.width]),[['sas',62,4],['quai',74,4]]);
 const pedestal=buildCollisions().find(o=>o.kind==='badge-reader');
 assert.ok(pedestal.x-pedestal.hx>=.88);
 assert.equal(START.z,93);
});
for(const hero of ['ghju','lylu']){
 test('Janus: access and passage with '+hero,()=>{
  const game=new ArenaGame(buildCollisions(),()=>.53,createTraversal(),hero);
  const mission=createM04Mission({game,characterId:hero});mission.start();
  game.nextWave=Infinity;game.toSpawn=0;
  const locate=id=>{const p=INTERACTIONS.find(i=>i.id===id);Object.assign(game.player,{x:p.x,z:p.z,elevation:0,grounded:true});};
  locate('scanner');assert.equal(mission.interact()?.id,undefined);
  assert.ok(mission.collisions.some(c=>c.door==='sas'));
  locate('poste');assert.equal(mission.interact()?.id,'poste');
  Object.assign(game.player,{x:0,z:75.50,elevation:0,grounded:true});
  const tick=()=>{game.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});mission.update(1/60);game.enemies.length=0;};
  for(let i=0;i<240&&mission.nearInteraction()?.id!=='scanner';i++)tick();
  assert.ok(game.player.z<73);
  assert.equal(mission.interact()?.id,'scanner');
  assert.equal(mission.stageId,'cour');
  assert.ok(!mission.collisions.some(c=>c.door==='sas'));
  for(let i=0;i<360&&game.player.z>60.5;i++)tick();
  assert.equal(areaAt(game.player.x,game.player.z),'cour');
  assert.ok(game.player.z<=60.5);
 });
}
