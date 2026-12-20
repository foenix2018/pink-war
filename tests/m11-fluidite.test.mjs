import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {visibleCampaignEnemies} from '../dist/campaign-arrivals.js';
import {FLOOR_ALERTS,FLOOR_ALERT_DELAY} from '../dist/campaign-floor-alert.js';
import * as L from '../dist/m11-layout.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {createM11Mission} from '../dist/m11-mission.js';

test('Vesper preserves the exact original grid on the gorge, stairs and bridges',()=>{
 const t=L.createTraversal(),game=new ArenaGame([],()=>.4,t),raster=makeGardenNavigationRaster(t.navigation.surface);
 game.replaceObstacles(L.buildCollisions());
 assert.deepEqual(raster(game.obstacles,t.navigation),game.navigation.solid);
 assert.equal(game.navigation.solid[0],1);
});

export function vesperRun(create=createM11Mission,fast=true,hero='ghju'){
 const t=L.createTraversal();if(fast)t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const game=new ArenaGame(L.buildCollisions(),()=>.4,t,hero);game.campaignArrivalPolicy=true;
 const rebuilds=[],signals=[],lines=[],storageData=new Map(),replace=game.replaceObstacles.bind(game);
 const storage={getItem:k=>storageData.get(k),setItem:(k,v)=>storageData.set(k,v),removeItem:k=>storageData.delete(k)};
 game.replaceObstacles=list=>{const t=performance.now();replace(list);rebuilds.push(performance.now()-t);};
 const mission=create({game,characterId:hero,storage,hooks:{floorSensor:id=>signals.push(id),setLine:on=>lines.push(on)}});
 const go=p=>Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y??t.height(p.x,p.z),grounded:true});
 const it=id=>L.INTERACTIONS.find(i=>i.id===id);
 const resume=id=>{const i=L.INTERACTIONS.findIndex(x=>x.id===id);storage.setItem('pink-wars-m11-checkpoint-v1-'+hero,JSON.stringify({version:1,stage:i,done:L.INTERACTIONS.slice(0,i).map(v=>v.id)}));mission.start({resume:true});};
 resume('surveillance');assert.equal(mission.stageId,'surveillance');
 assert.equal(visibleCampaignEnemies(game).filter(e=>e.m11Group==='ronde-vigie-hors-tension').length,1);
 const p=FLOOR_ALERTS[11].points[0];game.time=10;go(p);mission.update();
 assert.equal(mission.floorSensor,p.id);assert.equal(signals.at(-1),p.id);
 game.time+=FLOOR_ALERT_DELAY-.01;mission.update();
 assert.ok(!mission.groups().surveillance);
 game.time+=.02;mission.update();
 assert.equal(mission.groups().surveillance.deployed,L.ENCOUNTERS.surveillance.length);
 assert.equal(visibleCampaignEnemies(game).filter(e=>e.m11Group==='surveillance').length,0);
 game.enemies=[];go(it('surveillance'));rebuilds.length=0;
 assert.equal(mission.interact()?.id,'surveillance');assert.equal(mission.hasPowerCut,true);assert.equal(mission.stageId,'barrage');assert.equal(lines.at(-1),true);
 const blackout=rebuilds.splice(0);
 resume('vannes');game.time=20;go(it('vannes'));mission.update();game.enemies=[];
 assert.equal(mission.interact()?.id,'vannes');assert.ok(mission.hold.remaining>0);
 rebuilds.length=0;game.time+=L.HOLDS.vannes+.05;mission.update();
 assert.equal(mission.stageId,'contre-attaque');assert.equal(lines.at(-1),false);
 const valves=rebuilds.splice(0);
 mission.restoreCheckpoint();assert.equal(mission.stageId,'contre-attaque');assert.equal(lines.at(-1),false);
 return {blackout,valves};
}
test('surveillance still alerts in 1.15 seconds, the patrol is present, and valves still change their visuals',()=>{
 for(const id of ['ghju','lylu']){
  const {blackout,valves}=vesperRun(createM11Mission,true,id);
  assert.deepEqual([blackout.length,valves.length],[0,0]);
 }
});
