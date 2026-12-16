import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
import {buildCollisions,createTraversal,INTERACTIONS,areaAt} from '../dist/m04bis-layout.js';

test('south apron keeps the established grade, with one metric mapped patch and no unsupported apron lights',()=>{
 const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');
 const file=readFileSync(new URL('../dist/assets/m04bis/parvis-sud-beton.webp',import.meta.url));
 assert.equal(file.toString('ascii',8,12),'WEBP');assert.ok(file.length<185*1024);
 assert.equal(new Set([...art.matchAll(/COUR HD (\d\d)/g)].map(m=>m[1])).size,10);
 assert.match(art,/b\(courtApron,0,\.009,54,23\.60,\.022,16\.0\)/);
 assert.match(art,/for\(const z of \[-20,-6,9,23\]\)\{light/);
 const t=createTraversal();
 for(const x of [-11.6,0,11.6])for(const z of [46.1,50.2,56.9,61.7]){
  assert.equal(areaAt(x,z),'cour');assert.equal(t.height(x,z),0);
 }
});
for(const hero of ['ghju','lylu']){
 test('South apron to the existing raised walkway with '+hero,()=>{
  const game=new ArenaGame(buildCollisions(),()=>.53,createTraversal(),hero);
  const mission=createM04Mission({game,characterId:hero});mission.start();
  for(const id of ['poste','scanner']){
   const p=INTERACTIONS.find(i=>i.id===id);Object.assign(game.player,{x:p.x,z:p.z,elevation:0,grounded:true});
   assert.equal(mission.interact()?.id,id);
  }
  assert.equal(mission.stageId,'cour');assert.equal(mission.groups().cour.alive,5);
  game.enemies.length=0;game.nextWave=Infinity;game.toSpawn=0;
  Object.assign(game.player,{x:0,z:61.5,elevation:0,grounded:true});
  for(let i=0;i<800&&game.player.z>34;i++)game.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  assert.ok(game.player.z<=34);assert.ok(Math.abs(game.player.elevation-4.5)<.2);
 });
}
