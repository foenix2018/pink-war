import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {visibleCampaignEnemies} from '../dist/campaign-arrivals.js';
import * as L from '../dist/m10-layout.js';
import {BASTION_ARENA} from '../dist/m10-bastion-arena.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {createM10Mission} from '../dist/m10-mission.js';

test('HELIX keeps the exact occupied cells on steps, high bridges and the ravine, in all mission door states',()=>{
 const t=L.createTraversal(),game=new ArenaGame([],()=>.4,t),raster=makeGardenNavigationRaster(t.navigation.surface);
 const base=['access','security','laboratoires','archives','evacuation'],airlock=BASTION_ARENA.door.id;
 for(const open of [[],base.slice(0,1),base.slice(0,3),base.slice(0,4),base,[...base,airlock]]){
  game.replaceObstacles(L.buildCollisions({open}));
  assert.deepEqual(raster(game.obstacles,t.navigation),game.navigation.solid);
 }
 assert.equal(game.navigation.solid[0],1);
});

export function helixRun(create=createM10Mission,fast=true,hero='ghju'){
 const t=L.createTraversal();if(fast)t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const game=new ArenaGame(L.buildCollisions(),()=>.4,t,hero);game.campaignArrivalPolicy=true;
 const rebuilds=[],doors=new Map(),storageData=new Map(),replace=game.replaceObstacles.bind(game);
 const storage={getItem:k=>storageData.get(k),setItem:(k,v)=>storageData.set(k,v),removeItem:k=>storageData.delete(k)};
 game.replaceObstacles=list=>{const t=performance.now();replace(list);rebuilds.push(performance.now()-t);};
 const mission=create({game,characterId:hero,storage,hooks:{setDoor:(id,on)=>doors.set(id,on)}});
 const go=p=>Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y??t.height(p.x,p.z),grounded:true});
 const it=id=>L.INTERACTIONS[L.STAGE_INDEX[id]];
 const blocked=id=>game.obstacles.some(b=>b.doorId===id);
 mission.start();assert.ok(blocked('access'));rebuilds.length=0;go(it('access'));
 assert.equal(mission.interact()?.id,'access');assert.ok(!blocked('access'));assert.equal(doors.get('access'),true);
 const gate=rebuilds.splice(0);game.time=1;go(it('esplanade'));mission.update();assert.equal(mission.groups().esplanade.deployed,6);
 assert.equal(visibleCampaignEnemies(game).filter(e=>e.m10Group==='esplanade').length,0);
 game.enemies=[];assert.equal(mission.interact()?.id,'esplanade');
 const site=rebuilds.splice(0);
 const index=L.STAGE_INDEX.extraction,airlock=BASTION_ARENA.door.id;
 storage.setItem('pink-wars-m10-checkpoint-v1-'+hero,JSON.stringify({version:1,stage:index,done:L.INTERACTIONS.slice(0,index).map(v=>v.id)}));
 mission.start({resume:true});assert.ok(!blocked(airlock));assert.ok(!blocked('evacuation'));
 rebuilds.length=0;go(BASTION_ARENA.retry);mission.update();
 assert.ok(blocked(airlock));assert.equal(doors.get(airlock),false);
 const boss=game.enemies.find(e=>e.bastionRx);assert.ok(boss);assert.equal(mission.groups().extraction.deployed,1);
 const closing=rebuilds.splice(0);boss.hp=0;mission.update();
 assert.equal(mission.bossDefeated,true);assert.ok(!blocked(airlock));assert.equal(doors.get(airlock),true);
 const reopening=rebuilds.splice(0);
 mission.restoreCheckpoint();assert.deepEqual([game.player.x,game.player.z],[BASTION_ARENA.returnPoint.x,BASTION_ARENA.returnPoint.z]);assert.ok(!blocked(airlock));
 return {gate,site,closing,reopening};
}
test('entering and clearing BASTION-RX retains the physical lock and exit; regular advance avoids redundant rebuilding',()=>{
 for(const id of ['ghju','lylu']){
  const {gate,site,closing,reopening}=helixRun(createM10Mission,true,id);
  assert.deepEqual([gate.length,site.length,closing.length,reopening.length],[1,0,1,1]);
 }
});
