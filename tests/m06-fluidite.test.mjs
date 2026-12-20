import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m06-layout.js';
import {createM06Mission} from '../dist/m06-mission.js';
import {rasterizeCampaignGround} from '../dist/campaign-encounter-performance.js';

test('foundry grid is exact for all eight door states, including the overhead ramp and fence footprints',()=>{
 const game=new ArenaGame([],()=>.4,L.createTraversal());
 for(let flags=0;flags<8;flags++){
  const open=L.DOORS.filter((_,i)=>flags&(1<<i)).map(d=>d.id);
  game.replaceObstacles(L.buildCollisions({open}));
  assert.deepEqual(rasterizeCampaignGround(game.obstacles),game.navigation.solid,`open ${open}`);
 }
});

export function exerciseFoundry(create=createM06Mission,{hero='ghju',fast=true}={}){
 const traversal=L.createTraversal();if(fast)traversal.navigation={rasterizeSolid:rasterizeCampaignGround};
 const baseCollisions=L.buildCollisions();
 const baseSnapshot=JSON.stringify(baseCollisions);
 const game=new ArenaGame(baseCollisions,()=>.4,traversal,hero);
 game.configureWeaponAccess({mode:'campaign',level:6});game.campaignArrivalPolicy=true;
 const events=[],updates=[];
 const old=game.replaceObstacles.bind(game);
 game.replaceObstacles=colliders=>{const t=performance.now();old(colliders);updates.push({ms:performance.now()-t,doors:colliders.filter(b=>b.door).map(b=>b.door)});};
 const mission=create({game,characterId:hero,baseCollisions,hooks:{setDoor:(id,on)=>events.push(['door',id,on]),setLine:on=>events.push(['line',on]),setCircuit:ids=>events.push(['circuit',ids.slice()]),read:id=>events.push(['read',id])}});
 const step=(seconds=.05)=>{game.time+=seconds;mission.update();};
 const go=(x,z)=>{Object.assign(game.player,{x,z,elevation:traversal.height(x,z)});step();};
 const use=id=>{const it=L.INTERACTIONS.find(v=>v.id===id);Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y||0});assert.equal(mission.interact()?.id,id);};
 const closeHold=id=>step(L.HOLDS[id]+.05);
 const clear=()=>{game.enemies=[];step();};
 mission.start();updates.length=0;go(-52,70);clear();use('cle');use('commande');
 assert.ok(game.obstacles.some(b=>b.door==='portail'));closeHold('commande');
 assert.ok(!game.obstacles.some(b=>b.door==='portail'));
 const first=updates.splice(0);go(12,48);clear();use('varenne');go(70,23);clear();
 for(const id of ['disj-1','disj-2','disj-3']){use(id);closeHold(id);clear();}
 assert.ok(events.some(e=>e[0]==='line'&&e[1]===false));
 assert.ok(game.obstacles.some(b=>b.door==='coeur'));use('kim');
 const second=updates.splice(0);
 go(12,-52);assert.equal(mission.groups().n08.deployed,L.ENCOUNTERS.n08.units.length);
 assert.equal(mission.groups().escorte.deployed,L.ENCOUNTERS.escorte.units.length);
 const target=game.enemies.find(e=>e.n08),hp=target.hp;
 target.hp=hp*.45;step();assert.ok(mission.pending.includes('renfort'));
 step(3.21);assert.equal(mission.groups().renfort.deployed,L.ENCOUNTERS.renfort.units.length);
 clear();use('noyau');const third=updates.splice(0);use('nox');go(-75,-65);closeHold('evac');
 assert.ok(mission.completed);
 assert.equal(JSON.stringify(baseCollisions),baseSnapshot);
 return {mission,game,first,second,third};
}

test('the foundry opens each real gate once and preserves the foundry circuits, N-08 encounter and exit',()=>{
 for(const hero of ['ghju','lylu']){
  const {mission,game,first,second,third}=exerciseFoundry(createM06Mission,{hero});
  assert.deepEqual(first.map(o=>o.doors),[['coeur','quai']]);
  assert.deepEqual(second.map(o=>o.doors),[['quai']]);
  assert.deepEqual(third.map(o=>o.doors),[[]]);
  assert.deepEqual(mission.collisions,L.buildCollisions({open:mission.opened}));
  mission.start();
  assert.ok(game.obstacles.some(o=>o.door==='portail'));
  assert.ok(game.obstacles.some(o=>o.door==='coeur'));
 }
});
