import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m20-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM20Mission} from '../dist/m20-mission.js';
import {QUIET_RELAYS} from '../dist/m20-farewell-rules.js';

const stage=L.INTERACTIONS.findIndex(s=>s.id==='s8-0');
const done=L.INTERACTIONS.slice(0,stage).map(s=>s.id);
const station=id=>L.objectiveStations().find(s=>s.id===id);
const at=(g,p)=>{Object.assign(g.player,{...p,elevation:L.groundSample(p.x,p.z),grounded:true,verticalSpeed:0});g.planarVelocity={x:0,z:0};};
function game(collisions){
 const g=new ArenaGame([],()=>.5,{...L.createTraversal(),navigation:null});
 // Keep the actual character collision solver; the silent corridor needs no AI navigation.
 g.replaceObstacles=next=>{g.obstacles=next;};
 g.replaceObstacles(collisions);g.nextWave=Infinity;g.mode='campaign';
 return g;
}
function walk(g,{x,z},frames=1900){
 for(let f=0;f<frames;f++){
  const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
  if(dist<.27)return true;
  const yaw=Math.atan2(-dx,-dz);
  g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
  assert.ok(g.player.grounded&&Math.abs(g.player.elevation-12)<.03,'no jumps or dips in the floor');
 }
 return false;
}
test('after the farewell eleven straight walking lines survive the former shutter and canopy bottlenecks',()=>{
 const g=game(L.buildCollisions(done));
 for(let x=100;x<=110;x++){
  at(g,{x,z:-68});
  assert.equal(walk(g,{x,z:-113}),true,'continuous lane x='+x);
 }
 g.replaceObstacles(L.buildCollisions(done.filter(id=>id!=='s7-2')));
 for(const x of [100,105,110]){
  at(g,{x,z:-70});
  assert.equal(walk(g,{x,z:-75},240),false,'closed shutter still blocks the new width');
  assert.ok(g.player.z>-73);
 }
});
test('from the last checkpoint both relays and the terrace are reachable on foot without skipping either relay',()=>{
 const g=game([]);
 const m=createM20Mission({game:g,campaign:true,storage:{
  getItem:()=>JSON.stringify({version:1,stage,done,reads:[],quietIndex:0}),setItem(){},removeItem(){}
 }});
 m.start({resume:true});
 assert.equal(m.inSilence,true);
 assert.equal(g.enemies.length,0);
 assert.equal(m.available('s8-0'),false);
 for(const relay of QUIET_RELAYS){
  assert.ok(walk(g,relay.face),relay.id);
  assert.equal(m.interact()?.id,relay.id);
  g.time+=relay.delay+.01;m.update();
 }
 for(const id of ['s8-0','extract']){
  assert.ok(walk(g,station(id).face),id);
  assert.equal(m.interact(),null);m.update();m.update();assert.ok(m.done.includes(id));
 }
 assert.equal(m.inSilence,true);
});
