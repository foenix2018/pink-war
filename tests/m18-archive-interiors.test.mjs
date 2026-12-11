import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {archiveFurniture,renderArchiveFurniture} from '../dist/m18-archive-interiors.js';
import {planLateRooms} from '../dist/m15-m20-room-program.js';

test('the archive store and seated index are distinct and only occupy the two prepared alcoves',()=>{
 const plans=planLateRooms(L.chapterSpaces(),18).filter(archiveFurniture);
 assert.equal(plans.length,2);
 const cols=L.buildCollisions();
 for(const p of plans){
  const front=cols.find(q=>q.id?.startsWith(p.id)&&q.shotParts);
  assert.ok(front?.shotBounds);
  assert.equal(front.shotParts.length,p.type==='vault'?1:6);
  assert.ok(front.shotParts.every(q=>Math.abs(q.x-p.x)+q.halves[2]<=.89&&Math.abs(q.z-p.z)+q.halves[0]<=.50));
  const game=new ArenaGame(cols,()=>.5,L.createTraversal());
  game.mode='campaign';game.nextWave=Infinity;
  const dir=Math.sign(p.door[0]-p.x),start=p.door[0]+dir*1.35,finish=p.x+dir*1.54;
  Object.assign(game.player,{x:start,z:p.z,elevation:12,grounded:true});
  for(const x of [finish,start]){
   for(let f=0;f<450&&Math.abs(game.player.x-x)>.27;f++){
    const dx=x-game.player.x,dz=p.z-game.player.z,yaw=Math.atan2(-dx,-dz);
    game.step(1/60,{x:0,z:-Math.min(1,Math.hypot(dx,dz)*3),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(game.player.x-x)<.30);
  }
 }
 const s=L.objectiveStations().find(o=>o.id==='s2-1');
 assert.deepEqual([s.x,s.z,s.face.x,s.face.z],[-51.55,57,-50.33,57]);
 assert.equal(L.HOLDS[s.id],22);
 const root=new T.Group(),mats=Object.fromEntries(['copper','warm','blue'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=renderArchiveFurniture(T,root,plans,mats,{compact:true,light(){}});
 assert.equal(r.stats.rooms,2);assert.ok(r.stats.triangles<18000);
 r.dispose();assert.equal(root.children.length,0);
});
