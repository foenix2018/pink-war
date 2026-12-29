import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {M07_CLINIC_DOOR as D,m07ClinicDoorState} from '../dist/m07-clinic-finish.js';
import {buildCollisions,createTraversal,START} from '../dist/m07-layout.js';
import {createM07Mission} from '../dist/m07-mission.js';
import {installM07SupportBudget} from '../dist/m07-support-budget.js';
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const init=fast=>{
 const door=m07ClinicDoorState(3.8),base=buildCollisions(),g=new ArenaGame(base,rng(781),createTraversal(),'ghju');
 g.configureWeaponAccess({mode:'campaign',level:7});g.invulnerable=1e9;
 const budget=fast?installM07SupportBudget(g,{dynamic:door.boxes}):null;
 const m=createM07Mission({game:g,baseCollisions:base,extraObstacles:door.boxes});
 m.start();g.invulnerable=1e9;
 return {g,door,budget,m};
};
test('real N7 support heights and clipped walks remain identical over seeded authored colliders',()=>{
 const {g,budget}=init(true),full=g.obstacles,rand=rng(484);
 let hits=0;
 for(let i=0;i<2000;i++){
  const b=full[Math.floor(rand()*full.length)],x=b.x+(rand()-.5)*8,z=b.z+(rand()-.5)*8,y=(b.y||0)+rand()*2.5;
  const radius=.20+rand()*.75,dx=(rand()-.5)*10,dz=(rand()-.5)*10;
  const a={x,z,elevation:y,crouched:i%4===0,worldBounds:g.traversal.bounds},c={...a};
  moveInArena(a,dx,dz,radius,full);moveInArena(c,dx,dz,radius,full,g.movementObstacleCandidates);
  assert.deepEqual(c,a,`swept clipping ${i}`);
  if(Math.abs(a.x-x-dx)>.001||Math.abs(a.z-z-dz)>.001)hits++;
  const actual=g.groundHeight(x,z,y);
  const old=g.localObstacleCandidates;delete g.localObstacleCandidates;
  const expected=g.groundHeight(x,z,y);g.localObstacleCandidates=old;
  assert.equal(actual,expected,`support ${i}`);
 }
 assert.ok(hits>100);
 const s=budget.stats();assert.equal(s.moving,2);assert.ok(s.candidates<s.linear/10,JSON.stringify(s));
 console.log('N7 authored candidate counts',s.linear,s.candidates);
});
test('moving clinic leaves are always live, even when replacing the scene obstacle list',()=>{
 const {g,door,budget,m}=init(true);
 const walk=()=>{
  const a={x:D.x,z:D.z+.85,elevation:3.8,grounded:true},b={...a};
  moveInArena(a,0,-1.7,.55,g.obstacles);moveInArena(b,0,-1.7,.55,g.obstacles,g.movementObstacleCandidates);
  assert.deepEqual(b,a);return a.z;
 };
 const closed=walk();assert.ok(closed>D.z);
 for(let i=0;i<60;i++)door.update(1/60,{x:D.x,z:D.z+.3});
 assert.equal(door.slide,1);assert.ok(walk()<D.z);assert.equal(budget.stats().moving,2);
 assert.ok(m.breachVeille('kick'));assert.ok(walk()<D.z);
 for(let i=0;i<180;i++)door.update(1/60,{x:0,z:0});
 assert.equal(door.slide,0);assert.equal(walk(),closed);
 budget.dispose();assert.equal(g.movementObstacleCandidates,undefined);assert.equal(g.localObstacleCandidates,undefined);
});
test('campaign simulation and visible collision states stay equal while moving, jumping and turning',()=>{
 const a=init(false),b=init(true);
 for(let frame=0;frame<100;frame++){
  const dt=frame%9===0?.077:1/60;
  const input={yaw:frame*.009,x:frame%32<16?.32:-.32,z:-.65,sprint:frame%9<4,jump:frame===20||frame===48,jumpPressed:frame===20||frame===48,crouchToggle:frame===67||frame===83};
  for(const q of [a,b]){q.door.update(dt,q.g.player,q.g.enemies);q.g.step(dt,input);q.m.update(dt);}
  const state=q=>{const {worldCanWalk,...rest}=q;return rest;};
  assert.deepEqual(state(b.g.player),state(a.g.player),`player frame ${frame}`);
  assert.deepEqual(b.g.enemies.map(state),a.g.enemies.map(state),`NPC frame ${frame}`);
  assert.deepEqual(b.g.drainEvents(),a.g.drainEvents(),`events frame ${frame}`);
 }
 const s=b.budget.stats();assert.ok(s.candidates<s.linear/8,JSON.stringify(s));
});

test('the optimized runtime completes the current forest mission and all explicit checkpoint routes',async()=>{
 const L=await import('../dist/m07-layout.js');
 const {M07_ENTRY_SENSORS,M07_SENSOR_DELAY}=await import('../dist/m07-entry-sensor-plan.js');
 const {PORTAL_CHARGE}=await import('../dist/m07-mission.js');
 const {g,m,budget}=init(true);
 function go(x,z,y=g.surfaceHeight(x,z)){Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});g.step(.016,{});m.update(.016);}
 const use=id=>{const p=L.INTERACTIONS.find(i=>i.id===id);go(p.x,p.z,p.y??g.surfaceHeight(p.x,p.z));assert.equal(m.interact()?.id,id,id);};
 const clear=()=>{g.enemies.length=0;m.update(.016);};
 const advance=seconds=>{for(let elapsed=0;elapsed<seconds;elapsed+=.5){g.time+=Math.min(.5,seconds-elapsed);clear();}};
 const sensor=M07_ENTRY_SENSORS[0];go(sensor.x,sensor.z,L.walkHeight(sensor.x,sensor.z));assert.equal(m.stageId,'sousbois');
 assert.ok(m.pending.includes('sousbois'));advance(M07_SENSOR_DELAY+.1);
 go(-36,6);assert.equal(m.stageId,'gue');clear();
 use('treuil');advance(L.HOLDS.treuil+.5);assert.equal(m.stageId,'ruines');
 go(4,-20);clear();advance(PORTAL_CHARGE+.5);use('vanne');assert.equal(m.stageId,'cascade');clear();
 go(27,-66);go(30,-78);assert.equal(m.stageId,'grotte');clear();
 use('turbine');advance(L.HOLDS.turbine+.5);assert.equal(m.stageId,'centre');clear();
 use('doc-journal');use('doc-dossier');assert.equal(m.stageId,'cour');
 use('liaison');
 // Let the final unit arrive, then clear it explicitly.
 g.time+=L.HOLDS.liaison+.1;m.update();assert.ok(m.n08);
 clear();assert.equal(m.stageId,'sortie');go(L.EXIT.x,L.EXIT.z);assert.equal(m.completed,true);
 assert.equal(g.pickups.length,0);assert.ok(budget.stats().queries>0);
});
