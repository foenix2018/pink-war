import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m16-layout.js';
import {createM16Mission} from '../dist/m16-mission.js';
import {SECURITY_SHUTTER as S,SECURITY_VIEWS,securityArchitecture,securitySignals,SECURITY_CLEAR_ISLANDS,SECURITY_REMOVED_PROP} from '../dist/m16-security-plan.js';

test('le vantail latéral est sur le vrai mur et ne bloque aucune arrivée de campagne',()=>{
 const mount=L.WALLS.find(p=>p.id.startsWith('security-')&&Math.abs(p.z-S.z)<.47&&Math.abs(p.x-S.x)+S.width/2<p.w/2);
 assert.ok(mount);assert.equal(S.y,mount.y);assert.ok(S.height<mount.h);
 const cols=L.buildCollisions({gateOpen:true});
 for(const c of securityArchitecture()){
  assert.deepEqual(cols.find(p=>p.id===c.id),c);
  if(c.y>15.9)continue;
  for(const [x,z] of [[30,-48],[30,-55],[30,-60],[30,-65],[39,-65],[43,-65],[46,-65]])
   assert.ok(Math.abs(x-c.x)>c.hx+1.50||Math.abs(z-c.z)>c.hz+1.50,c.id);
 }
 assert.equal(SECURITY_VIEWS.length,3);
 assert.ok(!cols.some(p=>p.id===SECURITY_REMOVED_PROP||SECURITY_CLEAR_ISLANDS.some(id=>p.id?.startsWith(id+'-'))));
 assert.equal(L.HOLDS.seal,25);
 const seal=L.objectiveStations().find(p=>p.id==='seal');assert.equal(seal.radius,3.2);
 for(const c of securityArchitecture())if(c.y<15.9)assert.ok(Math.abs(seal.face.x-c.x)>c.hx+.54||Math.abs(seal.face.z-c.z)>c.hz+.54);
});

test('la validation réelle active le verrou latéral et une restauration reproduit son état',()=>{
 const stage=L.INTERACTIONS.findIndex(p=>p.id==='seal');
 const initial={version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(p=>p.id),reads:[]};
 let saved=JSON.stringify(initial);const vals=[];
 const cols=L.buildCollisions({gateOpen:true});
 const game=new ArenaGame(cols,()=>.3,L.createTraversal());
 game.replaceObstacles=c=>{game.obstacles=c};
 const make=()=>createM16Mission({game,characterId:'ghju',campaign:true,storage:{getItem:()=>saved,setItem:(_,s)=>saved=s},hooks:{setLine:on=>vals.push(on)}});
 const mission=make();
 mission.start({resume:true});
 assert.equal(mission.stageId,'seal');assert.equal(vals.at(-1),true);
 const spot=L.objectiveStations().find(p=>p.id==='seal');
 Object.assign(game.player,{...spot.face,elevation:spot.y,grounded:true});
 game.enemies=[];
 mission.update();game.enemies=[];
 assert.equal(mission.interact()?.id,'seal');
 assert.equal(mission.hold.total,25);
 game.time+=26;mission.update();assert.equal(vals.at(-1),true);
 game.enemies=[];mission.update();assert.equal(mission.stageId,'arena');assert.equal(vals.at(-1),false);
 const restored=make();restored.start({resume:true});assert.equal(restored.stageId,'arena');assert.equal(vals.at(-1),false);
});

test('armé, en mouvement et verrouillé conservent trois états distincts et une valeur bornée',()=>{
 assert.equal(securitySignals(false,0).phase,'armed');
 assert.equal(securitySignals(true,.5).phase,'moving');
 assert.equal(securitySignals(true,1).phase,'locked');
 assert.notEqual(securitySignals(false,0).indicator,securitySignals(true,1).indicator);
 assert.equal(securitySignals(true,3).latch,1);
 assert.equal(securitySignals(false,-3).latch,0);
});
