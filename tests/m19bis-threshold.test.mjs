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
test('seven bridge approaches preserve deck limits and load a small Blender bearing',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const {APPROACH_SPANS,SERVICE_SPANS,bridgeApproachSpan,bridgeBearingSites,BRIDGE_BEARING_BYTES}=await import('../dist/m19bis-bridge-landing.js');
 assert.equal(APPROACH_SPANS,7);
 const sites=bridgeBearingSites(p);assert.equal(sites.length,8);
 assert.equal(SERVICE_SPANS,16);
 assert.ok(bridgeApproachSpan(p,SERVICE_SPANS-1).to>=p.control.x);
 assert.ok(sites.every(([x,y,z])=>x>p.start&&x<p.gate&&y<p.y&&Math.abs(z-p.z)<p.halfWidth));
 for(let i=1;i<SERVICE_SPANS;i++)
  assert.ok(Math.abs(bridgeApproachSpan(p,i-1).to-bridgeApproachSpan(p,i).from)<1e-8);
 const gz=readFileSync(new URL('../dist/assets/m19bis/bridge-bearing.glb.gz',import.meta.url));
 assert.ok(gz.length<6500);
 const b=gunzipSync(gz);assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.length,BRIDGE_BEARING_BYTES);
});
test('the control signal and guides track the physical unlock, then allow passage into the hall at elevation',async()=>{
 const {thresholdConsoleSignal}=await import('../dist/m19bis-threshold-control.js');
 const {sentinelWalk}=await import('../dist/m19bis-sentinel-plan.js');
 const {gate,game,walk}=setup();assert.equal(thresholdConsoleSignal(gate).key,'locked');
 gate.open();gate.step(.05);assert.equal(thresholdConsoleSignal(gate).key,'moving');
 for(let i=0;i<10;i++)gate.step(.10);
 assert.ok(gate.clear);assert.equal(thresholdConsoleSignal(gate).key,'clear');
 for(let i=0;i<34;i++)gate.step(.10);
 assert.equal(thresholdConsoleSignal(gate).key,'open');assert.equal(gate.panel.y,p.y+p.travel);
 Object.assign(game.player,{x:p.landing.x,z:p.z,elevation:p.y,grounded:true});
 walk(299.0,p.z);assert.ok(game.player.x>298.64);assert.ok(Math.abs(game.player.elevation-sentinelWalk(game.player.x,p.z).height)<1e-8);
 walk(290.0,p.z);assert.ok(game.player.x<290.28);assert.ok(Math.abs(game.player.elevation-p.y)<1e-8);
});
