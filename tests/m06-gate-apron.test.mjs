import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DOORS,HOLDS,INTERACTIONS,OBJECTIVE_STATIONS,buildCollisions,createTraversal} from '../dist/m06-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM06Mission} from '../dist/m06-mission.js';
const art=readFileSync(new URL('../dist/m06-art.js',import.meta.url),'utf8');

test('foundry apron is flush, keeps jamb protection outside the opening and retains the switch coordinates',()=>{
 const start=art.indexOf('  function finishFoundryGate()'),end=art.indexOf('  let daylight;',start);
 const boxes=[],floor=[],quads=[],mats=new Proxy({},{get:(_,key)=>key});
 const result=Function('DOORS','OBJECTIVE_STATIONS','M','box','floorRect','quad',art.slice(start,end)+';return finishFoundryGate();')
  (DOORS,OBJECTIVE_STATIONS,mats,(...a)=>boxes.push(a),(...a)=>floor.push(a),(...a)=>quads.push(a));
 assert.deepEqual(result,{seams:6,anchors:24,slots:20,guards:2,gateWidth:6});
 assert.ok(boxes.every(([,x1,x2,y1,y2])=>x1<x2&&y1<y2&&(x2<-3||x1>3)));
 assert.ok(floor.every(([,x1,x2,z1,z2,y])=>x1<x2&&z1<z2&&y<=.032));
 assert.equal(quads.length,10);
 assert.deepEqual(INTERACTIONS.filter(i=>i.id==='commande').map(({x,z})=>[x,z]),[[4.7,67.65]]);
});

test('both reinforcement windows and the thirty-second hold still lead to an open, traversable grille',()=>{
 const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal(),'ghju'),mission=createM06Mission({game});
 mission.start();game.nextWave=Infinity;game.invulnerable=1e9;
 const at=(x,z)=>Object.assign(game.player,{x,z,elevation:0});
 at(-34,84);mission.update();assert.equal(mission.stageId,'ferraille');
 game.enemies=[];at(-56,58.6);assert.equal(mission.interact()?.id,'cle');
 at(4.7,67.65);assert.equal(mission.interact()?.id,'commande');
 const start=game.time;assert.equal(HOLDS.commande,30);
 for(const t of [3.99,4.01,15.99,16.01,29.99]){game.time=start+t;mission.update();assert.ok(!mission.opened.includes('portail'));}
 game.time=start+30.01;mission.update();
 assert.ok(mission.opened.includes('portail'));assert.equal(mission.stageId,'coulee');
 at(0,68.4);for(let i=0;i<145;i++)game.step(1/60,{x:0,z:-1,yaw:0});
 assert.ok(game.player.z<65.4);
});

test('stationary shutters stop rewriting their graphical state',()=>{
 const start=art.indexOf('  function updateDoors('),end=art.indexOf('  // ---------- Interaction markers',start);
 const calls=[],door={d:{axis:'x',centre:0,fixed:66},open:0,state:'closed',model:{update(...args){calls.push(args);}}};
 const tick=Function('doors',art.slice(start,end)+';return updateDoors;')(new Map([['portail',door]]));
 for(let i=0;i<30;i++)tick(1/60,{x:0,z:68});assert.deepEqual(calls,[[0,true]]);
 door.state='open';for(let i=0;i<60;i++)tick(1/60,{x:0,z:68});
 assert.ok(calls.length>35&&calls.length<55);assert.deepEqual(calls.at(-1),[1,false]);
});
