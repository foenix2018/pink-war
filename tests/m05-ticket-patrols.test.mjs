import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/ligne9-layout.js';
import {ArenaGame,segmentBox} from '../dist/game-logic.js';
import {createLigne9Mission} from '../dist/ligne9-mission.js';

for(const hero of ['ghju','lylu'])test('Ligne 9: pre-existing optional ticket hall patrols, '+hero,()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),hero);
 const mission=createLigne9Mission({game,characterId:hero});
 mission.start();
 const guards=game.enemies.filter(e=>e.patrolRoute);
 assert.equal(guards.length,2);
 for(const e of guards){
  const points=e.patrolRoute.points;
  for(let i=0;i<points.length;i++){
   const [x,z]=points[i], [nx,nz]=points[(i+1)%points.length];
   assert.equal(L.roomAt(x,z),'hall');
   assert.equal(game.obstacles.some(b=>!b.walkableSurface&&segmentBox({x,y:.6,z},{x:nx,y:.6,z:nz},{...b,hx:b.hx+e.radius,hz:b.hz+e.radius})!==null),false);
  }
 }
 const visited=guards.map(()=>new Set());
 for(let frame=0;frame<1000;frame++){
  game.step(1/60,{});
  guards.forEach((g,i)=>visited[i].add(g.patrolIndex));
 }
 assert.ok(guards.every(g=>g.awareness==='patrol'));
 assert.ok(visited.every(indices=>indices.size===4));
 function go(x,z){Object.assign(game.player,{x,z,elevation:0,grounded:true});mission.update();}
 go(0,-66);
 assert.equal(mission.stage,L.STAGE_INDEX.courant);
 assert.equal(mission.alive('hall'),5);
 const guard=guards[0]; go(guard.x+.4,guard.z);game.step(1/60,{});
 assert.equal(guard.awareness,'engaged');
 mission.restoreCheckpoint();
 assert.equal(mission.alive('rondesGuichets'),2);
 const panel=L.INTERACTIONS.find(e=>e.id==='tableau');
 go(panel.x,panel.z);
 assert.equal(mission.interact()?.id,'tableau');
 assert.equal(mission.stage,L.STAGE_INDEX.correspondance);
 assert.equal(game.enemies.filter(e=>e.patrolRoute).length,0);
 assert.equal(mission.alive('correspondance'),5);
});
