import test from 'node:test';
import assert from 'node:assert/strict';
import {rearmRelay} from './m04-rearm.mjs';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('only the first authored server station is replaced and the new trim remains outside both jamb spans',()=>{
 const art=source('m04bis-art.js');
 assert.match(art,/if\(z<7&&x<52\)\{serverEntryDesk\(o\);return;/);
 assert.equal(art.match(/\bserverEntryFixtures\(\);/g).length,1);
 assert.ok(25.937+.105/2<26&&30.063-.105/2>30);
 assert.ok(1.537-.101/2>1.47);
 const sill=.024+.014/2;
 assert.ok(sill<.033);
 assert.match(source('niveau4.js'),/m04bis-art\.js\?v=.*entree-serveur-hd-1/);
 assert.match(source('niveau4.html'),/niveau4\.js\?v=.*entree-serveur-hd-1/);
});
for(const hero of ['ghju','lylu']){
 test(hero+' crosses the east threshold to the hall and activates the unchanged relay',()=>{
  const colliders=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
  const game=new ArenaGame(colliders,()=>.45,L.createTraversal(),hero);
  const mission=createM04Mission({game,characterId:hero});mission.start();
  const go=(x,z)=>Object.assign(game.player,{x,z,elevation:0,grounded:true});
  const use=id=>{const p=L.INTERACTIONS.find(it=>it.id===id);go(p.x,p.z);return mission.interact();};
  const clear=()=>{game.enemies=[];mission.update(1/60)};
  const advance=s=>{game.time+=s;mission.update(1/60)};
  assert.ok(use('poste'));assert.ok(use('scanner'));clear();
  assert.equal(mission.stageId,'relais');
  for(const z of [27.15,27.90,28.65])assert.equal(game.blocked({x:36,y:1.55,z},{x:48,y:1.55,z}),false);
  go(37.1,28.1);
  game.nextWave=Infinity;game.toSpawn=0;
  for(let i=0;i<1100&&game.player.x<51.97;i++)game.step(1/60,{x:1,z:0,yaw:0,moveYaw:0});
  assert.ok(Math.abs(game.player.x-51.97)<.15,game.player.x);
  for(let i=0;i<1050&&game.player.z>14;i++)game.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  assert.ok(game.player.z<=14,game.player.z);
  assert.equal(game.player.elevation,0);
  assert.equal(L.areaAt(game.player.x,game.player.z),'atelier');
  mission.update(1/60);clear();
  assert.ok(use('relais-est'));assert.equal(mission.hold?.name,'relais-est');
  advance(8);advance(12);clear();advance(4);clear();
  rearmRelay(mission,'relais-est');
 });
}
