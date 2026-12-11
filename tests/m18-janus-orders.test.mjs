import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM18Mission} from '../dist/m18-mission.js';
import {usesStation} from '../dist/m16-objectives.js';
import {JANUS_ORDERS as P,janusOrdersReadout,janusOrdersSolids} from '../dist/m18-janus-orders-plan.js';

test('the existing JANUS interaction keeps its coordinate, clear aisle and real height',()=>{
 const s=L.objectiveStations().find(o=>o.id===P.id);
 assert.deepEqual([s.x,s.z,s.y,s.yaw],[-50,138.55,12,Math.PI]);
 assert.deepEqual(s.face,{x:-50,z:137.33});
 assert.equal(L.HOLDS[s.id],22);
 const bays=janusOrdersSolids(L.groundSample);
 assert.ok(bays.slice(0,2).every(p=>Math.abs(p.x-s.x)>p.hx+.95));
 assert.ok(bays.every(p=>L.buildCollisions().some(q=>q.id===p.id)));
 assert.ok(bays[2].z-bays[2].hz>s.z+1.50);
 for(const sign of [-1,1]){
  const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
  g.mode='campaign';g.nextWave=Infinity;
  Object.assign(g.player,{x:s.x+sign*.40,z:133.3,elevation:12,grounded:true});
  for(let f=0;f<250&&!usesStation(g.player,s);f++){
   const yaw=Math.atan2(g.player.x-s.face.x,g.player.z-s.face.z);
   g.step(1/60,{x:0,z:-1,yaw,moveYaw:yaw});
  }
  assert.ok(usesStation(g.player,s));
 }
});

test('both heroes read the original timed JANUS stage and it stays complete after resume',()=>{
 for(const characterId of ['ghju','lylu']){
  const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  storage.setItem('pink-wars-m18-checkpoint-v1-'+characterId,JSON.stringify({version:1,stage:3,done:L.INTERACTIONS.slice(0,3).map(p=>p.id),reads:[]}));
  const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),characterId);
  const mission=createM18Mission({game,characterId,storage,campaign:true});
  mission.start({resume:true});
  assert.equal(mission.stageId,P.id);
  const s=L.objectiveStations().find(o=>o.id===P.id);
  Object.assign(game.player,{x:s.face.x,z:s.face.z,elevation:s.y,grounded:true});
  assert.equal(mission.interact()?.id,P.id);
  const h=mission.hold;
  assert.equal(h.name,P.id);
  assert.equal(janusOrdersReadout({hold:h}).second,Math.ceil(h.total));
  game.time+=h.total-.3;mission.update();
  assert.equal(mission.stageId,P.id);
  assert.equal(janusOrdersReadout({hold:mission.hold}).second,1);
  game.time+=.4;mission.update();
  assert.equal(mission.stageId,'s2-0');
  assert.equal(janusOrdersReadout({done:mission.done.includes(P.id)}).label,'Ordres consultés');
  mission.start({resume:true});
  assert.ok(mission.done.includes(P.id));
  assert.equal(mission.stageId,'s2-0');
 }
});
