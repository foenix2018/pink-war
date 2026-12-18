import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,starterWeaponIndex} from '../dist/game-logic.js';
import {createStationRange} from '../dist/m01bis-range.js';
import {createStationRange as createRelayRange} from '../dist/m01bis-relay-range.js';
import {createLaserFX} from '../dist/laser-fx.js';

test('both starter weapons produce visible laser trails and impacts in the station before any encounter',()=>{
 for(const hero of ['ghju','lylu']){
  const wall=new T.Mesh(new T.BoxGeometry(12,6,.2),new T.MeshStandardMaterial({metalness:.8}));
  const hidden=new T.Group();hidden.visible=false;const ghost=wall.clone();ghost.position.z=-1;hidden.add(ghost);
  wall.position.set(0,1.5,-11);const scene=new T.Scene();scene.add(wall,hidden);
  const fx=createLaserFX(T,scene),g=new ArenaGame([],()=>.5,null,hero);
  assert.equal(g.weaponIndex,starterWeaponIndex(hero));assert.equal(g.enemies.length,0);
  const range=createStationRange(T,()=>[hidden,wall]);
  const start={x:0,y:1.55,z:0},forward={x:0,y:0,z:-1},prior=g.ammo[g.weaponIndex];
  g.trigger(true,1/60,start,forward);g.drainEvents().filter(e=>e.type==='shot').forEach(fx.shot);
  assert.equal(g.ammo[g.weaponIndex],prior-1);
  assert.ok(g.bullets.length);
  const impacts=[];let rendered=false;
  for(let i=0;i<60&&g.bullets.length;i++){
   const events=range.step(g,1/60);impacts.push(...events);events.forEach(fx.impact);
   fx.update(g.bullets,1/60,g);rendered||=fx.stats().trails>0;
  }
  assert.ok(rendered);
  assert.equal(g.bullets.length,0);
  assert.ok(impacts.length);
  assert.ok(impacts.every(e=>Math.abs(e.z+10.9)<1e-5&&e.surface==='metal'&&e.normal.z>.99));
  fx.dispose();
 }
});
test('a shot into empty space has a bounded lifetime and does not create a false impact',()=>{
 const g=new ArenaGame([],()=>.5,null,'ghju'),range=createStationRange(T,()=>[]);
 g.trigger(true,1/60,{x:0,y:1.55,z:0},{x:0,y:1,z:0});
 for(let i=0;i<150;i++)assert.deepEqual(range.step(g,1/60),[]);
 assert.equal(g.bullets.length,0);
});

for(const [chapter,make] of [[1,createRelayRange],[2,createStationRange]])test(`chapter ${chapter}: exploration settles ÉCLIPSE on the visible floor and lets it be recovered after holstering`,()=>{
 const scene=new T.Scene(),wall=new T.Mesh(new T.BoxGeometry(6,5,.12),new T.MeshStandardMaterial({metalness:.8}));
 wall.position.set(0,3,-4);scene.add(wall);
 const g=new ArenaGame([],()=>.5);Object.assign(g.player,{x:0,z:0,elevation:2});
 g.selectWeapon(5);g.cooldown=0;
 const range=make(T,()=>[wall],{ground:()=>2,walkable:()=>true});
 assert.equal(g.shoot({x:0,y:3.4,z:0},{x:0,y:0,z:-1}),true);
 assert.equal(g.weaponIndex,7);
 const advance=(dt)=>{g.time+=dt;return range.step(g,dt);};
 let impact;for(let i=0;i<20;i++)impact??=advance(.015)[0];
 assert.ok(impact&&impact.weapon==='eclipse');
 const drop=g.eclipseDrop;assert.ok(drop&&drop.z>-4&&drop.y===2.09);assert.equal(g.hasEclipseCore(),false);
 // A wall that is visible but is not in the idle game's physics boxes still
 // prevents retrieval from its opposite side. The floor is above arena zero.
 Object.assign(g.player,{x:drop.x,z:-4.50,elevation:2});advance(.30);assert.equal(g.hasEclipseCore(),false);
 Object.assign(g.player,{x:drop.x,z:drop.z+.10,elevation:2});advance(.01);
 assert.equal(g.hasEclipseCore(),true);assert.equal(g.eclipseDrop,null);assert.equal(g.weaponIndex,7);
});
test('in a void ÉCLIPSE stays lost, but a valid open-floor expiry creates a drop without a fake impact',()=>{
 for(const walkable of [true,false]){
  const g=new ArenaGame([],()=>.5);Object.assign(g.player,{x:0,z:0,elevation:0});
  assert.equal(g.throwEclipse({x:0,y:1.55,z:0},{x:0,y:0,z:-1}),true);
  const range=createStationRange(T,()=>[],{ground:()=>0,walkable:()=>walkable});
  assert.deepEqual(range.step(g,1),[]);
  assert.equal(g.bullets.length,0);assert.equal(!!g.eclipseDrop,walkable);
  if(g.eclipseDrop)assert.ok(Math.abs(g.eclipseDrop.z+15.82)<1e-8);
 }
});
test('adding knife recovery leaves the N1 cordon tags and ordinary shot impacts intact',()=>{
 const scene=new T.Scene(),cord=new T.Mesh(new T.BoxGeometry(.11,.7,.11),new T.MeshStandardMaterial());
 cord.position.set(0,1.55,-4);cord.userData.stationTag='relay-cordon';cord.userData.stationChannel=2;scene.add(cord);
 const g=new ArenaGame([],()=>.5),range=createRelayRange(T,()=>[cord]);
 Object.assign(g.player,{x:0,z:0,elevation:0});
 assert.equal(g.shoot({x:0,y:1.55,z:0},{x:0,y:0,z:-1}),true);
 const [hit]=range.step(g,.10);
 assert.equal(hit.stationTag,'relay-cordon');assert.equal(hit.stationChannel,2);assert.equal(g.eclipseDrop,null);
});
