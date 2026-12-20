import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m09-layout.js';
import {createM09Mission} from '../dist/m09-mission.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {REUNION_IMPACT,REUNION_DURATION} from '../dist/m09-reunion-rules.js';

test('height-aware garden masks are identical before and after the access gate and the reunion glazing',()=>{
 const t=L.createTraversal(),game=new ArenaGame([],()=>.4,t),raster=makeGardenNavigationRaster(t.navigation.surface);
 for(const open of [[],['access']])for(const reunionBroken of [false,true]){
  const raw=L.buildCollisions({open,reunionBroken});
  game.replaceObstacles(raw);
  assert.deepEqual(raster(game.obstacles,t.navigation),game.navigation.solid);
 }
 assert.equal(game.navigation.solid[0],1,'ravine remains unwalkable to the navigation grid');
});

export function gardenRun(create=createM09Mission,fast=true,hero='ghju'){
 const base=L.buildCollisions(),t=L.createTraversal();
 if(fast)t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const game=new ArenaGame(base,()=>.4,t,hero);game.campaignArrivalPolicy=true;
 const log=[],mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
 const old=game.replaceObstacles.bind(game);
 game.replaceObstacles=list=>{const start=performance.now();old(list);log.push(performance.now()-start);};
 const mission=create({game,characterId:hero,storage,baseCollisions:base});
 const go=i=>{const p=L.INTERACTIONS[i];Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y,grounded:true});};
 mission.start();log.length=0;go(0);
 assert.equal(mission.interact()?.id,'access');assert.equal(mission.stageId,'research');
 assert.ok(!game.obstacles.some(b=>b.doorId==='access'));
 const gate=log.splice(0);
 go(1);mission.update(.02);assert.ok(mission.groups().research.deployed>0);game.enemies=[];
 assert.equal(mission.interact()?.id,'research');assert.equal(mission.stageId,'pavilion');
 const regular=log.splice(0);
 const index=L.STAGE_INDEX.meeting;
 storage.setItem('pink-wars-m09-checkpoint-v1-'+hero,JSON.stringify({version:1,stage:index,done:L.INTERACTIONS.slice(0,index).map(v=>v.id),breached:false}));
 mission.start({resume:true});assert.equal(mission.stageId,'meeting');
 log.length=0;go(index);assert.equal(mission.interact()?.id,'meeting');
 mission.update(REUNION_IMPACT+.001);
 assert.equal(mission.reunionBroken,true);
 const impact=log.splice(0);
 mission.update(REUNION_DURATION+.01);assert.equal(mission.reunion.phase,'combat');
 assert.ok(mission.groups().meeting.deployed>=1);
 const fight=log.splice(0);
 return{gate,regular,impact,fight};
}
test('only actual changes to the garden geometry rebuild it; the reunion still launches the real brute',()=>{
 for(const hero of ['ghju','lylu']){
  const {gate,regular,impact,fight}=gardenRun(createM09Mission,true,hero);
  assert.equal(gate.length,1);assert.equal(regular.length,0);assert.equal(impact.length,1);assert.equal(fight.length,0);
 }
});
