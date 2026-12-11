import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal,height} from '../dist/m19bis-layout.js';
import {RAIL_ROUTE,RAIL_WAGONS,RAIL_GATE,RAIL_END,RAIL_PANEL,railNear,makeRailGate} from '../dist/m19bis-rail-plan.js';

function setup(){
 const gate=makeRailGate(height);
 const g=new ArenaGame([...COLLISIONS,...gate.leaves],()=>.5,createTraversal());
 g.mode='campaign';g.nextWave=Infinity;g.spawnTimer=Infinity;
 const place=(x,z)=>Object.assign(g.player,{x,z,elevation:height(x,z),grounded:true});
 const walk=(x,z,check=true)=>{
  for(let i=0;i<650;i++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.40)break;
   const yaw=Math.atan2(-dx,-dz);
   g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  if(check)assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.43,'cannot walk to '+[x,z]+', last position '+[g.player.x,g.player.z]);
 };
 return {gate,g,walk,place};
}
test('walk with native collisions from the last trench through the control post and motorised gate',()=>{
 const {gate,g,walk,place}=setup();place(...RAIL_ROUTE[0]);
 for(const p of RAIL_ROUTE.slice(1,3))walk(...p);
 walk(RAIL_PANEL.x,RAIL_PANEL.z+.62);assert.ok(railNear(g.player,RAIL_PANEL));
 walk(11,-174);walk(12,-184,false);
 assert.ok(g.player.z>RAIL_GATE.z,'gate leaked while closed');
 const wallRay=()=>g.blocked({x:12,y:height(12,-175)+1.2,z:-175},{x:12,y:height(12,-182)+1.3,z:-182});
 assert.equal(wallRay(),true);
 assert.equal(gate.start(),true);gate.step(1.05);assert.equal(gate.snapshot().open,false);
 assert.ok(gate.leaves[1].x>RAIL_GATE.x+RAIL_GATE.half/2);
 gate.step(3);assert.equal(gate.snapshot().open,true);
 assert.equal(wallRay(),false);walk(12,-184);walk(...RAIL_ROUTE.at(-1));assert.ok(railNear(g.player,RAIL_END));
 assert.equal(gate.start(),false);
});
test('both train hulls permit entry, movement inside and departure through the near end',()=>{
 const {walk,place,g}=setup();
 for(const w of RAIL_WAGONS){
  place(w.x-w.width/2-2,w.z);
  walk(w.x,w.z);walk(w.x,w.z+w.length/2+1.25);
  assert.ok(g.player.elevation>-3.0);
 }
});
test('reset preserves physical gate state and the two leaves move symmetrically',()=>{
 const gate=makeRailGate(height);
 gate.reset(true);assert.equal(gate.snapshot().open,true);
 gate.reset();assert.equal(gate.snapshot().open,false);
 gate.start();gate.step(.813);
 assert.ok(Math.abs((gate.leaves[0].x+gate.leaves[1].x)/2-RAIL_GATE.x)<1e-8);
});

test('the signal desk displays closed, moving, open and restored states of the existing gate',async()=>{
 const {railControlState}=await import('../dist/m19bis-rail-control-art.js');
 const gate=makeRailGate(height);
 assert.equal(railControlState(gate.snapshot()),'closed');
 gate.start();assert.equal(railControlState(gate.snapshot()),'moving');
 gate.step(3.2);assert.equal(railControlState(gate.snapshot()),'open');
 gate.reset(true);assert.equal(railControlState(gate.snapshot()),'open');
 gate.reset();assert.equal(railControlState(gate.snapshot()),'closed');
});

test('wagon workshop and cargo storage give two distinct interiors without narrowing entrances',async()=>{
 const {wagonWorkFit}=await import('../dist/m19bis-rail-wagons.js');
 const fits=RAIL_WAGONS.map(wagonWorkFit);
 assert.notEqual(fits[0].role,fits[1].role);
 for(const [i,w] of RAIL_WAGONS.entries()){
  const {walk,place,g}=setup();
  place(w.x,w.z-w.length/2-1.08);
  walk(w.x,w.z);walk(w.x,w.z+w.length/2+1.08);
  assert.ok(g.player.grounded);
  for(const p of fits[i].items){
   assert.ok(p.x-p.hx>.68);
   assert.ok(Math.abs(p.z)+p.hz<w.length/2-.65);
  }
 }
});
