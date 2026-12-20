import test from 'node:test';
import assert from 'node:assert/strict';
import { m01CanvasProfile, m01DetailInRange, stepM01Trigger } from '../dist/m01-frame-work.js';

test('idle gameplay makes no aim query and clears button state',()=>{
 let called=0;
 const game={charge:0,trigger(...args){called++;assert.deepEqual(args,[false,.016,null,null]);}};
 stepM01Trigger(game,false,.016,()=>assert.fail('idle raycast'));
 assert.equal(called,1);
});
test('held fire and charged release still resolve the muzzle and trajectory',()=>{
 const ray={origin:{x:1,y:2,z:3},direction:{x:1,y:0,z:0}};
 for(const [held,charge] of [[true,0],[false,.23]]){
  const game={charge,trigger(...args){assert.deepEqual(args,[held,.016,ray.origin,ray.direction]);}};
  stepM01Trigger(game,held,.016,()=>ray);
 }
});
test('only light Mac modes cap Vesper pixels; nearby details remain visible at every height',()=>{
 const economy={economy:true,maxPixels:720000};
 assert.equal(m01CanvasProfile(economy,'auto').maxPixels,360000);
 assert.ok(m01CanvasProfile(economy,'performance').maxPixels<m01CanvasProfile(economy,'auto').maxPixels);
 assert.equal(m01CanvasProfile(economy,'high'),economy);
 const iphone={economy:false,maxPixels:750000};
 assert.equal(m01CanvasProfile(iphone,'auto'),iphone);
 assert.ok(m01DetailInRange({x:4,y:19,z:9},5,8,30));
 assert.equal(m01DetailInRange({x:-89,z:32},6,-70,55),false);
});

test('N1 combat lazy aiming preserves real trigger state and emitted shots for every weapon',async()=>{
 const {ArenaGame,WEAPONS}=await import('../dist/game-logic.js');
 const origin={x:0,y:1.75,z:0},direction={x:0,y:0,z:-1},dt=.02;
 const input=[...Array(20).fill(false),...Array(22).fill(true),...Array(50).fill(false),
  ...Array(65).fill(true),...Array(15).fill(false),true,false];
 for(const [index,weapon] of WEAPONS.entries()){
  function run(lazy){
   const g=new ArenaGame([],()=>.5);g.weaponIndex=index;let rays=0;
   const ray=()=>{rays++;return {origin,direction};};
   const states=input.map(held=>{
    if(lazy)stepM01Trigger(g,held,dt,ray);
    else {const v=ray();g.trigger(held,dt,v.origin,v.direction);}
    // Advance the same weapon clocks with no enemy / collision simulation.
    g.time+=dt;g.cooldown=Math.max(0,g.cooldown-dt);g.reloadRemaining=Math.max(0,g.reloadRemaining-dt);
    return {ammo:[...g.ammo],charge:g.charge,triggerHeld:g.triggerHeld,semiPending:g.semiPending,events:g.drainEvents()};
   });
   return {states,rays};
  }
  const baseline=run(false),optimized=run(true);
  assert.deepEqual(optimized.states,baseline.states,weapon.id);
  assert.ok(optimized.rays<baseline.rays,weapon.id);
 }
});
