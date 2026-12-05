import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {INTERACTIONS,buildCollisions,createTraversal} from '../dist/m04-layout.js';
import {createM04Mission} from '../dist/m04-mission.js';
import {createM04InspectionGate,createM04BadgeReader,M04_BADGE_READER as D} from '../dist/m04-inspection.js';

const M=Object.fromEntries(['steel','blue','dark','yellow','ledBlue','ledCyan'].map(id=>[id,new T.MeshStandardMaterial()]));
const sceneBounds=obj=>new T.Box3().setFromObject(obj);
const fits=(b,o)=>b.min.x>=o.x-o.hx-.008&&b.max.x<=o.x+o.hx+.008&&b.min.z>=o.z-o.hz-.008&&b.max.z<=o.z+o.hz+.008&&b.min.y>=-.008&&b.max.y<=o.height+.01;
test('both beveled inspection gates fit their previous footprint and the reader is bolted off the centre line',()=>{
 const obstacles=buildCollisions(),gates=obstacles.filter(x=>x.kind==='scanner'),cabinet=obstacles.find(x=>x.kind==='badge-reader');
 assert.deepEqual(gates.map(g=>[g.x,g.z,g.hx,g.hz,g.height]),[[-5,68,.35,1.4,2.4],[5,68,.35,1.4,2.4]]);
 assert.ok(cabinet&&D.x-D.hx>.8);
 const point=INTERACTIONS.find(i=>i.id==='scanner');
 assert.deepEqual([point.x,point.z],[0,70]);
 assert.ok(Math.hypot(point.x-D.x,point.z-D.z)<point.radius);
 for(const low of [true,false]){
  for(const g of gates){
   const model=createM04InspectionGate(T,g,M,{low}),b=sceneBounds(model);
   assert.ok(fits(b,g),JSON.stringify(b));
   assert.ok(b.min.y<.003);
   assert.ok(model.children.length<=6);
  }
  const {group,control}=createM04BadgeReader(T,new T.Group(),M,{low}),b=sceneBounds(group);
  assert.ok(fits(b,cabinet),JSON.stringify(b));
  assert.ok(b.min.y<.003);
  control.setState(false,{available:false});assert.equal(control.root.userData.controlState,'locked');
  control.setState(false,{available:true});assert.equal(control.root.userData.controlState,'ready');
  control.setState(true,{available:false});assert.equal(control.root.userData.controlState,'done');
 }
});
for(const hero of ['ghju','lylu']){
 test(`JANUS ${hero}: reach the scanner on foot, then pass the previously closed inner door`,()=>{
  const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),hero),mission=createM04Mission({game,characterId:hero});
  mission.start();game.state='playing';
  assert.ok(!mission.available('scanner'));
  const badge=INTERACTIONS.find(i=>i.id==='poste');
  Object.assign(game.player,{x:badge.x,z:badge.z,elevation:0,grounded:true});
  assert.equal(mission.interact()?.id,'poste');
  assert.equal(mission.stageId,'sas');
  Object.assign(game.player,{x:0,z:76,elevation:0,grounded:true});
  const tick=()=>{game.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});mission.update(1/60);game.enemies.length=0;};
  for(let i=0;i<240&&mission.nearInteraction()?.id!=='scanner';i++)tick();
  assert.ok(game.player.z<73);
  assert.ok(mission.collisions.some(c=>c.door==='sas'));
  assert.ok(!mission.collisions.some(c=>c.door==='quai'));
  assert.equal(mission.interact()?.id,'scanner');
  assert.equal(mission.stageId,'cour');
  assert.ok(!mission.collisions.some(c=>c.door==='sas'));
  for(let i=0;i<360&&game.player.z>61;i++)tick();
  assert.ok(game.player.z<=61);
 });
}
