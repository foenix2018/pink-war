import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {RoomGame} from '../dist/room-game.js';
import {enemyDurability} from '../dist/enemy-combat.js';
import {configureUnit} from '../dist/ligne9-mission.js';

test('REC-01 keeps early progression but never exceeds 1500 HP after scaling',()=>{
  assert.equal(enemyDurability(1,'seer'),750);
  assert.equal(enemyDurability(10,'seer'),1121);
  assert.equal(enemyDurability(20,'seer',true),1500);
  for(const elite of [false,true]) for(const scale of [.72,1,3]) {
    assert.equal(enemyDurability(250,'seer',elite,scale),1500);
  }
  assert.equal(enemyDurability(20,'brute',true,3),3234);
  assert.equal(enemyDurability(250,'se04',true),1200);
});

test('scripted campaign spawns cap REC-01 maxHP even with a boss bonus',()=>{
  const seer=configureUnit({}, {form:'seer',x:0,z:0,elite:true,boss:3}, 20);
  assert.equal(seer.hp,1500);
  assert.equal(seer.maxHp,1500);
  const boss=configureUnit({}, {form:'brute',x:0,z:0,elite:true,boss:3}, 20);
  assert.ok(boss.hp>1500);
  assert.equal(boss.maxHp,boss.hp);
});

test('actual Arena and room spawns obey the cap on high waves',()=>{
  const arena=new ArenaGame([],()=>.5);
  arena.spawned=0;
  arena.wave=50;
  for(let i=0;i<18;i++)arena.spawnEnemy();
  const recon=arena.enemies.filter(e=>e.form==='seer');
  assert.ok(recon.length>0);
  assert.ok(recon.every(e=>e.hp===1500&&e.maxHp===1500));
  const room=new RoomGame({findPoint:()=>({x:0,y:0,z:-5})},()=>.5);
  room.wave=50;
  room.spawned=0;
  room.activePortals=[{id:1,openedAt:0}];
  for(let i=0;i<18;i++)assert.equal(room.spawnEnemy(),true);
  const roomRecon=room.enemies.filter(e=>e.form==='seer');
  assert.ok(roomRecon.length>0);
  assert.ok(roomRecon.every(e=>e.hp===1500));
});
