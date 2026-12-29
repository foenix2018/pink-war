import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createCombatObstacleIndex} from '../dist/combat-obstacle-index.js';
import {installCampaignSupportBudget} from '../dist/campaign-support-budget.js';
import {segmentBox} from '../dist/world-collision.js';
import * as L6 from '../dist/m06-layout.js';
import * as L8 from '../dist/m08-layout.js';
import {createM06Mission} from '../dist/m06-mission.js';
import {createM08Mission} from '../dist/m08-mission.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {createWatchControls} from '../dist/m08-watch-stairs.js';
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const init=(chapter,fast)=>{
 const L=chapter===6?L6:L8,base=L.buildCollisions(),g=new ArenaGame(base,rng(781),L.createTraversal(),'ghju');
 g.configureWeaponAccess({mode:'campaign',level:chapter});g.invulnerable=1e9;
 const budget=fast?installCampaignSupportBudget(g,{isDynamic:b=>b.kind==='quay-watch-door'}):null;
 const m=(chapter===6?createM06Mission:createM08Mission)({game:g,baseCollisions:base});m.start();g.invulnerable=1e9;
 return {g,budget,m};
};
for(const chapter of [6,8]){
 test('N'+chapter+' exact movement and support on 2000 probes around the authored obstacles',()=>{
  const {g,budget}=init(chapter,true),full=g.obstacles,rand=rng(484);let hits=0;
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
  const s=budget.stats();assert.equal(s.moving,chapter===8?QUAY_WATCH_ACCESS.length:0);assert.ok(s.candidates<s.linear/10,JSON.stringify(s));
  console.log('N'+chapter+' candidate counts',s.linear,s.candidates,'colliders',full.length);
 });
 test('N'+chapter+' simulation parity through 100 frames incl. walking, jump and crouch',()=>{
  const a=init(chapter,false),b=init(chapter,true);
  for(let frame=0;frame<100;frame++){
   const dt=frame%9===0?.077:1/60;
   const input={yaw:frame*.009,x:frame%32<16?.32:-.32,z:-.65,sprint:frame%9<4,jump:frame===20||frame===48,jumpPressed:frame===20||frame===48,crouchToggle:frame===67||frame===83};
   for(const q of [a,b]){q.g.step(dt,input);q.m.update(dt);}
   const state=q=>{const {worldCanWalk,...rest}=q;return rest;};
   assert.deepEqual(state(b.g.player),state(a.g.player),`player frame ${frame}`);
   assert.deepEqual(b.g.enemies.map(state),a.g.enemies.map(state),`NPC frame ${frame}`);
   assert.deepEqual(b.g.drainEvents(),a.g.drainEvents(),`events frame ${frame}`);
   assert.deepEqual(b.g.bullets,a.g.bullets);
  }
  const s=b.budget.stats();assert.ok(s.candidates<s.linear/8,JSON.stringify(s));
 });
}
test('Janus doors stay live through opening, climbing and checkpoint replacement without rebuilding fixed grid',()=>{
 const {g,budget,m}=init(8,true),controls=createWatchControls(QUAY_WATCH_ACCESS);
 // Force first query after mission.start() to synchronize the replacement list.
 g._combatIndex.sync(g.obstacles);
 const legacy=createCombatObstacleIndex({profile:true});legacy.sync(g.obstacles);
 let avoided=0;
 for(const a of QUAY_WATCH_ACCESS){
  const d=a.door,l=a.ladder,p=g.player;
  Object.assign(p,{x:d.x-1.10,z:d.z,elevation:0,grounded:true});
  const rayA={x:p.x,y:1,z:d.z},rayB={x:l.x,y:1,z:d.z};
  const query=()=>{const fast=g._combatIndex.forSegment(g.obstacles,rayA,rayB);const actual=fast.some(b=>segmentBox(rayA,rayB,b)!==null);assert.equal(actual,g.obstacles.some(b=>segmentBox(rayA,rayB,b)!==null));return actual;};
  assert(query());const rebuilds=budget.stats().rebuilds,legacyRebuilds=legacy.stats().rebuilds;
  assert(controls.use(g));for(let i=0;i<34;i++){controls.step(1/60,g);g._combatIndex.sync(g.obstacles);legacy.sync(g.obstacles);query();}
  assert(!query());assert.equal(budget.stats().rebuilds,rebuilds);const rebuildsBefore=legacy.stats().rebuilds-legacyRebuilds;assert.ok(rebuildsBefore>=25);avoided+=rebuildsBefore;
  const walk=(x,z)=>{const n=Math.max(1,Math.ceil(Math.hypot(x-p.x,z-p.z)/.06));for(let j=0,dx=(x-p.x)/n,dz=(z-p.z)/n;j<n;j++){moveInArena(p,dx,dz,.55,g.obstacles,g.movementObstacleCandidates);g.settle(p,1/60,true);}assert(Math.hypot(p.x-x,p.z-z)<.065);};
  walk(l.x,d.z);assert.equal(controls.near(p).type,'up');assert(controls.use(g));for(let i=0;i<400;i++)controls.step(1/60,g);assert(p.grounded&&Math.abs(p.elevation-l.top)<.001);
  assert(controls.use(g));for(let i=0;i<400;i++)controls.step(1/60,g);assert(p.grounded&&p.elevation===0);
  walk(l.x,d.z);walk(rayA.x,d.z);assert(controls.use(g));for(let i=0;i<34;i++)controls.step(1/60,g);assert(query());
 }
 console.log('N8 full-grid rebuilds avoided during two door opens',avoided);
 const before=g.obstacles;m.restoreCheckpoint();assert.notEqual(g.obstacles,before);g._combatIndex.sync(g.obstacles);assert.equal(budget.stats().moving,QUAY_WATCH_ACCESS.length);
 const old=[...g.obstacles];assert.equal(g._combatIndex.forSegment(old,{x:0,z:0},{x:1,z:1}),old);
 budget.dispose();assert.equal(g.movementObstacleCandidates,undefined);assert.equal(g.localObstacleCandidates,undefined);assert.equal(g._combatIndex,undefined);
});
