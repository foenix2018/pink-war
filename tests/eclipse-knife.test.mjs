import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,WEAPONS} from '../dist/game-logic.js';
import {eclipseImpact,eclipseProjectile,ECLIPSE} from '../dist/eclipse-knife.js';
import {createEnergyBlade,BLADE_LENGTH} from '../dist/energy-blade.js';
import {configureNanoForge,rebuildEclipseAtLab,readNanoProfile,NANO_STORAGE_PREFIX} from '../dist/nano-forge.js';
import {createEclipseSparks} from '../dist/eclipse-sparks.js';
import * as T from '../dist/vendor/three.webgpu.min.js';

const origin={x:0,y:1.28,z:0},direction={x:0,y:0,z:-1};
function fresh(wall=[]){
 const g=new ArenaGame(wall,()=>.35);
 g.player.x=0;g.player.z=0;g.player.yaw=0;g.player.elevation=0;g.nextWave=9999;
 return g;
}
function target(z=-5){return {id:123,x:0,z,elevation:0,homeHeight:0,grounded:true,form:'stalker',hp:120,aimHeight:1.28,radius:.52,speed:0,yaw:0,attackTimer:9999,stunnedUntil:0,limpUntil:0,phase:0,burstRemaining:0}}
test('the issue knife is permanent, preserving its original equipment slot',()=>{
 const g=fresh();
 assert.equal(WEAPONS[5].id,'aurora');assert.equal(WEAPONS[5].name,'ÉCLIPSE-01');assert.equal(g.canEquipWeapon(5),true);assert.equal(g.ownedWeapons.has(5),true);
 g.selectWeapon(5);g.cooldown=0;
 assert.equal(g.shoot(origin,direction),true);assert.equal(g.bullets[0].phaseKnife,true);assert.equal(g.bullets[0].damage,0);
 assert.equal(g.throwEclipse(origin,direction),false);
 g.time+=ECLIPSE.recharge;
 assert.equal(g.throwEclipse(),false);
 for(let i=0;i<60;i++)g.step(1/60);
 assert.ok(g.eclipseDrop);assert.equal(g.hasEclipseCore(),false);
 assert.notEqual(g.weaponIndex,5);assert.equal(g.selectWeapon(5),true);assert.equal(g.weapon.phaseCore,false);
 Object.assign(g.player,{x:g.eclipseDrop.x,z:g.eclipseDrop.z,elevation:g.eclipseDrop.y-.09});
 g.time+=.23;assert.equal(g.recoverEclipse(),true);
 assert.equal(g.eclipseDrop,null);assert.equal(g.throwEclipse(),true);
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

test('a missed throw is recoverable on the ground, never from through a wall',()=>{
 const g=fresh([{x:0,z:-2.3,y:0,hx:2,hz:.13,height:2.5}]);
 assert.equal(g.throwEclipse(origin,direction),true);
 for(let i=0;i<42;i++)g.step(1/60);
 const drop=g.eclipseDrop;assert.ok(drop.z>-2.25);assert.equal(g.hasEclipseCore(),false);
 const p={x:0,z:-2.74,elevation:0};assert.ok(Math.abs(drop.z-p.z)<.95);
 assert.equal(g.recoverEclipse(p),false);
 assert.equal(g.recoverEclipse({x:drop.x,z:drop.z,elevation:0}),true);
 assert.equal(g.hasEclipseCore(),true);
});
test('a lost phase core persists by hero; NOX rebuild spends exactly 100 only once',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 data.set(NANO_STORAGE_PREFIX+'ghju',JSON.stringify({version:1,balance:126}));
 const g=fresh();g.mode='campaign';g.missionLevel=6;configureNanoForge(g,{storage,allowCreator:false});
 assert.ok(g.throwEclipse(origin,direction));assert.equal(readNanoProfile('ghju',storage).eclipseCore,false);
 const lab=fresh();lab.mode='campaign';lab.missionLevel=6;configureNanoForge(lab,{storage,allowCreator:false});
 assert.equal(lab.hasEclipseCore(),false);assert.equal(rebuildEclipseAtLab(lab),false);
 lab.inHideout=true;assert.equal(rebuildEclipseAtLab(lab),true);assert.equal(lab.nano.profile.balance,26);
 assert.equal(readNanoProfile('ghju',storage).balance,26);assert.equal(readNanoProfile('ghju',storage).eclipseCore,undefined);
 assert.equal(rebuildEclipseAtLab(lab),false);assert.equal(lab.nano.profile.balance,26);
 assert.equal(readNanoProfile('lylu',storage).eclipseCore,undefined);
});
test('laboratory rebuild does not consume resources with insufficient nanos or a failed save',()=>{
 const g=fresh();g.mode='campaign';g.inHideout=true;g.missionLevel=6;
 const storage={getItem:()=>JSON.stringify({version:1,balance:99,eclipseCore:false}),setItem(){throw Error('offline');}};
 configureNanoForge(g,{storage,allowCreator:false});
 assert.equal(rebuildEclipseAtLab(g),false);assert.equal(g.nano.profile.balance,99);
 g.nano.profile.balance=150;assert.equal(rebuildEclipseAtLab(g),false);
 assert.equal(g.nano.profile.balance,150);assert.equal(g.hasEclipseCore(),false);
});
test('deployed arcs refresh the same reusable geometry and retract when the blade is absent',()=>{
 const a=createEclipseSparks(T);
 a.update(.1,1);const position=a.root.children.find(o=>o.isLineSegments).geometry.attributes.position;
 const original=position.array.slice();a.update(.25,1);
 assert.ok(a.root.visible);assert.notDeepEqual(position.array,original);
 assert.equal(position,a.root.children.find(o=>o.isLineSegments).geometry.attributes.position);
 a.update(.28,0);assert.equal(a.root.visible,false);a.dispose();
});

test('successful ÉCLIPSE fire restores the used rifle and uses the ordinary equip event',()=>{
 for(const character of ['ghju','lylu']){
  const g=fresh();g.reset(character);g.setCarriedWeapons([8]);assert.equal(g.selectWeapon(8),true);
  assert.equal(g.selectWeapon(5),true);g.cooldown=0;g.drainEvents();
  const rifleAmmo=g.ammo[8];
  // FPS and the TPS muzzle adapters each feed the same canonical shoot call.
  const muzzle=character==='ghju'?origin:{x:.16,y:1.41,z:.23};
  assert.equal(g.shoot(muzzle,direction),true);
  assert.equal(g.weaponIndex,8);assert.equal(g.ammo[8],rifleAmmo);assert.equal(g.bullets.length,1);
  assert.ok(g.bullets[0].phaseKnife);assert.equal(g.ownedWeapons.has(5),true);
  assert.deepEqual(g.drainEvents().filter(e=>e.type==='shot'||e.type==='weapon').map(e=>[e.type,e.weapon??e.index]),[['shot','eclipse'],['weapon',8]]);
 }
});
test('a replaced or missing rifle falls back to the carried sidearm',()=>{
 const g=fresh();g.setCarriedWeapons([8]);assert.equal(g.selectWeapon(8),true);
 assert.equal(g.selectWeapon(5),true);g.setCarriedWeapons([]);g.cooldown=0;
 assert.equal(g.shoot(origin,direction),true);assert.equal(g.weaponIndex,7);
 const restored=fresh();restored.setCarriedWeapons([8]);restored.weaponIndex=5;
 assert.equal(restored.shoot(origin,direction),true);assert.equal(restored.weaponIndex,7);
});
test('rejected attempts and close blade swings do not switch weapons',()=>{
 const g=fresh();assert.equal(g.selectWeapon(5),true);g.drainEvents();
 assert.equal(g.shoot(origin,direction),false);assert.equal(g.weaponIndex,5);
 g.cooldown=0;assert.equal(g.throwEclipse(origin,{x:0,y:0,z:0}),false);assert.equal(g.weaponIndex,5);
 g.enemies=[target(-.65)];assert.equal(g.shoot(origin,direction),true);assert.equal(g.weaponIndex,5);
 assert.equal(g.bullets.length,0);assert.ok(g.hasEclipseCore());
 assert.deepEqual(g.drainEvents().filter(e=>e.type==='blade-swing'||e.type==='weapon').map(e=>e.type),['blade-swing']);
 const unavailable=fresh();unavailable.selectWeapon(5);unavailable.cooldown=0;unavailable.eclipseSessionCore=false;
 assert.equal(unavailable.shoot(origin,direction),false);assert.equal(unavailable.weaponIndex,5);
});
test('continuing to hold the throwing trigger cannot discharge the replacement gun',()=>{
 const g=fresh();g.selectWeapon(8);g.selectWeapon(5);g.cooldown=0;g.drainEvents();
 g.trigger(true,1/60,origin,direction);assert.equal(g.weaponIndex,8);g.cooldown=0;
 const remaining=g.ammo[8];for(let i=0;i<30;i++)g.trigger(true,1/60,origin,direction);
 assert.equal(g.ammo[8],remaining);assert.equal(g.events.filter(e=>e.type==='shot').length,1);
 g.triggerHeld=false; // Desktop and some mission wrappers do not call trigger(false).
 g.trigger(true,1/60,origin,direction);assert.equal(g.ammo[8],remaining-1);
});
test('switching back to the dual pistols in XR also waits for the throwing trigger release',()=>{
 const g=fresh();g.selectWeapon(5);g.cooldown=0;
 g.trigger(true,1/60,origin,direction);assert.equal(g.weaponIndex,7);g.cooldown=0;
 assert.equal(g.triggerHand('right',true,1/60,origin,direction),false);
 assert.equal(g.triggerHand('left',false,1/60,origin,direction),false);
 assert.equal(g.triggerHand('right',true,1/60,origin,direction),false);
 assert.equal(g.triggerHand('right',false,1/60,origin,direction),false);
 assert.equal(g.triggerHand('right',true,1/60,origin,direction),true);
});
test('a quick-use throw made while a firearm is held leaves it equipped',()=>{
 const g=fresh();g.selectWeapon(8);g.drainEvents();
 assert.equal(g.throwEclipse(origin,direction),true);assert.equal(g.weaponIndex,8);
 assert.equal(g.events.filter(e=>e.type==='weapon').length,0);
});
