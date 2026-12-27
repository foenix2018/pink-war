import test from 'node:test';
import assert from 'node:assert/strict';
import {rearmRelay} from './m04-rearm.mjs';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import * as Canon from '../dist/m04-layout.js?v=janus-securite-v1';
import * as L from '../dist/m04bis-layout.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
import {JANUS_CHECKPOINT,readJanusCheckpoint,writeJanusCheckpoint} from '../dist/m04bis-checkpoint.js';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
test('ten rebuilt sectors are loaded by the sole canonical chapter 4 entry',()=>{
 assert.equal(L.SEQUENCES.length,10);
 assert.equal(new Set(L.SEQUENCES.map(z=>z.id)).size,10);
 assert.match(source('niveau4.html'),/niveau4\.js/);
 assert.match(source('niveau4.js'),/m04bis-art\.js/);
 assert.doesNotMatch(source('niveau4.js'),/['"]\.\/m04-art\.js/);
 assert.notDeepEqual(L.START,Canon.START);
 assert.match(source('m04bis-art.js'),/terminal-pink\.glb/);
});
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
function setup(hero){
 const game=new ArenaGame(L.buildCollisions(),()=>.43,L.createTraversal(),hero);
 const mission=createM04Mission({game,characterId:hero});mission.start();
 const interact=id=>{const p=L.INTERACTIONS.find(i=>i.id===id);Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y});return mission.interact();};
 const clear=(keep=false)=>{game.enemies=game.enemies.filter(e=>keep&&e.guardian);mission.update();};
 const advance=sec=>{game.time+=sec;mission.update();};
 return {mission,game,interact,clear,advance};
}
test('saved badge, caserne doors and canonical enemy roster restore for both heroes with no campaign writes',()=>{
 const storage=store();storage.setItem('pink-wars-last-cleared','12');
 for(const hero of ['ghju','lylu']){
  let {mission,game,interact,clear,advance}=setup(hero);
  assert.ok(interact('poste')); assert.equal(mission.stageId,'sas');
  assert.ok(interact('scanner'));assert.equal(mission.groups().cour.alive,5);
  game.player.hp=47;game.ammo[0]=4;assert.ok(writeJanusCheckpoint(storage,hero,mission.exportCheckpoint()));
  const saved=readJanusCheckpoint(storage,hero),old=storage.getItem(JANUS_CHECKPOINT+hero);
  const retry=setup(hero);assert.ok(retry.mission.restoreCheckpoint(saved));assert.equal(retry.mission.groups().cour.alive,5);
  assert.equal(retry.game.player.hp,47);assert.equal(retry.game.ammo[0],4);
  assert.equal(storage.getItem(JANUS_CHECKPOINT+hero),old);
  assert.equal(retry.mission.restoreCheckpoint({...saved,hero:hero==='ghju'?'lylu':'ghju'}),false);
  clear();assert.equal(mission.stageId,'relais');
  for(const [rel,x,area] of [['relais-ouest',-60,'hangar'],['relais-est',55,'atelier']]){
   Object.assign(game.player,{x,z:28});mission.update();assert.equal(mission.groups()[area].alive,5);
   clear();assert.ok(interact(rel));assert.equal(mission.exportCheckpoint(),null);
   Object.assign(game.player,{x:0,z:30});advance(8);advance(12);advance(4);clear();
   assert.equal(mission.interact(),null,'cannot rearm from the courtyard');
   const p=L.INTERACTIONS.find(i=>i.id===rel);
   Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y});
   rearmRelay(mission,rel);
  }
  assert.equal(mission.stageId,'maintenance');Object.assign(game.player,{x:0,z:-45});mission.update();assert.equal(mission.guardian.shield,.12);
  for(let i=1;i<=3;i++){assert.ok(interact('stab-'+i));advance(5);advance(5);clear(true);advance(16);advance(4);clear(true);}
  assert.equal(mission.guardian.shield,1);clear();assert.equal(mission.stageId,'journal');
  assert.ok(interact('console'));assert.equal(mission.completed,true);
 }
 assert.equal(storage.getItem('pink-wars-last-cleared'),'12');
});

test('quay equipment has solid footprints and does not obstruct the inspection lane',()=>{
 const shapes=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.equal(shapes.filter(o=>o.kind==='quay-med-trolley').length,2);
 assert.equal(shapes.filter(o=>o.kind==='quay-breakers').length,2);
 assert.equal(shapes.filter(o=>o.kind==='quay-canopy-post').length,6);
 assert.equal(shapes.filter(o=>o.kind==='sas-service-partition').length,2);
 assert.equal(shapes.filter(o=>o.kind==='sas-frame-post').length,4);
 for(const z of [74,71.8,69.56,65.6,62]){
  const blocks=shapes.filter(o=>(o.y||0)<1.65 && Math.abs(z-o.z)<o.hz+.24 && Math.abs(o.x)<o.hx+.70);
  assert.deepEqual(blocks.map(o=>o.kind),[], 'clear center of sas at z='+z);
 }
 assert.equal(Canon.buildCollisions().some(o=>o.kind==='quay-med-trolley'),false);
});

test('court gantry and hangar service bay preserve relay and ramp crossings',()=>{
 const shapes=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 const g=new ArenaGame(shapes,()=>.43,L.createTraversal(),'ghju');
 const path=(x1,z1,x2,z2)=>g.blocked({x:x1,y:1.55,z:z1},{x:x2,y:1.55,z:z2});
 assert.equal(path(-13,51,-13,27.35),false);
 assert.equal(path(-13,27.35,-87.5,27.35),false);
 assert.equal(shapes.filter(o=>o.kind==='drone-service-bench').length,3);
 assert.equal(shapes.filter(o=>o.kind==='shop-spool').length,3);
 for(const encounter of ['cour','hangar','hangar2']){
  for(const u of L.ENCOUNTERS[encounter].units){
   const fixture=shapes.find(o=>['drone-service-bench','shop-spool','court-header-column','court-apron-post','court-isolation','court-pump-skid','court-return-plumbing','court-task-light'].includes(o.kind)&&Math.abs(o.x-u.x)<o.hx+.5&&Math.abs(o.z-u.z)<o.hz+.5);
   assert.equal(fixture,undefined,'enemy spawn remains open in '+encounter);
  }
 }
 for(const bench of shapes.filter(o=>o.kind==='drone-service-bench')){
  assert.equal(shapes.some(o=>o.kind==='rack'&&Math.abs(o.x-bench.x)<o.hx+bench.hx&&Math.abs(o.z-bench.z)<o.hz+bench.hz),false);
 }
 g.player.x=0;g.player.z=47;g.player.grounded=true;
 g.nextWave=Infinity;g.toSpawn=0;
 for(let i=0;i<800&&g.player.z>34;i++)g.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
 assert.ok(g.player.z<=34,'south ramp remains walkable');
 assert.ok(Math.abs(g.player.elevation-4.5)<.2,'ramp reaches the existing deck');
 const west=new ArenaGame(shapes,()=>.43,L.createTraversal(),'lylu');
 west.nextWave=Infinity;west.toSpawn=0;
 Object.assign(west.player,{x:-13,z:27.35,elevation:0,grounded:true});
 for(let i=0;i<3300&&west.player.x>-87.5;i++)west.step(1/60,{x:-1,z:0,yaw:0,moveYaw:0});
 assert.ok(west.player.x<=-87.5,'walk from courtyard through the west entrance to the relay');
});

test('server service lanes reach the east switch, document and reinforcement positions',()=>{
 const shapes=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 const fixtures=shapes.filter(o=>['server-aisle','server-workstation','relay-transformer'].includes(o.kind));
 assert.equal(fixtures.filter(o=>o.kind==='server-aisle').length,4);
 for(const encounter of ['atelier','atelier2']){
  for(const u of L.ENCOUNTERS[encounter].units){
   assert.ok(!fixtures.some(o=>Math.abs(o.x-u.x)<o.hx+.56&&Math.abs(o.z-u.z)<o.hz+.56),encounter+' spawn must be clear');
  }
 }
 const walk=(x,z,axis,target)=>{
  const g=new ArenaGame(shapes,()=>.43,L.createTraversal(),'lylu');
  g.nextWave=Infinity;g.toSpawn=0;
  Object.assign(g.player,{x,z,elevation:0,grounded:true});
  for(let i=0;i<1800&&g.player[axis]<target;i++)g.step(1/60,{x:axis==='x'?1:0,z:axis==='z'?1:0,yaw:0,moveYaw:0});
  assert.ok(g.player[axis]>=target,'accessible route ended at '+g.player[axis]);
 };
 walk(52,6,'z',27.15);
 walk(58,28,'x',89.65);
 const paper=L.INTERACTIONS.find(i=>i.id==='doc-serveur');
 assert.equal(Math.hypot(paper.x-60,paper.z-6),0);
});

test('maintenance passage, reactor perimeter and stabilizer approaches stay traversable',()=>{
 const shapes=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.equal(shapes.filter(o=>o.kind==='north-coolant-main').length,1);
 assert.equal(shapes.filter(o=>o.kind==='ring-electrical-bay').length,2);
 for(const hero of ['ghju','lylu']){
  const g=new ArenaGame(shapes,()=>.43,L.createTraversal(),hero);
  g.toSpawn=0;g.nextWave=Infinity;
  Object.assign(g.player,{x:0,z:-28,elevation:0,grounded:true});
  for(let i=0;i<800&&g.player.z>-50.7;i++)g.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  assert.ok(g.player.z<=-50.7,'north flow crosses both doors: '+g.player.z);
  for(const key of ['stab-1','stab-2']){
   const station=L.INTERACTIONS.find(i=>i.id===key);
   assert.equal(g.blocked({x:station.x,y:1.55,z:station.z+3.0},{x:station.x,y:1.55,z:station.z}),false);
  }
  assert.equal(g.blocked({x:7.7,y:1.55,z:-48},{x:7.7,y:1.55,z:-72}),false,'east branch alongside containment remains clear');
 }
 const props=shapes.filter(o=>['ring-electrical-bay','ring-liquid-exchanger','ring-back-pier'].includes(o.kind));
 for(const k of ['anneau','gardien','stab1','stab2','stab3']){
  for(const u of L.ENCOUNTERS[k].units)assert.ok(!props.some(o=>Math.abs(o.x-u.x)<o.hx+.52&&Math.abs(o.z-u.z)<o.hz+.52),k+' spawn must be clear');
 }
});

test('gantry ramp and archive circulation remain open around the new framing',()=>{
 const shapes=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.equal(shapes.filter(o=>o.kind==='gantry-frame-post').length,4);
 assert.equal(shapes.filter(o=>o.kind==='archive-back-panel').length,2);
 const spot=L.INTERACTIONS.find(i=>i.id==='console'),guard=L.ENCOUNTERS.gardien.units[0];
 for(const fixture of shapes.filter(o=>['gantry-frame-post','archive-seat','archive-back-panel','archive-spares'].includes(o.kind))){
  for(const u of [spot,guard])assert.ok(Math.abs(fixture.x-u.x)>fixture.hx+.56||Math.abs(fixture.z-u.z)>fixture.hz+.56);
 }
 for(const hero of ['ghju','lylu']){
  const g=new ArenaGame(shapes,()=>.43,L.createTraversal(),hero);
  g.toSpawn=0;g.nextWave=Infinity;
  Object.assign(g.player,{x:34,z:-92.35,elevation:0,grounded:true});
  for(let i=0;i<1900&&g.player.x>2.45;i++)g.step(1/60,{x:-1,z:0,yaw:0,moveYaw:0});
  assert.ok(g.player.x<=2.45&&Math.abs(g.player.elevation-6)<.2,'ramp up to gantry stabilizer: '+[g.player.x,g.player.elevation]);
  const from={x:0,y:1.55,z:-73.2},front={x:spot.x,y:1.55,z:spot.z+.12};
  assert.equal(g.blocked(from,front),false,'archive console stays reachable from front');
  assert.equal(g.blocked({x:6.5,y:1.55,z:-83},{x:6.5,y:1.55,z:-75}),false,'side passage stays open');
 }
});
