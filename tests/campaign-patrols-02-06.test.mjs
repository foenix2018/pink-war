import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,segmentBox} from '../dist/game-logic.js';
import {createMarketEncounter} from '../dist/m02bis-market-play.js';
import {reconstructionOpening as C3} from '../dist/m03-reconstruction-layout.js';
import {sectorObstacles,sectorTraversal} from '../dist/m03-reconstruction-sector.js';
import {createM03Mission} from '../dist/m03-mission.js';
import * as C4 from '../dist/m04bis-layout.js';
import {createM04Mission} from '../dist/m04bis-mission.js';

function clearRound(e,obstacles,inside){
 const points=e.patrolRoute.points;
 for(let i=0;i<points.length;i++){
  const [x,z]=points[i], [nx,nz]=points[(i+1)%points.length];
  assert.ok(inside(x,z));
  assert.equal(obstacles.some(o=>!o.walkableSurface&&segmentBox(
   {x,y:.55,z},{x:nx,y:.55,z:nz},{...o,hx:o.hx+e.radius,hz:o.hz+e.radius})!==null),false,e.form+' '+[x,z,nx,nz]);
 }
}
function checkMotion(game,e){
 const [x,z]=[e.x,e.z];
 for(let i=0;i<35;i++)game.step(1/60,{});
 assert.ok(Math.hypot(e.x-x,e.z-z)>.3,e.form+' '+e.awareness);
}

test('02: scout, runner and watcher circuits are present before the clinic interaction, without a second spawn',()=>{
 const api=createMarketEncounter({T,hero:'ghju',scene:new T.Scene(),stage:()=>7});
 api.streetStart(10,{x:0,z:68,yaw:0});
 const g=api.game;
 assert.deepEqual(g.enemies.map(e=>e.form),['stalker','scuttler','seer','scuttler','stalker']);
 for(const e of g.enemies)clearRound(e,g.obstacles,(x,z)=>Math.abs(x)<13&&z<48);
 checkMotion(g,g.enemies[0]);
 const before=g.enemies.map(e=>e.id);
 assert.ok(api.useStreet({x:0,z:53,y:0,yaw:0}));
 assert.deepEqual(g.enemies.map(e=>e.id),before);
 assert.ok(!api.useStreet({x:-8,z:14,y:0,yaw:0}));
 g.enemies.length=0;
 assert.ok(api.useStreet({x:-8,z:14,y:0,yaw:0}));
});

test('03: loading depot has two optional patrols that leave the escort and required encounter untouched',()=>{
 const bundles=Object.assign({},...['ouverture','logistique','relais','terminus'].map(key=>
  JSON.parse(readFileSync(new URL('../dist/assets/m03-reconstruction/'+key+'.json',import.meta.url))).bundles));
 const base=sectorObstacles({bundles}),traversal=sectorTraversal({bundles});
 const g=new ArenaGame(base,()=>.5,traversal,'lylu');
 const m=createM03Mission({game:g,characterId:'lylu',layout:C3,base});
 m.start();assert.equal(g.enemies.length,0);
 const save=stageId=>({stage:C3.STAGE_INDEX[stageId],stageId,done:[],opened:[],reads:[],said:[]});
 assert.ok(m.loadCheckpoint(save('atelier')));
 const rounds=g.enemies.filter(e=>e.patrolRoute);
 assert.deepEqual(rounds.map(e=>e.form),['stalker','seer']);
 rounds.forEach(e=>clearRound(e,g.obstacles,(x,z)=>C3.areaAt(x,z)==='depot'));
 checkMotion(g,rounds[0]);
 assert.ok(m.loadCheckpoint(save('escorte')));
 assert.equal(g.enemies.filter(e=>e.patrolRoute).length,0);
});

test('04: a listening sentry is on the other side of the scanner and is never part of the five compulsory defenders',()=>{
 const g=new ArenaGame(C4.buildCollisions(),()=>.43,C4.createTraversal(),'ghju');
 const m=createM04Mission({game:g,characterId:'ghju'});m.start();
 const interact=id=>{const it=C4.INTERACTIONS.find(i=>i.id===id);Object.assign(g.player,{x:it.x,z:it.z,elevation:it.y});return m.interact();};
 assert.equal(g.enemies.length,0);assert.ok(interact('poste'));
 const e=g.enemies.find(e=>e.patrolRoute);
 assert.equal(e.form,'listener');clearRound(e,g.obstacles,(x,z)=>C4.areaAt(x,z)==='cour');checkMotion(g,e);
 assert.ok(interact('scanner'));assert.equal(m.alive('cour'),5);
 g.enemies=[e];m.update();
 assert.equal(m.stageId,'relais');assert.equal(g.enemies.length,0);
});

test('06: forge service routes fit the machinery and keep the three breaker waves unchanged',async()=>{
 const L=await import('../dist/m06-layout.js');
 const {createM06Mission}=await import('../dist/m06-mission.js');
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'lylu');
 const m=createM06Mission({game,characterId:'lylu'});
 const go=(x,z)=>{Object.assign(game.player,{x,z,elevation:0,grounded:true});m.update();};
 const use=id=>{const it=L.INTERACTIONS.find(e=>e.id===id);Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y,grounded:true});assert.equal(m.interact()?.id,id);};
 m.start();
 go(-40,84);game.enemies.length=0;use('cle');
 use('commande');game.time+=31;m.update();
 go(0,60);game.enemies.length=0;m.update();assert.equal(m.stageId,'varenne');
 const rounds=game.enemies.filter(e=>e.patrolRoute);
 assert.deepEqual(rounds.map(e=>e.form),['stalker','bulwark']);
 for(const e of rounds)clearRound(e,game.obstacles,(x,z)=>L.areaAt(x,z)==='chaine');
 checkMotion(game,rounds[0]);
 assert.deepEqual(['disj-1','disj-2','disj-3'].map(id=>L.HOLD_WAVES[id][0][1]),['ligne1','ligne2','ligne3']);
 assert.equal(m.n08,null);
});
