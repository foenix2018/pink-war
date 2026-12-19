import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {blackoutConceals} from '../dist/campaign-local-blackout.js';

function setup(form='seer') {
  const traversal={height:()=>.134,surfaces:()=>[],routes:[],lifts:[],bounds:{minX:0,maxX:55,minZ:-55,maxZ:0}};
  const game=new ArenaGame([],()=>.4,traversal);
  game.nextWave=Infinity;game.invulnerable=60;
  Object.assign(game.player,{x:26,z:-32,elevation:.134,crouched:true,grounded:true});
  let lamp='off';
  game.campaignVisualCover=p=>blackoutConceals(3,p,false,null,lamp);
  const spawn={id:1,form,x:21,z:-32,elevation:form==='probe'?3:.134,homeX:21,homeZ:-32,homeHeight:.134,
   hp:60,maxHp:60,tier:1,radius:.4,aimHeight:1.15,hitRadius:.6,grounded:true,yaw:Math.PI*1.5,patrolAngle:Math.PI*.5,
   patrolTimer:120,awareness:'patrol',lastSeenAt:-999,lastKnownX:21,lastKnownZ:-32,alertedUntil:0,attackTimer:2,speed:0};
  game.enemies.push(spawn);
  return {game,spawn,setLamp:value=>{lamp=value;},tick:(n=30)=>{for(let i=0;i<n;i++)game.step(1/60,{})}};
}

test('ground enemy cannot see in the blackout, hears noise, then resumes vision when lit',()=>{
 const {game,spawn,setLamp,tick}=setup();
 tick();assert.equal(spawn.awareness,'patrol');assert.equal(spawn.lastSeenAt,-999);
 assert.deepEqual(game.emitNoise('sprint',28),[spawn.id]);
 tick(1);assert.equal(spawn.awareness,'search');assert.equal(spawn.lastSeenAt,-999);
 setLamp('on');tick();assert.equal(spawn.awareness,'engaged');
 const old=spawn.lastSeenAt;setLamp('off');game.player.x+=1.2;tick();
 assert.equal(spawn.awareness,'search');assert.equal(spawn.lastSeenAt,old);assert.equal(spawn.lastKnownX,26);
});

test('probe also loses sight and leaving the blackout restores the normal sight rule',()=>{
 const {game,spawn,setLamp,tick}=setup('probe');
 tick();assert.equal(spawn.lastSeenAt,-999);
 setLamp('on');tick();assert.equal(spawn.awareness,'engaged');
 setLamp('off');tick();assert.notEqual(spawn.awareness,'engaged');
 game.player.z=-24;tick();assert.equal(spawn.awareness,'engaged');
});

test('an arena without a visual cover hook keeps its existing detection',()=>{
 const {game,spawn,tick}=setup();delete game.campaignVisualCover;
 tick();assert.equal(spawn.awareness,'engaged');
});

test('N11 checkpoint preserves one optional watch patrol on the correct floor',async()=>{
 const {createTraversal,buildCollisions}=await import('../dist/m11-layout.js');
 const {createM11Mission}=await import('../dist/m11-mission.js');
 const game=new ArenaGame(buildCollisions(),()=>.4,createTraversal());
 game.campaignArrivalPolicy=true;
 const memory={getItem:()=>JSON.stringify({version:1,stage:3,done:['access','civils','surveillance']})};
 const mission=createM11Mission({game,storage:memory});
 mission.start({resume:true});
 const group='ronde-vigie-hors-tension';
 assert.equal(mission.stageId,'barrage');assert.equal(mission.hasPowerCut,true);
 assert.equal(mission.alive('barrage'),0);
 assert.equal(mission.groups()[group].alive,1);
 const patrol=game.enemies.find(e=>e.m11Group===group);
 assert.equal(patrol.elevation,12);assert.equal(patrol.awareness,'patrol');assert.ok(!patrol.arrivalPending);
 mission.restoreCheckpoint();assert.equal(mission.groups()[group].alive,1);
});
