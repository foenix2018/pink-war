import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal,height} from '../dist/m19bis-layout.js';
import {THRESHOLD as p,createThresholdGate,thresholdNear,thresholdWalk} from '../dist/m19bis-threshold-plan.js';

function setup(open=false) {
 const gate=createThresholdGate(open), game=new ArenaGame([...COLLISIONS,gate.panel],()=>.5,createTraversal());
 game.mode='campaign';game.nextWave=game.spawnTimer=Infinity;
 Object.assign(game.player,{x:196.6,z:p.z,elevation:p.y,grounded:true});
 const walk=(x,z)=>{for(let i=0;i<2300;i++){
   const dx=x-game.player.x,dz=z-game.player.z,d=Math.hypot(dx,dz);if(d<.28)break;
   const yaw=Math.atan2(-dx,-dz);
   game.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
 }};
 return {gate,game,walk};
}
test('walk out of the factory and across the actual bridge at its deck elevation',()=>{
 const {game,walk}=setup();walk(269,p.z);
 assert.ok(game.player.x>268.5,JSON.stringify(game.player));
 assert.ok(Math.abs(game.player.elevation-p.y)<1e-8);
 assert.ok(height(242,p.z)<p.y-60);
 assert.ok(thresholdWalk(240,p.z));
 assert.equal(thresholdWalk(240,p.z+5),null);
});
test('console beside the lane, rails, and a physically moving obstruction',()=>{
 const {game,gate,walk}=setup();walk(237,p.z+8);
 assert.ok(game.player.z<=p.z+p.halfWidth);
 walk(p.control.x,p.control.z+1.15);assert.ok(thresholdNear(game.player,p.control));
 walk(p.gate+4,p.z);assert.ok(game.player.x<p.gate);
 gate.open();gate.step(.05);assert.equal(gate.clear,false);
 for(let i=0;i<78;i++)gate.step(.045);
 assert.equal(gate.progress,1);walk(p.landing.x,p.z);
 assert.ok(thresholdNear(game.player,p.landing));assert.ok(Math.abs(game.player.elevation-p.y)<1e-8);
});
test('checkpoint restores raised collision, reset restores the exact shut collision',()=>{
 const {gate}=setup(true);const collider=gate.panel;assert.equal(collider.y,p.y+12);
 gate.sync(false);assert.equal(gate.panel,collider);assert.equal(collider.y,p.y);
 gate.sync(true);assert.equal(collider.y,p.y+12);
});
