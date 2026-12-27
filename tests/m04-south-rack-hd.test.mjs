import test from 'node:test';
import assert from 'node:assert/strict';
import {rearmRelay} from './m04-rearm.mjs';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('ten server aisle updates target only the existing front two banks and use the shared compact batches',()=>{
 const art=source('m04bis-art.js');
 assert.deepEqual([...art.matchAll(/JANUS BAIES (\d\d)/g)].map(m=>m[1]),['01','02','03','04','05','06','07','08','09','10']);
 assert.match(art,/if\(kind==='server-aisle'&&z<26\)serviceRackBank\(o\);\s+else dataRack/);
 assert.match(art,/const A=at\(x,z\),n=low\?8:10,pitch=d\/n/);
 assert.match(source('niveau4.js'),/m04bis-art\.js\?v=.*premieres-baies-hd-1/);
 assert.match(source('niveau4.html'),/niveau4\.js\?v=.*premieres-baies-hd-1/);
 const banks=L.buildCollisions().filter(o=>o.kind==='server-aisle'&&o.z<26);
 assert.deepEqual(banks.map(o=>[o.x,o.z,o.hx,o.hz,o.facing]),[[50.14,15,.56,6.20,1],[53.86,15,.56,6.20,-1]]);
 const detailProtrusion=.079+.060+.013;
 assert.ok(3.72-1.12-(detailProtrusion-.078)*2>2.45);
});
for(const hero of ['ghju','lylu']){
 test(hero+' walks the two live racks at floor height and restores the east relay',()=>{
  const colliders=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
  const game=new ArenaGame(colliders,()=>.45,L.createTraversal(),hero);
  const mission=createM04Mission({game,characterId:hero});mission.start();
  const go=(x,z)=>Object.assign(game.player,{x,z,elevation:0,grounded:true});
  const use=id=>{const p=L.INTERACTIONS.find(it=>it.id===id);go(p.x,p.z);return mission.interact();};
  const clear=()=>{game.enemies=[];mission.update(1/60)};
  const advance=s=>{game.time+=s;mission.update(1/60)};
  assert.ok(use('poste'));assert.ok(use('scanner'));clear();
  assert.equal(mission.stageId,'relais');
  for(const x of [51.48,51.98,52.52])
   assert.equal(game.blocked({x,y:1.55,z:25.85},{x,y:1.55,z:8.45}),false);
  go(51.98,27.2);game.nextWave=Infinity;game.toSpawn=0;
  for(let i=0;i<1150&&game.player.z>8.3;i++)game.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  assert.ok(game.player.z<=8.3,game.player.z);
  assert.equal(game.player.elevation,0);
  assert.equal(L.areaAt(game.player.x,game.player.z),'atelier');
  mission.update(1/60);clear();
  assert.ok(use('relais-est'));assert.equal(mission.hold?.name,'relais-est');
  advance(8);advance(12);clear();advance(4);clear();
  rearmRelay(mission,'relais-est');
 });
}
