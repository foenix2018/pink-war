import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {buildCollisions,createTraversal,roomAt,INTERACTIONS} from '../dist/ligne9-layout.js';
import {M05_CONTACT_SECONDS,createM05ContactRoute} from '../dist/m05-contact-route.js';
import {JANUS_ARCHIVE_FIXINGS,makeJanusCoolant,finishJanusChamber} from '../dist/m05-janus-chamber.js';
import {makeDefender} from '../dist/campaign-defenders.js';

test('3 pipes in one instance batch and archive terminals wall-mounted in their original interaction range',()=>{
 const scene=new T.Scene(),M={rust:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()};
 const a=makeJanusCoolant(T,scene,M,{low:true});
 assert.equal(a.stats.pipes,3);assert.equal(a.stats.pipeBatches,1);assert.equal(a.stats.couplings,15);
 assert.equal(a.group.children[0].count,3);assert.equal(a.fixtures.length,9);
 assert.equal(finishJanusChamber(new Proxy({},{get:(_,k)=>k}),{floorRect(){},piece(){}},a.fixtures).length,10);
 for(const [id,p] of Object.entries(JANUS_ARCHIVE_FIXINGS)){
  const it=INTERACTIONS.find(i=>i.id===id);
  assert.equal(roomAt(p.x,p.z),'chambre');
  const z=p.z-Math.cos(p.yaw)*.016;
  assert.ok(buildCollisions().some(o=>o.kind==='wall'&&Math.abs(z-o.z)<=o.hz+.006&&Math.abs(p.x-o.x)<o.hx));
  assert.ok(Math.hypot(p.x-it.x,p.z-it.z)<it.radius+.1);
 }
});
test('Sector route aligns with doorway, respects a closed lock and does not invade the refuge',()=>{
 const route=createM05ContactRoute(),game={obstacles:buildCollisions()},e={x:-71,z:70},target={x:-35,z:75};
 assert.equal(route(game,e,target),false);
 game.obstacles=buildCollisions({open:['ecluse'],drained:['voie']});
 assert.deepEqual(route(game,e,target),{x:-63.3,z:72});
 assert.deepEqual(route(game,{x:-62.9,z:72},target),{x:-60.78,z:72});
 assert.deepEqual(route(game,{x:-45,z:72},target),{x:-41.3,z:72});
 assert.equal(route(game,{x:84,z:14},{x:90,z:14}),false);
});
test('Robot crosses two sectors when alerted, holds last seen point while hidden, then gives up',()=>{
 const g=new ArenaGame(buildCollisions({open:['ecluse'],drained:['voie']}),()=>.53,createTraversal(),'ghju');
 g.configureWeaponAccess({mode:'campaign',level:5});g.contactPath=createM05ContactRoute();g.contactMemory=M05_CONTACT_SECONDS;
 g.nextWave=Infinity;g.invulnerable=1e6;g.wave=5;g.spawned=0;
 g.activePortals=[{id:1,x:-67,z:72,yaw:0,openedAt:0}];g.toSpawn=1;g.spawnEnemy();g.toSpawn=0;
 const e=g.enemies[0];assert(e);
 Object.assign(e,{x:-67,z:72,yaw:-Math.PI/2,form:'stalker',ranged:false,awareness:'search',
  lastSeenAt:0,lastKnownX:-36,lastKnownZ:72,lastKnownHeight:0,alertedUntil:18,speed:5.0});
 Object.assign(g.player,{x:-36,z:72,elevation:0});
 for(let i=0;i<320;i++)g.stepActive(.033,{});
 assert.equal(roomAt(e.x,e.z),'chambre');
 const remembered={x:e.lastKnownX,z:e.lastKnownZ};
 g.blockedByShot=()=>true;
 Object.assign(g.player,{x:15,z:89,elevation:0,crouched:true});
 for(let i=0;i<240;i++)g.stepActive(.033,{});
 assert.equal(e.awareness,'search');assert.deepEqual({x:e.lastKnownX,z:e.lastKnownZ},remembered);
 for(let i=0;i<410;i++)g.stepActive(.033,{});
 assert.equal(e.awareness,'patrol');
});
test('Human pursuit uses only observed contacts and loses interest after prolonged hiding',()=>{
 const d=makeDefender({post:{id:'test',x:0,y:0,z:0,yaw:0},route:[]},{notice:.1,aim:1,rest:1,memory:18,speed:1});
 let visible=true;const observed={x:11,z:0},hidden={x:100,z:12};
 let last;
 const cycle=player=>d.step(.1,{active:true,visible,player,walkable:()=>true,pursuit:(e,p)=>{last=p;return p;}});
 for(let i=0;i<15;i++)cycle(observed);
 assert(d.snapshot().x>1);visible=false;
 for(let i=0;i<50;i++)cycle(hidden);
 assert.deepEqual(last,observed);assert.equal(d.snapshot().phase,'recherche');
 for(let i=0;i<345;i++)cycle(hidden);
 assert.notEqual(d.snapshot().phase,'recherche');assert(d.snapshot().x<.6);
});
