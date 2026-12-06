import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal,height} from '../dist/m19bis-layout.js';
import {FORGE_DECK,FORGE_BALCONY,FORGE_CONSOLE,FORGE_EXIT,FORGE_PATH,forgeNear,forgeWalkSurface,createForgeCycle} from '../dist/m19bis-forge-plan.js';

function setup(){
 const g=new ArenaGame(COLLISIONS,()=>.5,createTraversal());
 g.mode='campaign';g.nextWave=Infinity;g.spawnTimer=Infinity;
 const place=(x,z)=>Object.assign(g.player,{x,z,elevation:forgeWalkSurface(x,z)?.height??height(x,z),grounded:true});
 const walk=(x,z,check=true)=>{
  for(let i=0;i<870;i++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.32)break;
   const yaw=Math.atan2(-dx,-dz);
   g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  if(check)assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.36,'cannot walk to '+[x,z]+', last position '+[g.player.x,g.player.z,g.player.elevation]);
 };
 return {g,walk,place};
}
test('walk from the railway to the forge controls and through the entire elevated deck without teleporting',()=>{
 const {g,walk,place}=setup();place(...FORGE_PATH[0]);
 for(const p of FORGE_PATH.slice(1)){
  walk(...p);assert.ok(Math.abs(g.player.elevation-FORGE_DECK.y)<.28, JSON.stringify({p,e:g.player.elevation}));
 }
 assert.ok(forgeNear(g.player,FORGE_EXIT));assert.ok(height(g.player.x,g.player.z)<FORGE_DECK.y-6);
});
test('the balcony genuinely branches from the central deck and edge rails prevent falling',()=>{
 const {g,walk,place}=setup();place(11,-210);
 walk(FORGE_BALCONY.x,-210);
 assert.equal(g.player.elevation,FORGE_DECK.y);
 walk(0,-210,false);assert.ok(g.player.x>FORGE_BALCONY.x-FORGE_BALCONY.hx);
 walk(12.5,-210);walk(22,-210,false);assert.ok(g.player.x<FORGE_DECK.x+FORGE_DECK.hx);
});
test('the console cannot be used from underneath; redirection is not instant and restores after save',()=>{
 assert.ok(forgeNear({x:FORGE_CONSOLE.x,z:FORGE_CONSOLE.z,elevation:FORGE_DECK.y},FORGE_CONSOLE));
 assert.ok(!forgeNear({x:FORGE_CONSOLE.x,z:FORGE_CONSOLE.z,elevation:-10.12},FORGE_CONSOLE));
 const r=createForgeCycle();assert.equal(r.snapshot().safe,false);
 r.step(4);assert.equal(r.snapshot().started,false);assert.equal(r.snapshot().position,0);
 assert.equal(r.start(),true);r.step(1.2);assert.ok(r.snapshot().position>0&&r.snapshot().position<1);
 assert.equal(r.snapshot().safe,false);r.step(3);assert.equal(r.snapshot().safe,true);
 assert.equal(r.start(),false);r.reset(true);assert.deepEqual(r.snapshot(),{started:true,position:1,safe:true});
});
