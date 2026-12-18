import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import * as L from '../dist/m12-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM12Reinforcements,transportPadClear,disembarkPoint,transportPose,TRANSPORT_TIMING,TRANSPORT_PADS,TRANSPORT_CAPS} from '../dist/m12-renforts.js';
import {createM12ReinforcementArt} from '../dist/m12-renforts-art.js';

function setup(character='ghju'){
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),character);
 Object.assign(g.player,{x:34,z:-39,elevation:16});
 return {g,r:createM12Reinforcements(g)};
}
function advance(g,r,start,end,options={},callback=()=>{}){
 for(let i=0;i<=(end-start)*30;i++){g.time=start+i/30;r.update({stage:'assaut',active:true,...options});callback();}
}
test('landing pads match actual clear supports, outside objectives and circulation',()=>{
 const obs=L.buildCollisions();
 for(const [stage,pads] of Object.entries(TRANSPORT_PADS)){
  assert.equal(pads.length,3);
  for(const p of pads){
   assert.ok(transportPadClear(p,stage,obs),p.id);
   for(let i=0;i<4;i++){const point=disembarkPoint(p,i);assert.ok(L.walkSurfaces(point.x,point.z).some(s=>s.id===stage&&s.height===point.y));}
  }
 }
});
for(const hero of ['ghju','lylu']){
 test(hero+' sees the first flight on entering the active sector, with real human troops after touchdown',()=>{
  const {g,r}=setup(hero);
  advance(g,r,0,1.9,{active:false});assert.equal(r.stats().launched,0);
  advance(g,r,2,2.1,{active:true});assert.equal(r.stats().launched,1);
  assert.equal(r.snapshot().startedAt,2);
  assert.equal(g.enemies.length,0);
  advance(g,r,2.2,5.25);
  assert.equal(g.enemies.length,0);
  advance(g,r,5.26,9.3);
  assert.equal(r.stats().delivered,1);
  assert.equal(g.enemies.length,3);
  for(const e of g.enemies){
   assert.equal(e.form,'trooper');assert.ok(e.mag>0&&e.grounded);
   assert.equal(e.elevation,16);assert.ok(e.homeHeight===16&&e.m12Airborne);
   assert.equal(e.awareness,'patrol');assert.equal(e.m12Group,undefined);
   assert.equal(e.portalId,undefined);
  }
  assert.ok(g.activePortals.every(p=>!p.m12Airborne));
 });
}
test('persistent rotations use different pads and remain bounded',()=>{
 const {g,r}=setup();
 const pads=new Set();
 advance(g,r,0,85,{},()=>{
  const f=r.snapshot();if(f)pads.add(f.pad.id);
  const a=g.enemies.filter(e=>e.hp>0);
  assert.ok(a.filter(e=>e.m12Airborne).length<=TRANSPORT_CAPS.air);
  assert.ok(a.length<=TRANSPORT_CAPS.total);
 });
 assert.ok(pads.size>=2);
 assert.ok(r.stats().delivered>=2&&r.stats().mustered>=6);
});
test('original enemies count toward the budget; cleared slots allow another flight',()=>{
 const {g,r}=setup(); g.enemies=Array.from({length:11},(_,id)=>({id,x:1000,z:1000,hp:1}));
 advance(g,r,0,6);assert.equal(r.stats().launched,0);
 g.enemies.length=8;advance(g,r,6.1,13);assert.ok(r.stats().mustered>=2);
 assert.ok(g.enemies.length<=12);
});
test('relay can receive troops independently of progression; cut cancels all future drops',()=>{
 const {g,r}=setup();
 Object.assign(g.player,{x:88,z:-27,elevation:12});
 advance(g,r,0,8,{stage:'relais'});
 assert.ok(r.stats().delivered===1&&g.enemies.every(e=>e.elevation===12));
 const number=r.stats().mustered;
 advance(g,r,8.1,30,{stage:'relais',relayCut:true});
 assert.equal(r.stats().mustered,number);assert.equal(r.snapshot(),null);
 assert.equal(g.enemies.length,number);
});
test('cut on approach never spawns troops later and reset clears scheduler state',()=>{
 const {g,r}=setup();
 advance(g,r,0,1.5);
 advance(g,r,1.6,20,{relayCut:true});assert.equal(r.stats().mustered,0);assert.equal(r.snapshot(),null);
 r.reset();assert.equal(r.stats().launched,0);assert.equal(r.stats().delivered,0);
});
test('do not land on the player or eject directly onto them',()=>{
 const {g,r}=setup();
 const p=TRANSPORT_PADS.assaut[0];
 Object.assign(g.player,{x:p.x,z:p.z});
 advance(g,r,0,.4);
 assert.ok(r.snapshot()?.pad.id!==p.id);
 const chosen=r.snapshot().pad,point=disembarkPoint(chosen,0);
 Object.assign(g.player,{x:point.x,z:point.z});
 advance(g,r,.5,9);
 assert.equal(r.stats().mustered,0);
});
test('visual follows authored descent, opens at support, and disposes with no lights or bodies',()=>{
 const {g,r}=setup(),s=new T.Scene();
 advance(g,r,0,.4);const f=r.snapshot();
 const ini=transportPose(f,0),land=transportPose(f,3.8),end=transportPose(f,TRANSPORT_TIMING.end+.1);
 assert.ok(ini.y>land.y+14&&land.y===f.pad.y&&land.extend>.9&&!end.visible);
 let prev=0;
 for(const compact of [false,true]){
  const art=createM12ReinforcementArt(T,s,{compact});
  assert.equal(s.children.length,1);assert.equal(art.root.children.some(o=>o.isLight),false);
  art.update(0,null);assert.equal(art.stats().visible,false);
  art.update(4,f);assert.equal(art.stats().visible,true);
  assert.equal(art.stats().batches,12);
  if(compact)assert.ok(art.stats().triangles<prev*.72);
  prev=art.stats().triangles;
  let disposals=0;art.root.traverse(o=>{if(o.isMesh)o.geometry.addEventListener('dispose',()=>disposals++);});
  art.dispose();art.dispose();assert.equal(disposals,12);assert.equal(s.children.length,0);
 }
});
test('actual engine moves and engages landed humans without falls or free spawn attacks',()=>{
 const {g,r}=setup();Object.assign(g.player,{health:1e6});
 g.nextWave=Infinity;g.spawnTimer=Infinity;g.toSpawn=0;
 for(let i=0;i<330;i++){r.update({stage:'assaut',active:true});g.step(1/30,{});}
 assert.equal(r.stats().mustered,3);
 assert.ok(g.enemies.every(e=>e.elevation===16&&Math.hypot(e.x-e.homeX,e.z-e.homeZ)>.04));
 assert.ok(g.enemies.some(e=>e.awareness==='engaged'));
});
