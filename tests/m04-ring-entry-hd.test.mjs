import test from 'node:test';
import assert from 'node:assert/strict';
import {rearmRelay} from './m04-rearm.mjs';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('ten ring improvements reuse the same gameplay anchors and pair a neutral atlas with recessed drains',()=>{
 const art=source('m04bis-art.js');
 assert.deepEqual([...art.matchAll(/JANUS ANNEAU (\d\d)/g)].map(m=>m[1]),['01','02','03','04','05','06','07','08','09','10']);
 assert.match(art,/ringFloor\.map=tex\('anneau-gris\.webp'/);
 assert.match(art,/mat===ringEntry\)uv\.setXY\(i,\(X\+17\)\/34,\(-42-Z\)\/16\.6\)/);
 assert.match(art,/const breaks=\[-58\.6,-55\.255,-54\.825,-47\.505,-47\.035,-42\.0\]/);
 let bytes=0;
 for(const f of ['anneau-gris','anneau-entree-beton','anneau-entree-relief','anneau-entree-rugosite']){
  const b=readFileSync(new URL('../dist/assets/m04bis/'+f+'.webp',import.meta.url));assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length>15_000);bytes+=b.length;
 }
 assert.ok(bytes<300000,bytes);
 assert.match(source('niveau4.js'),/m04bis-art\.js\?v=.*anneau-entree-hd-1/);
 assert.match(source('niveau4.html'),/niveau4\.js\?v=.*anneau-entree-hd-1/);
 assert.deepEqual(L.buildCollisions().filter(o=>o.kind==='ring-electrical-bay').map(o=>[o.x,o.z,o.hx,o.hz]),[[-9.52,-51.27,.81,.82],[9.52,-51.27,.81,.82]]);
});
for(const hero of ['ghju','lylu']){
 test(hero+' arrives on foot and completes the first original stabilizer operation',()=>{
  const colliders=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
  const game=new ArenaGame(colliders,()=>.45,L.createTraversal(),hero);
  const mission=createM04Mission({game,characterId:hero});mission.start();
  const go=(x,z)=>Object.assign(game.player,{x,z,elevation:0,grounded:true});
  const use=id=>{const p=L.INTERACTIONS.find(it=>it.id===id);go(p.x,p.z);return mission.interact();};
  const clear=(keep=false)=>{game.enemies=game.enemies.filter(e=>keep&&e.guardian);mission.update(1/60)};
  const advance=s=>{game.time+=s;mission.update(1/60)};
  assert.ok(use('poste'));assert.ok(use('scanner'));clear();
  for(const [x,z,id] of [[-65,28,'relais-ouest'],[60,28,'relais-est']]){
   go(x,z);mission.update(1/60);clear();
   assert.ok(use(id));assert.equal(mission.hold?.name,id);
   advance(8);advance(12);clear();advance(4);clear();
   rearmRelay(mission,id);
  }
  assert.equal(mission.stageId,'maintenance');
  for(const x of [-.75,0,.75])assert.equal(game.blocked({x,y:1.55,z:-41.3},{x,y:1.55,z:-51}),false);
  go(-.25,-41.3);game.nextWave=Infinity;game.toSpawn=0;
  for(let i=0;i<1000&&game.player.z>-50.3;i++)game.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  assert.ok(game.player.z<=-50.3,game.player.z);assert.equal(game.player.elevation,0);
  mission.update(1/60);assert.equal(mission.stageId,'stabilisateurs');
  assert.ok(use('stab-1'));assert.equal(mission.hold?.name,'stab-1');
  advance(6);advance(8);clear(true);advance(10);clear(true);
  assert.ok(mission.done.includes('stab-1'));
 });
}
