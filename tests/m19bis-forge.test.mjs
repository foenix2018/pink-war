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

test('the east edge of the rail-to-forge landing is solid without narrowing the main approach',()=>{
 const {g,walk,place}=setup();place(12.4,-191.9);
 walk(12.4,-195.4);walk(16.2,-195.4);
 walk(18.9,-195.4,false);
 assert.ok(g.player.x<FORGE_DECK.x+FORGE_DECK.hx);
 assert.ok(Math.abs(g.player.elevation-FORGE_DECK.y)<.22);
 walk(12.4,-197.3);walk(12.4,-202);
});

test('the real forge cycle feeds the ready, rerouting and diverted display states',async()=>{
 const {forgeControlState}=await import('../dist/m19bis-forge-control-art.js');
 const cycle=createForgeCycle();
 assert.equal(forgeControlState(cycle.snapshot()),'ready');
 cycle.start();cycle.step(0.8);assert.equal(forgeControlState(cycle.snapshot()),'redirecting');
 cycle.step(3.2);assert.equal(forgeControlState(cycle.snapshot()),'stable');
 cycle.reset(true);assert.equal(forgeControlState(cycle.snapshot()),'stable');
 cycle.reset();assert.equal(forgeControlState(cycle.snapshot()),'ready');
});

test('the balcony plates terminate at the main deck and retain the original walkable join',async()=>{
 const {forgeBelvederePlan}=await import('../dist/m19bis-forge-belvedere.js');
 const p=forgeBelvederePlan(FORGE_BALCONY,FORGE_DECK);
 assert.equal(p.join,FORGE_DECK.x-FORGE_DECK.hx);
 assert.equal(p.y,FORGE_DECK.y);
 for(const x of [p.join-.1,p.join,p.join+.1])
  assert.equal(forgeWalkSurface(x,FORGE_BALCONY.z)?.height,p.y);
 assert.ok(p.braceZ.every(z=>z>p.z0&&z<p.z1));
});

test('the fictional stream remains at its source while the lower flow follows the existing divergence',async()=>{
 const {flowSection,makeFlowGeometry}=await import('../dist/m19bis-forge-flow.js');
 const T=await import('../dist/vendor/three.webgpu.min.js');
 for(const i of [0,1]){
  assert.deepEqual(flowSection(0,0,0,i),flowSection(0,1,1.3,i));
  assert.ok(flowSection(1,1,0,i).dz>flowSection(1,0,0,i).dz);
  assert.ok(flowSection(1,1,0,i).radius<flowSection(1,0,0,i).radius);
 }
 const flow=makeFlowGeometry(T,true);flow.update(13,1,1.33,0);
 const p=flow.geometry.attributes.position;
 assert.ok(p.count<200);
 assert.equal(p.getY(p.count-1),-13);
 assert.ok(Array.from(p.array).every(Number.isFinite));
});

test('carrier wheels share the rail gauge and their spin follows the unchanged route',async()=>{
 const {carrierPose,carrierRailCheck,FORGE_TRACK}=await import('../dist/m19bis-forge-carriers.js');
 const check=carrierRailCheck();assert.ok(check.contactError<.001&&check.trackCoversPath&&check.clearance>3);
 const a=carrierPose(-203,0),b=carrierPose(-203,2);
 assert.equal(a.z,-203);
 assert.ok(Math.abs(a.z-b.z-1.74)<1e-8);
 assert.ok(Math.abs((b.spin-a.spin)*FORGE_TRACK.wheelRadius-1.74)<1e-8);
});
