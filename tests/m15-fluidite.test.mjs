import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m15-layout.js';
import {m15WorldCollisions} from '../dist/m15-environment.js';
import {createM15Mission} from '../dist/m15-mission.js';
import {NYX_ENTRY,NYX_APPROACH,nyxLabCollision} from '../dist/m15-nyx-lab-spec.js';
import {NYX_HP,nyxGeneratorCollisions} from '../dist/m15-nyx.js';
import {posteBox} from '../dist/m15-veille.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';

test('the mountain navigation raster matches the original path grid with either entrance door state',()=>{
 const t=L.createTraversal(),game=new ArenaGame([],()=>.4,t),raster=makeGardenNavigationRaster(t.navigation.surface);
 for(const open of [[],[L.ACCESS_DOOR.id]]){
  game.replaceObstacles([...m15WorldCollisions({open}),...nyxLabCollision(false),...nyxGeneratorCollisions(),posteBox()]);
  assert.deepEqual(raster(game.obstacles,t.navigation),game.navigation.solid);
 }
});

export function pinkRun(fast=true,hero='ghju',campaign=true){
 const t=L.createTraversal();if(fast)t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const game=new ArenaGame(L.buildCollisions(),()=>.4,t,hero);game.campaignArrivalPolicy=true;
 const rebuilds=[],doors=new Map(),storageData=new Map(),replace=game.replaceObstacles.bind(game);
 const storage={getItem:k=>storageData.get(k),setItem:(k,v)=>storageData.set(k,v),removeItem:k=>storageData.delete(k)};
 game.replaceObstacles=list=>{const t=performance.now();replace(list);rebuilds.push(performance.now()-t);};
 const mission=createM15Mission({game,characterId:hero,campaign,storage,hooks:{setDoor:(id,on)=>doors.set(id,on)}});
 const go=p=>Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y??t.height(p.x,p.z),grounded:true});
 const it=id=>L.INTERACTIONS.find(i=>i.id===id);
 const resume=(id,extra={})=>{const i=L.INTERACTIONS.findIndex(x=>x.id===id);storage.setItem((campaign?'pink-wars-m15-checkpoint-v1-':'pink-wars-preview-m15-checkpoint-v1-')+hero,JSON.stringify({version:1,stage:i,done:L.INTERACTIONS.slice(0,i).map(v=>v.id),...extra}));mission.start({resume:true});};
 const has=id=>game.obstacles.some(b=>b.id===id);
 resume('gate');assert.equal(has(L.ACCESS_DOOR.id),true);assert.equal(doors.get(L.ACCESS_DOOR.id),false);
 game.time=10;go(it('gate'));mission.update();game.enemies=[];
 assert.equal(mission.interact()?.id,'gate');assert.equal(mission.hold.remaining,L.HOLDS.gate);
 rebuilds.length=0;game.time+=L.HOLDS.gate+.05;mission.update();
 assert.equal(mission.stageId,'security');assert.equal(has(L.ACCESS_DOOR.id),false);assert.equal(doors.get(L.ACCESS_DOOR.id),true);
 const gate=rebuilds.splice(0);
 resume('wave-b',{nyxReady:true});assert.equal(mission.nyxGate.open,true);assert.equal(mission.nyx,null);assert.ok(!has('m15-nyx-sas'));
 go(NYX_APPROACH);mission.update();assert.equal(mission.nyx,null);
 const nav=game.navigation;rebuilds.length=0;go(NYX_ENTRY);mission.update();
 const boss=game.enemies.find(e=>e.m15Nyx);assert.ok(boss);assert.equal(boss.hp,NYX_HP);
 assert.equal(mission.nyxGate.open,false);assert.ok(has('m15-nyx-sas'));
 assert.equal(game.navigation,nav);const bossTrigger=rebuilds.splice(0);
 boss.hp=NYX_HP*.81;mission.restoreCheckpoint();
 assert.equal(game.enemies.find(e=>e.m15Nyx)?.hp,NYX_HP*.81);assert.equal(mission.nyxGate.open,false);
 return {gate,bossTrigger};
}
test('the entry gate still opens after its hold; the NYX lock closes and checkpoint restores its original health',()=>{
 for(const [id,campaign] of [['ghju',true],['lylu',false]]){
  const {gate,bossTrigger}=pinkRun(true,id,campaign);
  assert.deepEqual([gate.length,bossTrigger.length],[1,0]);
 }
});
