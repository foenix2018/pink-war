import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m18bis-campaign-layout.js?v=nav-v77';
import {ArenaGame} from '../dist/game-logic.js';
import {createM18Mission} from '../dist/m18-mission.js';
import {automaticStage} from '../dist/campaign-zone-progression.js';
import {performance} from 'node:perf_hooks';
test('actual N18bis navigation has the exact mask for both seal states',()=>{
 const t=L.createTraversal(),legacy={...t.navigation};delete legacy.rasterizeSolid;
 let start=performance.now(),slow=new ArenaGame(L.buildCollisions(),()=>.4,{...t,navigation:legacy}),slowMs=performance.now()-start;
 start=performance.now();const fast=new ArenaGame(L.buildCollisions(),()=>.4,t);let fastMs=performance.now()-start;
 assert.deepEqual(fast.navigation.solid,slow.navigation.solid);
 assert.equal(fast.navigation.solid.length,127*127);
 console.log('N18 navigation initial',JSON.stringify({slowMs,fastMs,cells:fast.navigation.solid.length,colliders:fast.obstacles.length}));
 t.setCoreOpen(true);const cols=L.buildCollisions({done:new Set(['s8-0'])});
 start=performance.now();slow.replaceObstacles(cols);slowMs=performance.now()-start;
 start=performance.now();fast.replaceObstacles(cols);fastMs=performance.now()-start;
 assert.deepEqual(fast.navigation.solid,slow.navigation.solid);
 console.log('N18 navigation open',JSON.stringify({slowMs,fastMs}));
});
for(const hero of ['ghju','lylu'])test('N18bis actual 21-stage mission only replaces terrain at initialization and extraction seal: '+hero,()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.4,L.createTraversal(),hero);
 const storage={getItem:()=>null,setItem(){},removeItem(){}};
 let rebuilds=0,hooks=0;const replace=game.replaceObstacles.bind(game);
 game.replaceObstacles=c=>{rebuilds++;replace(c);};
 const mission=createM18Mission({game,characterId:hero,layout:L,syncRound:L.syncRound,storage,hooks:{setObstacles:(_,s)=>{hooks++;game.traversal.setCoreOpen(s.done.has('s8-0'));}}});
 mission.start();
 for(const [i,t] of L.INTERACTIONS.entries()){
  assert.equal(mission.stageId,t.id);
  Object.assign(game.player,{x:t.face.x,z:t.face.z,elevation:t.y,grounded:true,verticalSpeed:0});
  mission.update();game.enemies=[];mission.update();
  if(mission.stage===i&&!automaticStage(18,t.id)&&!mission.hold)assert.ok(mission.interact(),t.id);
  if(mission.stage===i&&mission.hold){game.time+=mission.hold.total+1;mission.update();game.enemies=[];mission.update();}
  for(let j=0;j<3&&mission.stage===i;j++){game.enemies=[];mission.update();}
  assert.equal(mission.stage,i+1,t.id);
 }
 assert.equal(mission.completed,true);assert.equal(rebuilds,2);assert.equal(hooks,22);
 assert.ok(!game.obstacles.some(c=>c.kind==='core-seal'));
});
