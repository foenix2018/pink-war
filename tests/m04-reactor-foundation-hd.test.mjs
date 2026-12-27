import test from 'node:test';
import assert from 'node:assert/strict';
import {rearmRelay} from './m04-rearm.mjs';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('ten details follow the original core casting, crown envelope and purple energy geometry',()=>{
 const art=source('m04bis-art.js');
 assert.deepEqual([...art.matchAll(/JANUS COURONNE (\d\d)/g)].map(m=>m[1]),['01','02','03','04','05','06','07','08','09','10']);
 assert.match(art,/at\(x,z\)\.add\(foundation,ringFloor/);
 assert.match(art,/const R=9\.99,segments=32/);
 assert.match(art,/const outer=R\+\.614,inner=R-\.614,sector=new T\.Shape\(\)/);
 assert.match(art,/at\(X,Z\)\.add\(tread,crownTread,matrix\(\[x,9\.109,z\]/);
 assert.match(art,/\[r\*\.183,\.74,0xffcfef\],\[r\*\.307,\.27,0xff71b3\],\[r\*\.477,\.155,0xb12f83\]/);
 const crowns=L.buildCollisions().filter(o=>o.kind==='crown-deck');
 assert.equal(crowns.length,32);
 assert.ok(crowns.every(c=>c.hz===.68&&c.y===8.73&&c.height===.54&&9.109+.129<c.y+c.height));
 const core=L.buildCollisions().find(o=>o.kind==='reactor');
 assert.deepEqual([core.x,core.z,core.hx,core.hz],[0,-64,6,6]);
 assert.match(source('niveau4.js'),/m04bis-art\.js\?v=.*socle-couronne-hd-1/);
 assert.match(source('niveau4.html'),/niveau4\.js\?v=.*socle-couronne-hd-1/);
});
for(const hero of ['ghju','lylu']){
 test(hero+' completes the same stabilizers on the original floor surface',()=>{
  const colliders=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
  const game=new ArenaGame(colliders,()=>.45,L.createTraversal(),hero);
  const mission=createM04Mission({game,characterId:hero});mission.start();
  const go=(x,z)=>Object.assign(game.player,{x,z,elevation:0,grounded:true});
  const use=id=>{const p=L.INTERACTIONS.find(it=>it.id===id);go(p.x,p.z);game.player.elevation=p.y||0;return mission.interact();};
  const clear=(keep=false)=>{game.enemies=game.enemies.filter(e=>keep&&e.guardian);mission.update(1/60)};
  const advance=s=>{game.time+=s;mission.update(1/60)};
  assert.ok(use('poste'));assert.ok(use('scanner'));clear();
  for(const [x,z,id] of [[-65,28,'relais-ouest'],[60,28,'relais-est']]){
   go(x,z);mission.update(1/60);clear();
   assert.ok(use(id),id);assert.equal(mission.hold?.name,id);
   advance(8);advance(12);clear();advance(4);clear();
   rearmRelay(mission,id);
  }
  go(-.25,-48.3);mission.update(1/60);assert.equal(mission.stageId,'stabilisateurs');
  for(const side of [-1,1])assert.equal(game.blocked({x:side*8.15,y:1.55,z:-57},{x:side*8.15,y:1.55,z:-68}),false);
  for(const id of ['stab-1','stab-2','stab-3']){
   assert.ok(use(id),id);assert.equal(mission.hold?.name,id);
   advance(5);advance(5);clear(true);advance(16);advance(4);clear(true);
   assert.ok(mission.done.includes(id));
  }
  assert.equal(mission.guardian.shield,1);
 });
}
