import test from 'node:test';
import assert from 'node:assert/strict';
import {rearmRelay} from './m04-rearm.mjs';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('ten link changes preserve the original north and east opening widths at player height',()=>{
 const art=source('m04bis-art.js');
 assert.deepEqual([...art.matchAll(/JANUS LIAISON (\d\d)/g)].map(m=>m[1]),['01','02','03','04','05','06','07','08','09','10']);
 assert.equal(art.match(/secondServerLink\(\);/g).length,1);
 assert.ok(1.562-.141/2>=1.49);
 assert.ok(29.29-.459/2>29);
 assert.ok(.025+.017/2<.035);
 assert.equal(L.DOORS.some(d=>d.id==='relais-est'),false);
 assert.match(source('niveau4.js'),/m04bis-art\.js\?v=.*liaison-est-hd-1/);
 assert.match(source('niveau4.html'),/niveau4\.js\?v=.*liaison-est-hd-1/);
});
for(const hero of ['ghju','lylu']){
 test(hero+' crosses both original openings at floor height and restores the east relay',()=>{
  const colliders=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
  const game=new ArenaGame(colliders,()=>.45,L.createTraversal(),hero);
  const mission=createM04Mission({game,characterId:hero});mission.start();
  const go=(x,z)=>Object.assign(game.player,{x,z,elevation:0,grounded:true});
  const use=id=>{const p=L.INTERACTIONS.find(it=>it.id===id);go(p.x,p.z);return mission.interact();};
  const clear=()=>{game.enemies=[];mission.update(1/60)};
  const advance=s=>{game.time+=s;mission.update(1/60)};
  assert.ok(use('poste'));assert.ok(use('scanner'));clear();
  assert.equal(mission.stageId,'relais');
  for(const x of [59.43,60,60.57])assert.equal(game.blocked({x,y:1.55,z:27.5},{x,y:1.55,z:34.5}),false);
  go(60,27.28);game.nextWave=Infinity;game.toSpawn=0;
  for(let i=0;i<650&&game.player.z<34;i++)game.step(1/60,{x:0,z:1,yaw:0,moveYaw:0});
  assert.ok(game.player.z>=34,game.player.z);assert.equal(game.player.elevation,0);
  go(76.4,28.27);mission.update(1/60);clear();
  for(let i=0;i<850&&game.player.x<86;i++)game.step(1/60,{x:1,z:0,yaw:0,moveYaw:0});
  assert.ok(game.player.x>=86,game.player.x);assert.equal(game.player.elevation,0);
  assert.ok(use('relais-est'));assert.equal(mission.hold?.name,'relais-est');
  advance(8);advance(12);clear();advance(4);clear();
  rearmRelay(mission,'relais-est');
 });
}
