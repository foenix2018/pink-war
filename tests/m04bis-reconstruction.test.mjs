import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import * as Canon from '../dist/m04-layout.js?v=janus-securite-v1';
import * as L from '../dist/m04bis-layout.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
import {JANUS_CHECKPOINT,readJanusCheckpoint,writeJanusCheckpoint} from '../dist/m04bis-checkpoint.js';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
test('ten independent art locations; old level route and art remain independent',()=>{
 assert.equal(L.SEQUENCES.length,10);
 assert.equal(new Set(L.SEQUENCES.map(z=>z.id)).size,10);
 assert.match(source('niveau4.html'),/niveau4\.js/);
 assert.match(source('niveau4bis.html'),/niveau4bis\.js/);
 assert.match(source('niveau4bis.js'),/m04bis-art\.js/);
 assert.doesNotMatch(source('niveau4bis.js'),/['"]\.\/m04-art\.js/);
 assert.notDeepEqual(L.START,Canon.START);
 assert.match(source('m04bis-art.js'),/terminal-pink\.glb/);
});
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
function setup(hero){
 const game=new ArenaGame(L.buildCollisions(),()=>.43,L.createTraversal(),hero);
 const mission=createM04Mission({game,characterId:hero});mission.start();
 const interact=id=>{const p=L.INTERACTIONS.find(i=>i.id===id);Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y});return mission.interact();};
 const clear=(keep=false)=>{game.enemies=game.enemies.filter(e=>keep&&e.guardian);mission.update();};
 const advance=sec=>{game.time+=sec;mission.update();};
 return {mission,game,interact,clear,advance};
}
test('saved badge, caserne doors and canonical enemy roster restore for both heroes with no campaign writes',()=>{
 const storage=store();storage.setItem('pink-wars-last-cleared','12');
 for(const hero of ['ghju','lylu']){
  let {mission,game,interact,clear,advance}=setup(hero);
  assert.ok(interact('poste')); assert.equal(mission.stageId,'sas');
  assert.ok(interact('scanner'));assert.equal(mission.groups().cour.alive,5);
  game.player.hp=47;game.ammo[0]=4;assert.ok(writeJanusCheckpoint(storage,hero,mission.exportCheckpoint()));
  const saved=readJanusCheckpoint(storage,hero),old=storage.getItem(JANUS_CHECKPOINT+hero);
  const retry=setup(hero);assert.ok(retry.mission.restoreCheckpoint(saved));assert.equal(retry.mission.groups().cour.alive,5);
  assert.equal(retry.game.player.hp,47);assert.equal(retry.game.ammo[0],4);
  assert.equal(storage.getItem(JANUS_CHECKPOINT+hero),old);
  assert.equal(retry.mission.restoreCheckpoint({...saved,hero:hero==='ghju'?'lylu':'ghju'}),false);
  clear();assert.equal(mission.stageId,'relais');
  for(const [rel,x,area] of [['relais-ouest',-60,'hangar'],['relais-est',55,'atelier']]){
   Object.assign(game.player,{x,z:28});mission.update();assert.equal(mission.groups()[area].alive,5);
   clear();assert.ok(interact(rel));assert.equal(mission.exportCheckpoint(),null);
   Object.assign(game.player,{x:0,z:30});advance(8);advance(12);advance(4);clear();
   assert.ok(mission.done.includes(rel));
  }
  assert.equal(mission.stageId,'maintenance');Object.assign(game.player,{x:0,z:-45});mission.update();assert.equal(mission.guardian.shield,.12);
  for(let i=1;i<=3;i++){assert.ok(interact('stab-'+i));advance(5);advance(5);clear(true);advance(16);advance(4);clear(true);}
  assert.equal(mission.guardian.shield,1);clear();assert.equal(mission.stageId,'journal');
  assert.ok(interact('console'));assert.equal(mission.completed,true);
 }
 assert.equal(storage.getItem('pink-wars-last-cleared'),'12');
});

test('quay equipment has solid footprints and does not obstruct the inspection lane',()=>{
 const shapes=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.equal(shapes.filter(o=>o.kind==='quay-med-trolley').length,2);
 assert.equal(shapes.filter(o=>o.kind==='quay-breakers').length,2);
 assert.equal(shapes.filter(o=>o.kind==='quay-canopy-post').length,6);
 assert.equal(shapes.filter(o=>o.kind==='sas-service-partition').length,2);
 assert.equal(shapes.filter(o=>o.kind==='sas-frame-post').length,4);
 for(const z of [74,71.8,69.56,65.6,62]){
  const blocks=shapes.filter(o=>(o.y||0)<1.65 && Math.abs(z-o.z)<o.hz+.24 && Math.abs(o.x)<o.hx+.70);
  assert.deepEqual(blocks.map(o=>o.kind),[], 'clear center of sas at z='+z);
 }
 assert.equal(Canon.buildCollisions().some(o=>o.kind==='quay-med-trolley'),false);
});
