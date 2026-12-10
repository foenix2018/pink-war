import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,starterWeaponIndex} from '../dist/game-logic.js';
import {createStationRange} from '../dist/m01bis-range.js';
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
