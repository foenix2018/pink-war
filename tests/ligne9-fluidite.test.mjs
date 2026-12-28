import {VALVE_SECONDS} from '../dist/m05-pweis.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/ligne9-layout.js';
import {createLigne9Mission,HOLDS} from '../dist/ligne9-mission.js';
import {rasterizeCampaignGround} from '../dist/campaign-encounter-performance.js';

test('Ligne 9 ground grids are identical with water, stairs, open sluice and restored gate',()=>{
 const game=new ArenaGame([],()=>.4,L.createTraversal());
 for(const open of [[],['service'],['service','rideau','galerie'],L.DOORS.map(d=>d.id)])for(const drained of [[],['tunnel'],['tunnel','voie']]){
  game.replaceObstacles(L.buildCollisions({open,drained}));
  assert.deepEqual(rasterizeCampaignGround(game.obstacles),game.navigation.solid);
  for(const stair of game.stairNavigation)assert.deepEqual(rasterizeCampaignGround(stair.obstacles),stair.solid);
 }
});

export function exerciseLigne9(create=createLigne9Mission,{hero='lylu',fast=true}={}){
 const traversal=L.createTraversal();
 if(fast)traversal.navigation={rasterizeSolid:rasterizeCampaignGround};
 const game=new ArenaGame(L.buildCollisions(),()=>.4,traversal,hero);
 game.configureWeaponAccess({mode:'campaign',level:5});game.campaignArrivalPolicy=true;
 const events=[],updates=[];
 const old=game.replaceObstacles.bind(game);
 game.replaceObstacles=colliders=>{const t=performance.now();old(colliders);updates.push({ms:performance.now()-t,sluice:colliders.some(b=>b.door==='ecluse'),water:colliders.some(b=>b.water==='voie')});};
 const mission=create({game,characterId:hero,hooks:{setDoor:(id,on)=>events.push(['door',id,on]),setWater:(id,state)=>events.push(['water',id,state])}});
 const room=id=>{const r=L.ROOMS.find(v=>v.id===id);Object.assign(game.player,{x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2,elevation:0});mission.update();};
 const use=id=>{const it=L.INTERACTIONS.find(v=>v.id===id);Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y});assert.equal(mission.interact()?.id,id);};
 const step=seconds=>{game.time+=seconds;mission.update();};
 mission.start();game.enemies=[];
 use('tableau');room('halles');use('relais-ouest');use('relais-est');room('quai');
 use('pompe-a');step(HOLDS.pompeA+.01);assert.ok(mission.drained.includes('tunnel'));
 room('pompes');for(let i=1;i<=3;i++){use('vanne-'+i);step(VALVE_SECONDS+.01);}
 use('pupitre-p9');step(HOLDS.pompes+.01);assert.ok(mission.opened.includes('galerie'));
 use('ecluse');
 assert.ok(game.obstacles.some(b=>b.door==='ecluse')&&game.obstacles.some(b=>b.water==='voie'));
 step(HOLDS.ecluse-.2);assert.ok(game.obstacles.some(b=>b.door==='ecluse'));
 events.length=updates.length=0;step(.25);
 return {mission,game,updates,events};
}

test('draining the sluice commits the door and the water together, preserving all other blockers and feedback',()=>{
 for(const hero of ['ghju','lylu']){
  const {mission,game,updates,events}=exerciseLigne9(createLigne9Mission,{hero});
  assert.equal(updates.length,1);
  assert.deepEqual(updates.map(({sluice,water})=>({sluice,water})),[{sluice:false,water:false}]);
  assert.deepEqual(events,[['door','ecluse',true],['water','voie','drained']]);
  assert.equal(mission.stage,L.STAGE_INDEX.voie);
  assert.deepEqual(mission.collisions,L.buildCollisions({open:mission.opened,drained:mission.drained}));
  mission.restoreCheckpoint();assert.equal(mission.stage,L.STAGE_INDEX.voie);
  assert.ok(!game.obstacles.some(b=>b.door==='ecluse'||b.water==='voie'));
  assert.ok(game.obstacles.some(b=>b.water==='bassin'));
  mission.start();assert.ok(game.obstacles.some(b=>b.door==='ecluse')&&game.obstacles.some(b=>b.water==='voie'));
 }
});
