import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import * as L from '../dist/m15-layout.js';
import {createM15Mission} from '../dist/m15-mission.js';
import {NYX_APPROACH,NYX_ENTRY,NYX_DOOR,nyxLabCollision} from '../dist/m15-nyx-lab-spec.js';
import {NYX_GENERATORS} from '../dist/m15-nyx.js';
const stage=L.STAGES.findIndex(s=>s.id==='wave-b');
const done=L.INTERACTIONS.slice(0,stage).map(s=>s.id);
const store=(data={})=>{let v=JSON.stringify({version:1,stage,done,reads:[],...data});return {getItem:()=>v,setItem:(_,s)=>{v=s},removeItem:()=>{v=null}};};
const make=(storage=store({nyxReady:true}))=>{const game=new ArenaGame([],()=>.6,L.createTraversal());const mission=createM15Mission({game,storage});mission.start({resume:true});return {game,mission,storage};};
function point(game,p){Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y,grounded:true});}
function gate(game){return game.obstacles.find(o=>o.id==='m15-nyx-sas');}
test('distinct laboratory connected at grade and sas collision uses actual wall dimensions',()=>{
 const tr=L.createTraversal();
 for(let x=91;x<101;x+=.2)assert.equal(tr.height(x,NYX_DOOR.z),14,'walkable at '+x);
 assert.equal(L.areaAt(NYX_ENTRY.x,NYX_ENTRY.z),'nyx-lab');
 assert.equal(L.areaAt(125,-15),'arena');
 const start={x:95,z:-7,elevation:14};
 moveInArena(start,-3,0,.33,nyxLabCollision(false));
 assert(start.x>93.35,'closed sas stops movement');
 moveInArena(start,-3,0,.33,nyxLabCollision(true));
 assert(start.x<93,'open sas permits through movement');
});
test('old saves keep ordinary waves and do not spawn NYX on normal passage',()=>{
 const {game,mission}=make(store());
 point(game,{x:125,z:-15,y:14});
 mission.update();assert.equal(mission.nyx,null);assert(gate(game));
 assert.equal(mission.stageId,'wave-b');
 assert.equal(mission.nyxGate.ready,false);
});
test('arena engages only on entry; defeat unlocks return while canonical extraction stage waits',()=>{
 const {game,mission,storage}=make();
 point(game,{x:125,z:-15,y:14});mission.update();assert.equal(mission.nyx,null);assert(!gate(game));
 point(game,{x:92,z:-7,y:14});mission.update();assert.equal(mission.nyx,null);
 point(game,NYX_ENTRY);mission.update();assert.equal(mission.nyx.phase,1);assert.equal(mission.nyx.clones.length,3);assert(gate(game));
 assert(NYX_GENERATORS.every(g=>L.areaAt(g.x,g.z)==='nyx-lab'));
 const boss=game.enemies.find(e=>e.m15Nyx);assert(boss);boss.hp=0;mission.update();
 assert.equal(mission.stageId,'wave-b');assert.equal(mission.nyxGate.cleared,true);assert(!gate(game));
 assert(JSON.parse(storage.getItem()).nyxCleared);
 point(game,NYX_APPROACH);mission.update();
 assert.equal(mission.stageId,'evac');assert(!gate(game));assert(mission.done.includes('wave-b'));
});
test('legacy midboss and arena-cleared save migrate into dedicated room',()=>{
 let r=make(store({nyx:{hp:30000,isolated:[]}}));
 assert.equal(r.game.player.x,NYX_ENTRY.x);assert.equal(r.mission.nyx.phase,2);assert(gate(r.game));
 r=make(store({nyxReady:true,nyxCleared:true}));
 assert.equal(r.game.player.x,NYX_ENTRY.x);assert.equal(r.mission.nyx,null);assert(!gate(r.game));
 r.mission.restoreCheckpoint();assert.equal(r.game.player.x,NYX_ENTRY.x);assert(!gate(r.game));
});
