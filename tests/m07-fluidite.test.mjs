import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m07-layout.js';
import {createM07Mission} from '../dist/m07-mission.js';
import {M07_ENTRY_SENSORS,M07_SENSOR_DELAY} from '../dist/m07-entry-sensor-plan.js';
import {VEILLE_PANEL_ID} from '../dist/m07-veille-barrier-plan.js';
import {rasterizeCampaignGround} from '../dist/campaign-encounter-performance.js';

test('forest raster matches the stock AI grid with the real rocks, vegetation, cave and VEILLE access',()=>{
 const t=L.createTraversal(),game=new ArenaGame([],()=>.4,t),raw=L.buildCollisions();
 for(const colliders of [raw,raw.filter(o=>o.id!==VEILLE_PANEL_ID)]){
  game.replaceObstacles(colliders);
  assert.deepEqual(rasterizeCampaignGround(game.obstacles),game.navigation.solid);
 }
});

export function exerciseForest(create=createM07Mission,fast=true,hero='ghju'){
 const base=L.buildCollisions(),extra={id:'qa-clinic-leaf',kind:'door',x:13,z:-72,hx:.12,hz:2,y:0,height:3};
 const traversal=L.createTraversal();if(fast)traversal.navigation={rasterizeSolid:rasterizeCampaignGround};
 const game=new ArenaGame(base,()=>.4,traversal,hero);game.configureWeaponAccess({mode:'campaign',level:7});game.campaignArrivalPolicy=true;
 const log=[],times=[];const replace=game.replaceObstacles.bind(game);
 game.replaceObstacles=colliders=>{const t=performance.now();replace(colliders);times.push(performance.now()-t);};
 const mission=create({game,characterId:hero,baseCollisions:base,extraObstacles:[extra],hooks:{entrySensor:id=>log.push(id)}});
 mission.start();
 const s=M07_ENTRY_SENSORS[0];
 Object.assign(game.player,{x:s.x,z:s.z,elevation:L.walkHeight(s.x,s.z),grounded:true});
 game.time=.1;mission.update();
 assert.equal(mission.stageId,'sousbois');assert.equal(mission.entrySensor,s.id);
 game.time+=M07_SENSOR_DELAY-.01;mission.update();
 assert.deepEqual(mission.pending,['sousbois']);assert.equal(mission.groups().sousbois,undefined);
 game.time+=.02;mission.update();assert.equal(mission.groups().sousbois.deployed,L.ENCOUNTERS.sousbois.units.length);
 for(const other of M07_ENTRY_SENSORS.slice(1)){
  Object.assign(game.player,{x:other.x,z:other.z,elevation:L.walkHeight(other.x,other.z),grounded:true});game.time+=.1;mission.update();
 }
 assert.deepEqual(log,[null,s.id]);assert.ok(game.enemies.filter(e=>e.mission==='sousbois').every(e=>e.arrivalPending&&!e.arrivalVisible));
 assert.ok(game.obstacles.some(b=>b.id===VEILLE_PANEL_ID));
 times.length=0;assert.equal(mission.breachVeille('punch'),true);assert.equal(times.length,1);const opening=times[0];
 assert.ok(!game.obstacles.some(o=>o.id===VEILLE_PANEL_ID));assert.ok(game.obstacles.includes(extra));
 assert.equal(mission.breachVeille('punch'),false);assert.equal(times.length,1);
 mission.restoreCheckpoint();assert.ok(game.obstacles.includes(extra));assert.ok(!game.obstacles.some(o=>o.id===VEILLE_PANEL_ID));
 mission.start();assert.ok(game.obstacles.some(o=>o.id===VEILLE_PANEL_ID));assert.ok(game.obstacles.includes(extra));
 return opening;
}
test('the first grounded sensor launches one wave at the authored delay; the optional passage and checkpoint preserve unrelated blockers',()=>{
 for(const hero of ['ghju','lylu'])exerciseForest(createM07Mission,true,hero);
});
