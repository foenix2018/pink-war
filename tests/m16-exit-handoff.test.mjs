import test from 'node:test';
import assert from 'node:assert/strict';
import {EXIT_DRAINS,EXIT_PIPE,EXIT_HALF,EXIT_EDGE_LAMPS,EXIT_VIEWS,exitRoute} from '../dist/m16-exit-handoff-plan.js';
import * as L from '../dist/m16-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
test('la voie construite suit les deux virages et reste sur le terrain de marche',()=>{
 const route=exitRoute();assert.deepEqual([route[0].x,route[0].z],[105,40.5]);
 assert.deepEqual([route.at(-1).x,route.at(-1).z],[135,99.36]);
 assert.ok(route.at(-1).d>78&&route.at(-1).d<90);assert.equal(EXIT_VIEWS.length,3);
 for(let i=0;i<route.length;i++){
  const p=route[i];if(i)assert.ok(p.d>route[i-1].d);
  for(const a of [-EXIT_HALF,-2,0,2,EXIT_HALF])assert.ok(Math.abs(L.groundSample(p.x+p.nx*a,p.z+p.nz*a)-12)<.20,JSON.stringify([p,a]));
 }
});
test('les équipements restent sur les bords, hors de la voie de fuite',()=>{
 assert.deepEqual(EXIT_PIPE[0],[109.41,13.70,41.25]);assert.ok(EXIT_PIPE.every(([x,y])=>x-.24>108.98&&y>=12.4));
 assert.ok(EXIT_DRAINS.every(([x,a,b])=>x-.265>=108.43&&a<b));
 for(const [x,z] of EXIT_EDGE_LAMPS)assert.equal(L.groundSample(x,z),12);
 assert.equal(L.walkSurfaces(108.72,46)[0].surface,'metal');
 assert.equal(L.walkSurfaces(105,46)[0].surface,'concrete');
});
test('un joueur rejoint la piste en suivant chacun des deux virages, sans saut dans les deux sens',()=>{
 const tr=L.createTraversal(),collisions=L.buildCollisions({gateOpen:true}),r=exitRoute();
 const g=new ArenaGame(collisions,()=>.4,tr);g.mode='campaign';g.nextWave=-1;
 Object.assign(g.player,{x:r[0].x,z:r[0].z,elevation:12,grounded:true,verticalSpeed:0});
 function walk(p){
  for(let f=0;f<720;f++){
   const dx=p.x-g.player.x,dz=p.z-g.player.z,dist=Math.hypot(dx,dz);
   if(dist<.27){assert.ok(Math.abs(g.player.elevation-12)<.1);return;}
   const yaw=Math.atan2(-dx,-dz);
   g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
  }
  assert.fail('Coupure sur la voie: '+JSON.stringify([p,g.player.x,g.player.z]));
 }
 const way=[r[0],...r.filter((_,i)=>i%5===0),r.at(-1)];
 way.forEach(walk);way.reverse().forEach(walk);
});
