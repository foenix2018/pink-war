import test from 'node:test';
import assert from 'node:assert/strict';
import {makeDefender,ORDRE_PROFILES} from '../dist/campaign-defenders.js';
import {janusGuardPosts} from '../dist/m08-augmented-guards.js';
import {janusDefensePlan,janusDefenderCanStep,janusPlayerPulse} from '../dist/m08-defender-posts.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {buildCollisions} from '../dist/m08-layout.js';
import {ArenaGame} from '../dist/game-logic.js';

const posts=janusGuardPosts(QUAY_WATCH_ACCESS).map((p,index)=>({...p,index}));
const world=buildCollisions();
const run=(g,n,env)=>Array.from({length:Math.round(n*20)},()=>g.step(.05,env));
const scene={visible:true,player:{x:14,z:63.6,elevation:.26},active:true,walking:true,walkable:()=>true,clearToPulse:true};
test('authored guard routes stay inside their rooms, on the deck and out of the hatch',()=>{
 for(const p of posts){
  const plan=janusDefensePlan(p),points=[p,...plan.route,p];assert.equal(plan.route.length,2);
  for(let i=1;i<points.length;i++)for(let n=0;n<=20;n++){
   const k=n/20,a=points[i-1],b=points[i],v={x:a.x+(b.x-a.x)*k,y:p.y,z:a.z+(b.z-a.z)*k};
   assert.equal(janusDefenderCanStep(plan,v,QUAY_WATCH_ACCESS,world),true,p.id);
   assert.equal(janusDefenderCanStep(plan,v,QUAY_WATCH_ACCESS,world,{x:v.x,z:v.z,elevation:v.y}),false,p.id);
  }
  if(p.index){const h=QUAY_WATCH_ACCESS[p.index-1].hole;assert.equal(janusDefenderCanStep(plan,{x:(h.x1+h.x2)/2,y:p.y,z:(h.z1+h.z2)/2},QUAY_WATCH_ACCESS,world),false);}
 }
});
test('defender patrol is physical, stops when challenged, no firing through cover or in pause',()=>{
 const g=makeDefender(janusDefensePlan(posts[0]));
 assert.ok(run(g,8,{...scene,visible:false}).some(v=>v.moving));
 assert.ok(run(g,3,{...scene,active:false}).every(v=>!v.moving&&!v.pulse));
 assert.ok(!run(g,4,{...scene,visible:false}).some(v=>v.pulse));
 assert.ok(!run(g,4,{...scene,visible:true,clearToPulse:false}).some(v=>v.pulse));
 g.reset();assert.equal(g.snapshot().x,posts[0].x);
});
test('ladder lockdown does not bank an incoming shot; reaction is telegraphed on release',()=>{
 const plan=janusDefensePlan(posts[1]),g=makeDefender(plan);
 const lock=run(g,6,{...scene,controlsLocked:true});
 assert.ok(!lock.some(v=>v.pulse));
 assert.equal(lock.at(-1).phase,'veille active');
 const free=run(g,2,scene),index=free.findIndex(v=>v.pulse);
 assert.ok(index>=20&&index<32,index);
 assert.ok(free.slice(0,index).some(v=>v.charge>.45));
 const blocked=run(g,3,{...scene,visible:false});assert.ok(blocked.some(v=>v.phase==='recherche'));
 assert.ok(!blocked.some(v=>v.pulse));
});
test('higher campaign profiles only change timing, not knowledge or active weapon count',()=>{
 const plan=janusDefensePlan(posts[1]);
 const start=profile=>run(makeDefender(plan,profile),4,scene).findIndex(v=>v.pulse);
 assert.ok(start(ORDRE_PROFILES.siege)<start(ORDRE_PROFILES.introduction));
 for(const profile of Object.values(ORDRE_PROFILES))assert.ok(!run(makeDefender(plan,profile),8,{...scene,visible:false}).some(v=>v.pulse));
});
test('the arena receives an ordinary dodgeable pulse and its shields/damage; no direct hit',()=>{
 const g=new ArenaGame([],()=>.6);g.reset('ghju');g.state='playing';g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,{x:2,z:0,elevation:0});let from={x:-1,y:1.10,z:0},to={x:2,y:1.10,z:0};
 assert.equal(janusPlayerPulse(g,from,to),true);assert.equal(g.player.hp,100);assert.equal(g.bullets.length,1);
 for(let i=0;i<35;i++)g.step(1/60,{});
 assert.ok(g.player.hp<100||g.player.shield<g.shieldCapacity);
 g.obstacles=[{x:1,y:0,z:0,hx:.1,hz:1,height:2}];
 assert.equal(janusPlayerPulse(g,from,to),false);
});
