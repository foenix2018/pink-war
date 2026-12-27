import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal} from '../dist/m19bis-layout.js';
import {M19_PATROLS,createM19Patrols,m19PatrolPhase,patrolSpace} from '../dist/m19bis-interior-patrols.js';
const stages=[
 ['forge',{railDone:true},[12.5,-202,-3.03]],
 ['basin',{railDone:true,forgeDone:true},[12.5,-249,-3.07]],
 ['tunnel',{railDone:true,forgeDone:true,basinDone:true},[27.5,-307,-3.11]],
 ['data',{railDone:true,forgeDone:true,basinDone:true,tunnelDone:true,ascentDone:true},[83,-344.7,46.89]],
 ['threshold',{railDone:true,forgeDone:true,basinDone:true,tunnelDone:true,ascentDone:true,cathedralDone:true,factoryDone:true},[213,-344.7,46.89]]
];
const make=()=>{
 const g=new ArenaGame(COLLISIONS,()=>.5,createTraversal(),'ghju');g.configureWeaponAccess({mode:'campaign',level:19});g.nextWave=Infinity;g.toSpawn=0;g.enemies=[];return g;
};
function move(g,[x,z,elevation]){Object.assign(g.player,{x,z,elevation,grounded:true,verticalSpeed:0});}
test('all 15 authored enemies stand on the actual walking surface outside native geometry',()=>{
 for(const def of Object.values(M19_PATROLS))for(const s of def.units)assert.ok(patrolSpace(s,def.surface,COLLISIONS),JSON.stringify(s));
});
for(const [id,flags,pos] of stages)test(id+' starts only nearby on the correct elevation, without spawning duplicates',()=>{
 const g=make(),p=createM19Patrols({compact:true});
 assert.equal(m19PatrolPhase(flags),id);
 move(g,[pos[0],pos[1],pos[2]+8]);p.step(g,flags);assert.equal(p.snapshot(g).remaining,0);
 move(g,pos);p.step(g,flags);const first=p.snapshot(g);
 assert.ok(first.remaining>=1&&first.remaining<=2);
 for(let i=0;i<30;i++)p.step(g,flags);
 assert.deepEqual(p.snapshot(g).units.map(e=>e.id),first.units.map(e=>e.id));
 p.reset(g);assert.equal(g.enemies.length,0);
 p.step(g,flags);assert.equal(p.snapshot(g).remaining,first.remaining);
 assert.notEqual(p.snapshot(g).units[0].id,first.units[0].id);
});
test('profiles cap the living roster; transitions preserve existing factory and hall actors',()=>{
 for(const compact of [false,true]){
  const g=make(),state=createM19Patrols({compact}),flags=stages[2][1];
  g.enemies=[{id:'factory',hp:100},{id:'hall',hp:470}];move(g,[27.3,-309,-3.11]);state.step(g,flags);
  assert.equal(state.snapshot(g).remaining,compact?2:3);
  assert.equal(state.snapshot(g).max,compact?2:3);
  state.step(g,{...flags,tunnelDone:true});
  assert.deepEqual(g.enemies.map(e=>e.id),['factory','hall']);
 }
});
test('engine step updates existing live enemies and normal swept collision can hit one',()=>{
 const g=make(),state=createM19Patrols();move(g,[12.5,-202,-3.03]);state.step(g,stages[0][1]);
 const e=g.enemies[0],hp=e.hp;g.damageEnemy(e,14);assert.ok(e.hp<hp);
 const duration=.24;for(let t=0;t<duration;t+=1/60)g.step(1/60,{x:0,z:0});
 assert.ok(g.enemies.some(b=>b.id===e.id&&Number.isFinite(b.yaw)));
});
