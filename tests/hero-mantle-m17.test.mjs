import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m17-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
for(const id of ['ghju','lylu'])test('The shipped church supply crate supports '+id,()=>{
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),id);g.nextWave=999;g.toSpawn=0;
 const actual=g.obstacles.find(b=>b.x===-137.45&&b.z===129.1);
 assert.match(actual.kind,/Caisses/);
 const x=actual.x,z=actual.z+actual.hz+.55,y=g.surfaceHeight(x,z);
 Object.assign(g.player,{x,z,elevation:y,grounded:true});
 g.step(1/60,{z:-1,jumpPressed:true});assert.equal(g.player.mantle?.support,actual);
 for(let i=0;i<60;i++)g.step(1/60,{});
 assert.ok(Math.abs(g.player.elevation-12.91)<.00001&&g.player.grounded);
});
