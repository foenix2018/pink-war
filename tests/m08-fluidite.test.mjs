import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m08-layout.js';
import {createM08Mission,janusCollisionSnapshot} from '../dist/m08-mission.js';
import {rasterizeCampaignGround} from '../dist/campaign-encounter-performance.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {createWatchControls} from '../dist/m08-watch-stairs.js';

test('the Janus campus retains the exact stock navigation and geometry for both families of doors',()=>{
 const game=new ArenaGame([],()=>.4,L.createTraversal()),base=L.buildCollisions();
 const ordinary=L.DOORS.map(d=>d.id),optional=L.janusServiceDoors().map(d=>d.id);
 for(const [open,serviceOpen] of [[[],[]],...ordinary.map(id=>[[id],[]]),...optional.map(id=>[[],[id]]),[ordinary,optional]]){
  const next=janusCollisionSnapshot(base,new Set(open),new Set(serviceOpen));
  assert.deepEqual(next,L.buildCollisions({open,serviceOpen}));
  game.replaceObstacles(next);
  assert.deepEqual(rasterizeCampaignGround(game.obstacles),game.navigation.solid);
 }
});

test('moving watch tower leaves cannot mutate the reusable static layout',()=>{
 const base=L.buildCollisions(),source=JSON.stringify(base);
 const access=QUAY_WATCH_ACCESS[0],watch=createWatchControls(QUAY_WATCH_ACCESS);
 const {x,z,id}=access.door,snapshot=janusCollisionSnapshot(base);
 const game=new ArenaGame(snapshot,()=>.4,L.createTraversal());
 Object.assign(game.player,{x,z,elevation:0,grounded:true});
 assert.equal(watch.near(game.player)?.type,'door');
 assert.equal(watch.use(game),true);watch.step(.4,game);
 assert.notEqual(game.obstacles.find(b=>b.id===id).z,z);
 assert.equal(JSON.stringify(base),source);
 assert.equal(janusCollisionSnapshot(base).find(b=>b.id===id).z,z);
});

export function exerciseCampus(create=createM08Mission,fast=true,hero='ghju'){
 const base=L.buildCollisions(),t=L.createTraversal();if(fast)t.navigation={rasterizeSolid:rasterizeCampaignGround};
 const game=new ArenaGame(base,()=>.4,t,hero);game.configureWeaponAccess({mode:'campaign',level:8});game.campaignArrivalPolicy=true;
 const events=[],updates=[],replace=game.replaceObstacles.bind(game);
 game.replaceObstacles=colliders=>{const t=performance.now();replace(colliders);updates.push(performance.now()-t);};
 const mission=create({game,characterId:hero,baseCollisions:base,hooks:{setDoor:(id,on)=>events.push([id,on])}});
 const step=(dt=.03)=>{game.time+=dt;mission.update();};
 const go=(x,z,y=t.height(x,z))=>Object.assign(game.player,{x,z,elevation:y,grounded:true});
 mission.start();go(30,75);step();assert.equal(mission.stageId,'quai');
 game.enemies=[];
 const badge=L.INTERACTIONS.find(i=>i.id==='badge');go(badge.x,badge.z,badge.y);
 updates.length=0;assert.equal(mission.interact()?.id,'badge');
 assert.equal(updates.length,1);const logical=updates[0];
 assert.equal(mission.stageId,'ateliers');assert.ok(!game.obstacles.some(b=>b.door==='portique'));
 assert.equal(mission.groups().ateliers.deployed,L.ENCOUNTERS.ateliers.units.length);
 let service;
 for(const d of L.janusServiceDoors().filter(d=>d.room==='ateliers')){
  go(d.x,d.z,d.y);
  if(mission.nearInteraction()?.id===d.id){service=d;break;}
 }
 assert.ok(service,'reach the service leaf from the proper floor');
 assert.equal(mission.interact()?.id,service.id);
 assert.ok(game.obstacles.some(b=>b.door===service.id));step(L.JANUS_DOOR_TRAVEL-.02);
 assert.ok(game.obstacles.some(b=>b.door===service.id));updates.length=0;step(.04);
 assert.equal(updates.length,1);const physical=updates[0];
 assert.ok(!game.obstacles.some(b=>b.door===service.id));assert.ok(events.some(e=>e[0]===service.id&&e[1]));
 mission.restoreCheckpoint();assert.ok(game.obstacles.some(b=>b.door===service.id));
 return {logical,physical};
}

test('badge opens the mission gate once, while an optional service door blocks for its full travel and closes on restart',()=>{
 for(const hero of ['ghju','lylu'])exerciseCampus(createM08Mission,true,hero);
});
