import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,GROZA_GRENADE} from '../dist/game-logic.js';
import {CHARGE_RADIUS,CHARGE_DAMAGE,chargeDamageAt,detonateCharge} from '../dist/armor-combat.js';
import {createGrenadeExplosionV4} from '../dist/grenade-explosion-v4.js';

test('a pulse charge hurts in the added outer zone and emits the same radius for rendering',()=>{
 const game=new ArenaGame([],()=>.5);
 Object.assign(game.player,{x:20,z:20});
 const unit=(id,z)=>({id,x:0,z,elevation:0,aimHeight:1,radius:.4,hp:1500,form:'stalker'});
 const near=unit(11,0),outer=unit(12,-6),beyond=unit(13,-8);
 game.enemies=[near,outer,beyond];detonateCharge(game,{x:0,y:.06,z:0});
 assert.equal(near.hp,1500-CHARGE_DAMAGE);
 assert.ok(outer.hp<1500);assert.equal(beyond.hp,1500);
 assert.equal(game.drainEvents().find(e=>e.type==='charge-blast').radius,CHARGE_RADIUS);
 assert.ok(chargeDamageAt(4.5)>120);
});

test('launcher generates exactly one dedicated blast on a wall and never for ordinary ammunition',()=>{
 const run=grenade=>{
  const game=new ArenaGame([{x:0,y:0,z:-2,hx:10,hz:.1,height:4}],()=>.5);
  game.configureWeaponAccess({mode:'arena',level:3});
  game.selectWeapon(10);game.cooldown=0;game.ammo[10]=30;Object.assign(game.player,{x:0,z:0,elevation:0});game.nextWave=999;
  const fire=grenade?game.throwCharge:game.shoot;
  assert.ok(fire.call(game,{x:0,y:1.55,z:0},{x:0,y:0,z:-1}));
  for(let i=0;i<6;i++)game.step(.021,{});
  return game.drainEvents();
 };
 const blasts=run(true).filter(e=>e.type==='charge-blast');
 assert.equal(blasts.length,1);assert.equal(blasts[0].radius,GROZA_GRENADE.radius);
 assert.ok(blasts[0].z<-1.8);
 assert.ok(!run(false).some(e=>e.type==='charge-blast'));
});

test('registered smoke footprint grows with damage radius at constant mobile draw budget',()=>{
 const scene=new T.Scene(),fx=createGrenadeExplosionV4(T,scene,{quality:'low'}),m=new T.Matrix4(),v=new T.Vector3();
 const footprint=blast=>{
  let reach=0;
  for(let i=0;i<blast.smoke.count;i+=4){blast.smoke.getMatrixAt(i,m);v.setFromMatrixPosition(m);
   if(v.y>0)reach=Math.max(reach,Math.hypot(v.x,v.z));}
  return reach;
 };
 const previous=fx.spawn({x:0,y:.06,z:0,radius:5.5}),current=fx.spawn({x:0,y:.06,z:0,radius:CHARGE_RADIUS});
 fx.update(.42);
 assert.equal(fx.stats().draws,6);assert.equal(current.smoke.count,previous.smoke.count);
 assert.ok(footprint(current)>footprint(previous)*1.3);
 assert.ok(footprint(current)<=CHARGE_RADIUS);
 assert.ok(footprint(current)>CHARGE_RADIUS*.6);
 fx.dispose();assert.equal(scene.children.length,0);
});
