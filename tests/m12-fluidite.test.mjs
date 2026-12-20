import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m12-layout.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {createM12Mission} from '../dist/m12-mission.js';
import {TRANSPORT_TIMING} from '../dist/m12-renforts.js';

test('AEGIS navigation stays identical with and without civilian vans',()=>{
 const t=L.createTraversal(),game=new ArenaGame([],()=>.4,t),raster=makeGardenNavigationRaster(t.navigation.surface);
 for(const civilVans of [true,false]){
  game.replaceObstacles(L.buildCollisions({civilVans}));
  assert.deepEqual(raster(game.obstacles,t.navigation),game.navigation.solid);
 }
 assert.equal(game.navigation.solid[0],1);
});

export function aegisRun(create=createM12Mission,fast=true,hero='ghju',civilVans=true){
 const t=L.createTraversal();if(fast)t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const game=new ArenaGame(L.buildCollisions({civilVans}),()=>.4,t,hero);game.campaignArrivalPolicy=true;
 const rebuilds=[],line=[],flights=[],storageData=new Map(),replace=game.replaceObstacles.bind(game);
 const storage={getItem:k=>storageData.get(k),setItem:(k,v)=>storageData.set(k,v),removeItem:k=>storageData.delete(k)};
 game.replaceObstacles=list=>{const t=performance.now();replace(list);rebuilds.push(performance.now()-t);};
 const mission=create({game,characterId:hero,civilVans,storage,hooks:{setLine:on=>line.push(on),transport:flight=>flights.push(flight)}});
 const go=p=>Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y??t.height(p.x,p.z),grounded:true});
 const it=id=>L.INTERACTIONS.find(i=>i.id===id);
 const resume=id=>{const i=L.INTERACTIONS.findIndex(x=>x.id===id);storage.setItem('pink-wars-m12-checkpoint-v1-'+hero,JSON.stringify({version:1,stage:i,done:L.INTERACTIONS.slice(0,i).map(v=>v.id)}));mission.start({resume:true});};
 resume('gen-c');assert.equal(line.at(-1),true);assert.equal(mission.stageId,'gen-c');game.time=10;
 go(it('gen-c'));mission.update();game.enemies=[];
 assert.equal(mission.interact()?.id,'gen-c');rebuilds.length=0;game.time+=L.HOLDS['gen-c']+.05;mission.update();
 assert.equal(mission.stageId,'breche');assert.equal(line.at(-1),false);
 const generator=rebuilds.splice(0);
 resume('assaut');game.time=15;go(it('assaut'));mission.update();
 assert.ok(mission.resonance);assert.equal(mission.groups().assaut.deployed,L.ENCOUNTERS.assaut.length);
 assert.equal(flights.length,1);const started=flights[0].startedAt;
 game.time=started+TRANSPORT_TIMING.first-.02;mission.update();
 assert.equal(mission.reinforcementStats().mustered,0);
 game.time=started+TRANSPORT_TIMING.first+.02;mission.update();
 assert.equal(mission.reinforcementStats().mustered,1);
 assert.equal(game.enemies.filter(e=>e.m12Airborne).length,1);
 game.enemies=[];
 game.time+=.1;mission.update();game.time=started+6.1;rebuilds.length=0;mission.update();
 assert.equal(mission.stageId,'relais');assert.equal(mission.resonance,false);
 const assault=rebuilds.splice(0);
 mission.restoreCheckpoint();assert.deepEqual(game.navigation.solid,makeGardenNavigationRaster(t.navigation.surface)(game.obstacles,t.navigation));
 return {generator,assault};
}
test('generator and assault advance without replacing the collider map, keeping the first troop delivery',()=>{
 for(const [id,vans] of [['ghju',true],['lylu',false]]){
  const {generator,assault}=aegisRun(createM12Mission,true,id,vans);
  assert.deepEqual([generator.length,assault.length],[0,0]);
 }
});
