import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {visibleCampaignEnemies} from '../dist/campaign-arrivals.js';
import * as L from '../dist/m14-layout.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {createM14Mission} from '../dist/m14-mission.js';

test('the tower raster preserves every original occupied cell, including the elevated landings',()=>{
 const t=L.createTraversal(),game=new ArenaGame([],()=>.4,t),raster=makeGardenNavigationRaster(t.navigation.surface);
 game.replaceObstacles(L.buildCollisions());
 assert.deepEqual(raster(game.obstacles,t.navigation),game.navigation.solid);
 assert.equal(game.navigation.solid[0],1);
});

export function towerRun(create=createM14Mission,fast=true,hero='ghju',campaign=true){
 const t=L.createTraversal();if(fast)t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const game=new ArenaGame(L.buildCollisions(),()=>.4,t,hero);game.campaignArrivalPolicy=true;
 const rebuilds=[],line=[],storageData=new Map(),replace=game.replaceObstacles.bind(game);
 const storage={getItem:k=>storageData.get(k),setItem:(k,v)=>storageData.set(k,v),removeItem:k=>storageData.delete(k)};
 game.replaceObstacles=list=>{const t=performance.now();replace(list);rebuilds.push(performance.now()-t);};
 const mission=create({game,characterId:hero,campaign,storage,hooks:{setLine:on=>line.push(on)}});
 const go=p=>Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y??t.height(p.x,p.z),grounded:true});
 const it=id=>L.INTERACTIONS.find(i=>i.id===id);
 const resume=id=>{const i=L.INTERACTIONS.findIndex(x=>x.id===id);storage.setItem((campaign?'pink-wars-m14-checkpoint-v1-':'pink-wars-preview-m14-checkpoint-v1-')+hero,JSON.stringify({version:1,stage:i,done:L.INTERACTIONS.slice(0,i).map(v=>v.id)}));mission.start({resume:true});};
 resume('lift');assert.equal(line.at(-1),true);assert.equal(mission.stageId,'lift');game.time=10;
 go(it('lift'));assert.equal(mission.interact()?.id,'lift');assert.equal(game.player.elevation,44);
 game.time+=L.HOLDS.lift-.01;mission.update();assert.equal(mission.stageId,'lift');
 const nav=game.navigation;nav.refreshAt=1234;nav.goal=42;
 rebuilds.length=0;game.time+=.02;mission.update();assert.equal(mission.stageId,'arrival');assert.equal(game.player.elevation,68);
 assert.equal(game.navigation.refreshAt,-1);assert.equal(game.navigation.goal,-1);if(fast)assert.equal(game.navigation,nav);
 assert.deepEqual([game.player.x,game.player.z],[it('arrival').x,it('arrival').z]);
 const lift=rebuilds.splice(0);mission.restoreCheckpoint();
 assert.equal(game.player.elevation,68);
 resume('disrupt');game.time=20;go(it('disrupt'));mission.update();game.enemies=[];
 assert.equal(mission.interact()?.id,'disrupt');const started=game.time;
 game.time=started+L.HOLDS.disrupt*.40-.01;mission.update();assert.equal(mission.groups().disrupt.alive,0);
 game.time+=.02;mission.update();assert.ok(mission.groups().disrupt.alive>0);
 assert.equal(visibleCampaignEnemies(game).filter(e=>e.m14Group==='disrupt').length,0);
 game.enemies=[];rebuilds.length=0;game.time=started+L.HOLDS.disrupt+.01;mission.update();
 assert.equal(mission.stageId,'arena');assert.equal(line.at(-1),false);
 const disrupt=rebuilds.splice(0);mission.restoreCheckpoint();assert.equal(line.at(-1),false);
 return {lift,disrupt};
}
test('the lift still connects 44–68 m and CONVERGENCE still deploys its timed wave in campaign and aerial',()=>{
 for(const [id,campaign] of [['ghju',true],['lylu',false]]){
  const {lift,disrupt}=towerRun(createM14Mission,true,id,campaign);
  assert.deepEqual([lift.length,disrupt.length],[0,0]);
 }
});
