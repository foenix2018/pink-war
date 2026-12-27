import test from 'node:test';
import assert from 'node:assert/strict';
import {rearmRelay} from './m04-rearm.mjs';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('ten maintenance changes preserve the interactive doors and give drains a real visible recess',()=>{
 const art=source('m04bis-art.js');
 assert.deepEqual([...art.matchAll(/JANUS NORD (\d\d)/g)].map(m=>m[1]),['01','02','03','04','05','06','07','08','09','10']);
 assert.match(art,/for\(const cut of drains\.slice\(\)\.reverse\(\)\)/);
 assert.match(art,/const drains=\[-31\.62,-33\.40,-35\.20,-37\.00,-38\.80,-40\.60\]/);
 assert.match(art,/for\(const d of DOORS\)makeDoor\(d\)/);
 assert.equal(L.DOORS.find(d=>d.id==='maintenance').fixed,-30);
 assert.equal(L.DOORS.find(d=>d.id==='anneau').fixed,-42);
 assert.match(source('niveau4.js'),/m04bis-art\.js\?v=.*maintenance-nord-hd-1/);
 assert.match(source('niveau4.html'),/niveau4\.js\?v=.*maintenance-nord-hd-1/);
});
for(const hero of ['ghju','lylu']){
 test(hero+' restores both relays and walks through the original maintenance gate into the ring',()=>{
  const colliders=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
  const game=new ArenaGame(colliders,()=>.45,L.createTraversal(),hero);
  const mission=createM04Mission({game,characterId:hero});mission.start();
  const go=(x,z)=>Object.assign(game.player,{x,z,elevation:0,grounded:true});
  const use=id=>{const p=L.INTERACTIONS.find(it=>it.id===id);go(p.x,p.z);return mission.interact();};
  const clear=()=>{game.enemies=[];mission.update(1/60)};
  const advance=s=>{game.time+=s;mission.update(1/60)};
  assert.ok(use('poste'));assert.ok(use('scanner'));clear();
  for(const [x,z,id] of [[-65,28,'relais-ouest'],[60,28,'relais-est']]){
   go(x,z);mission.update(1/60);clear();
   assert.ok(use(id));assert.equal(mission.hold?.name,id);
   advance(8);advance(12);clear();advance(4);clear();
   rearmRelay(mission,id);
  }
  assert.equal(mission.stageId,'maintenance');
  for(const x of [-.62,-.25,.25])assert.equal(game.blocked({x,y:1.55,z:-28.5},{x,y:1.55,z:-43.3}),false);
  go(-.25,-28.43);game.nextWave=Infinity;game.toSpawn=0;
  for(let i=0;i<1250&&game.player.z>-43;i++)game.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  assert.ok(game.player.z<=-43,game.player.z);assert.equal(game.player.elevation,0);
  mission.update(1/60);assert.equal(mission.stageId,'stabilisateurs');
 });
}
