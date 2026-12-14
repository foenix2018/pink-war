import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {eclipseImpact,eclipseProjectile,ECLIPSE} from '../dist/eclipse-knife.js';
import {createEnergyBlade,BLADE_LENGTH} from '../dist/energy-blade.js';

const origin={x:0,y:1.28,z:0},direction={x:0,y:0,z:-1};
function fresh(wall=[]){
 const g=new ArenaGame(wall,()=>.35);
 g.player.x=0;g.player.z=0;g.player.yaw=0;g.player.elevation=0;g.nextWave=9999;
 return g;
}
function target(z=-5){return {id:123,x:0,z,elevation:0,homeHeight:0,grounded:true,form:'stalker',hp:120,aimHeight:1.28,radius:.52,speed:0,yaw:0,attackTimer:9999,stunnedUntil:0,limpUntil:0,phase:0,burstRemaining:0}}
test('the legacy equipment slot still loads and a carried knife is required',()=>{
 const g=fresh();
 assert.equal(WEAPONS[5].id,'aurora');assert.equal(WEAPONS[5].name,'ÉCLIPSE-01');assert.equal(g.throwEclipse(origin,direction),false);
 g.ownedWeapons.add(5);g.selectWeapon(5);g.cooldown=0;
 assert.equal(g.shoot(origin,direction),true);assert.equal(g.bullets[0].phaseKnife,true);assert.equal(g.bullets[0].damage,0);
 assert.equal(g.throwEclipse(origin,direction),false);
 g.time+=ECLIPSE.recharge;
 assert.equal(g.throwEclipse(),true);
});
test('a direct hit temporarily stops a single robot without damage, takedown or loot',()=>{
 const g=fresh();const t=target();g.enemies.push(t);g.ownedWeapons.add(5);
 assert.equal(g.throwEclipse(origin,direction),true);
 for(let i=0;i<20;i++)g.step(1/60);
 assert.equal(t.hp,120);assert.equal(g.kills,0);assert.equal(g.pickups.length,0);
 assert.ok(t.stunnedUntil>g.time+2.7);assert.equal(g.events.filter(e=>e.type==='iem-stun').length,1);
 for(let i=0;i<195;i++)g.step(1/60);
 assert.ok(t.stunnedUntil<g.time);
});
test('a cover wall stops the throw and a shield or boss cannot be stunned',()=>{
 const g=fresh([{x:0,z:-2.3,y:0,hx:2,hz:.13,height:2.5}]);
 const t=target();g.enemies.push(t);g.ownedWeapons.add(5);
 assert.equal(g.throwEclipse(origin,direction),true);
 for(let i=0;i<28;i++)g.step(1/60);
 assert.equal(t.stunnedUntil,0);assert.equal(t.hp,120);
 assert.equal(eclipseImpact(g,t,'shield',origin),false);
 assert.equal(eclipseImpact(g,{...t,boss:true},'torso',origin),false);
});
test('the first-person model is a short asymmetric blade, not the long saber',()=>{
 assert.ok(BLADE_LENGTH<.35);
 const blade=createEnergyBlade();blade.deployInstant(1);
 assert.ok(Math.abs(blade.segment().tip.y-blade.segment().base.y-BLADE_LENGTH)<.001);blade.dispose();
 assert.equal(eclipseProjectile(9,origin,{x:0,y:0,z:0}),null);
});
test('medkits still heal immediately when needed, but full health stores up to two for R1',()=>{
 const g=fresh();const p=g.player;let id=41;
 const place=()=>g.pickups.push({id:id++,kind:'heal',x:p.x,y:p.elevation,z:p.z,until:20});
 for(let i=0;i<3;i++){place();g.collectPickups();}
 assert.equal(g.medkitReserve,2);assert.equal(g.pickups.length,1);assert.equal(g.useMedkit(),false);
 p.hp=55;assert.equal(g.useMedkit(),true);assert.equal(p.hp,90);assert.equal(g.medkitReserve,1);
 g.collectPickups();assert.equal(p.hp,100);assert.equal(g.medkitReserve,1);assert.equal(g.pickups.length,0);
});
