import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,COMBO_WINDOW,PICKUP_LIFE,PICKUP_HEAL,MAX_PICKUPS,comboMultiplier} from '../dist/game-logic.js';
import {ShootingRangeGame} from '../dist/shooting-range.js';
import {hapticPlan as haptic} from '../dist/haptics.js';

const game=()=>{const g=new ArenaGame([],()=>.5);g.nextWave=999;g.toSpawn=0;g.invulnerable=1e6;g.player.x=g.player.z=0;return g;};
let serial=100;
const foe=(g,x=0,z=-6,extra={})=>{const e={id:serial++,form:'stalker',x,z,elevation:0,aimHeight:1.15,hp:10,radius:.5,speed:0,awareness:'patrol',
  attackTimer:99,stunnedUntil:0,limpUntil:0,ranged:false,phase:0,...extra};g.enemies.push(e);return e;};
const kill=(g,e)=>g.damageEnemy(e,1e4,{x:e.x,y:1,z:e.z});
const idle=(g,seconds)=>{for(let t=0;t<seconds;t+=.05)g.step(.05,{});};

test('kills chained within the window raise the multiplier a quarter at a time, up to double',()=>{
  assert.deepEqual([1,2,3,4,5,9].map(comboMultiplier),[1,1.25,1.5,1.75,2,2]);
  const g=game();
  kill(g,foe(g));assert.equal(g.score,100,'a first kill scores as before');
  idle(g,1);kill(g,foe(g));assert.equal(g.score,225);
  idle(g,1);kill(g,foe(g,0,-6,{ranged:true}));assert.equal(g.score,225+225,'a shooter (150) at ×1.5');
  const events=g.drainEvents().filter(e=>e.type==='combo');
  assert.deepEqual(events.map(e=>[e.count,e.multiplier]),[[2,1.25],[3,1.5]]);
  assert.equal(g.snapshot().combo,3);assert.equal(g.bestCombo,3);
  idle(g,COMBO_WINDOW+.2);assert.equal(g.snapshot().combo,0,'the streak lapses');
  kill(g,foe(g));assert.equal(g.score,550,'a new streak starts at ×1');
});

test('neither fifth kills nor elites drop health or energy',()=>{
 const g=game();for(let i=0;i<8;i++){g.player.hp=50;kill(g,foe(g,i,-9,{elite:i%2===0}));}
 assert.equal(g.pickups.length,0);assert.equal(g.kills,8);
 assert.ok(!g.drainEvents().some(e=>e.type==='pickup-drop'));
});
test('retired items are rejected on spawn and discarded from old sessions without rewards',()=>{
 const g=game();g.player.hp=50;g.ammo[g.weaponIndex]=1;g.reloadRemaining=.8;g.charges=0;
 for(const [id,kind] of [[1,'heal'],[2,'cell']]){
  const p={id,kind,x:0,y:0,z:0,until:Infinity};
  assert.equal(g.addPickup(p),false);g.pickups.push(p);
 }
 assert.equal(g.snapshot().pickups.length,0);
 g.collectPickups();
 assert.equal(g.pickups.length,0);assert.equal(g.player.hp,50);assert.equal(g.ammo[g.weaponIndex],1);assert.equal(g.reloadRemaining,.8);assert.equal(g.charges,0);
 assert.ok(!g.drainEvents().some(e=>e.type==='pickup'));
});
test('obsolete reserves do not heal, but another collectible can still be picked up',()=>{
 const g=game();g.player.hp=50;g.medkitReserve=2;
 assert.equal(g.useMedkit(),false);assert.equal(g.medkitReserve,0);assert.equal(g.player.hp,50);
 assert.equal(g.addPickup({id:9,kind:'other-test',x:0,y:0,z:0,until:Infinity}),true);
 g.collectPickups();assert.equal(g.pickups.length,0);assert.ok(g.drainEvents().some(e=>e.type==='pickup'&&e.kind==='other-test'));
});

test('training also does not drop recharges; streak feedback has its own vibration',()=>{
  const range=new ShootingRangeGame([],()=>.5,0);range.enemies=[];range.player.hp=40;
  const e={id:1,form:'stalker',x:0,z:-5,elevation:0,aimHeight:1.15,hp:1,elite:true};range.enemies.push(e);range.damageEnemy(e,10,{x:0,y:1,z:-5});
  assert.equal(range.pickups.length,0);
  assert.ok(haptic('combo',4).main[0]>haptic('combo',2).main[0],'a longer streak buzzes harder');
  assert.ok(haptic('pickup').main&&haptic('pickup').side,'both hands feel a pickup');
});
