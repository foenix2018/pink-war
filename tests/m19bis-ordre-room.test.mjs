import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal} from '../dist/m19bis-layout.js';
import {ORDRE_ROOM as P,createOrdreVisit,ordreNear,ordreWalk} from '../dist/m19bis-ordre-plan.js';
import {ORDRE_FILM_DURATION,ORDRE_FILM_LINES} from '../dist/m19-ordre-cinematic.js';
import {ORDRE_DISPLAY_RISE,ORDRE_DISPLAY_SCALE} from '../dist/m19-ordre-chamber.js';

test('closed gate holds the player; the running collider releases the same continuous floor',()=>{
 const visit=createOrdreVisit(),game=new ArenaGame([...COLLISIONS,visit.gate],()=>.5,createTraversal());
 game.state='playing';game.mode='campaign';game.nextWave=game.spawnTimer=Infinity;
 Object.assign(game.player,{x:351.2,z:P.z,elevation:P.y,grounded:true});
 const walk=(x,z)=>{for(let i=0;i<2000;i++){
  const dx=x-game.player.x,dz=z-game.player.z,d=Math.hypot(dx,dz);if(d<.28)break;
  const yaw=Math.atan2(-dx,-dz);
  game.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
 }};
 walk(358,P.z);assert.ok(game.player.x<visit.gate.x);
 for(let i=0;i<102;i++)visit.step(.025,true);
 assert.equal(visit.snapshot().access,1);
 walk(361,P.z);walk(P.relay.x-1.09,P.relay.z);assert.ok(ordreNear(game.player,P.relay));
 walk(381,P.z);walk(P.checkpoint.x,P.checkpoint.z);assert.ok(ordreNear(game.player,P.journal));
 assert.ok(Math.abs(game.player.elevation-P.y)<1e-8);
 walk(381,P.z);walk(363,P.z);walk(361,P.z+2.6);
 walk(356,P.z+2.6);assert.ok(Math.abs(game.player.x-356)<.3);
 walk(356,P.z-2.6);walk(352,P.z-2.6);
 assert.ok(Math.abs(game.player.x-352)<.3);
 assert.ok(Math.abs(game.player.elevation-P.y)<1e-8);
});
test('projection matches canonical height and scale and faces the real approach axis',()=>{
 assert.ok(Math.abs(P.projection.y-P.y-ORDRE_DISPLAY_RISE)<1e-8);
 assert.deepEqual(P.projection.scale,ORDRE_DISPLAY_SCALE);
 assert.equal(P.projection.yaw,-Math.PI/2);
 assert.ok(ordreWalk(P.checkpoint.x,P.checkpoint.z));
});
test('canonical subtitles run in order; closing and checkpoint restoration never replay them',()=>{
 const v=createOrdreVisit();assert.equal(v.close(),false);
 assert.equal(v.start(),true);assert.equal(v.start(),false);
 let elapsed=0;
 for(const id of ['protection','ghju-familles','lylu-survie']){const cue=ORDRE_FILM_LINES.find(c=>c.id===id);const next=(cue.at+cue.end)/2;v.step(next-elapsed);elapsed=next;assert.equal(v.snapshot().cue.beat.speaker,cue.speaker);}
 assert.equal(v.close(),false);v.step(ORDRE_FILM_DURATION);assert.equal(v.close(),true);
 v.reset(true,true);assert.equal(v.snapshot().complete,true);assert.equal(v.snapshot().cue.beat,null);
 assert.equal(v.snapshot().access,1);assert.equal(v.start(),false);
});

test('the relay display follows the existing visit and never asks for a second activation',async()=>{
 const {ordreRelayReadout}=await import('../dist/m19bis-ordre-art.js');
 const visit=createOrdreVisit();
 assert.equal(ordreRelayReadout(visit.snapshot()),'Canal en attente');
 visit.start();
 assert.equal(ordreRelayReadout(visit.snapshot()),'Réception du canal');
 visit.step(ORDRE_FILM_DURATION,true);
 assert.equal(ordreRelayReadout(visit.snapshot()),'Journal disponible');
 visit.close();
 assert.equal(ordreRelayReadout(visit.snapshot()),'Journal associé');
});

test('journal becomes ready only after the actual audition and stays recorded after restoring the finish',async()=>{
 const {ordreJournalReadout}=await import('../dist/m19bis-ordre-art.js');
 const visit=createOrdreVisit();
 assert.equal(ordreJournalReadout(visit.snapshot()),'En attente du canal');
 visit.start();
 visit.step(ORDRE_FILM_DURATION-.01);
 assert.equal(ordreJournalReadout(visit.snapshot()),'Canal en réception');
 assert.equal(visit.close(),false);
 visit.step(.011);
 assert.equal(ordreJournalReadout(visit.snapshot()),'Journal prêt');
 assert.equal(visit.close(),true);
 assert.equal(ordreJournalReadout(visit.snapshot()),'Rencontre consignée');
 visit.reset(true,true);
 assert.equal(ordreJournalReadout(visit.snapshot()),'Rencontre consignée');
});
test('the rib-mounted light array is symmetric, noncolliding and scales down for compact mode',async()=>{
 const {ordreFinishLayout}=await import('../dist/m19bis-ordre-finish.js');
 const {ORDRE_RIBS,ORDRE_FLOORS}=await import('../dist/m19bis-ordre-plan.js');
 const high=ordreFinishLayout(),low=ordreFinishLayout(true);
 assert.equal(high.rails.length,10);assert.equal(low.rails.length,6);
 for(const p of high.rails){
  assert.ok(ORDRE_RIBS.some(x=>Math.abs(p.x+.91-x)<1e-8));
  assert.ok(p.base<ORDRE_FLOORS[1].hz&&p.tip>6&&p.h0>5);
  assert.ok(high.rails.some(r=>r.x===p.x&&r.side===-p.side));
 }
 for(const p of high.markers){
  const z=P.z+p.dz;
  assert.ok(ordreWalk(p.x,z));assert.ok(Math.abs(p.dz)>4.8);
  assert.ok(Math.hypot(p.x-P.journal.x,z-P.journal.z)>P.journal.radius+.18);
 }
});
test('the Blender folded housings batch outside the original facial projection axis',async()=>{
 const {ORDRE_SCONCE}=await import('../dist/m19bis-ordre-sconce-mesh.js');
 const {detailOrdreFinish}=await import('../dist/m19bis-ordre-finish.js');
 const T=await import('../dist/vendor/three.webgpu.min.js');
 assert.ok(ORDRE_SCONCE.index.length>60);
 assert.ok(ORDRE_SCONCE.index.every(i=>i<ORDRE_SCONCE.position.length/3));
 const stats=detailOrdreFinish(T,{add:g=>g.dispose(),box:(k,x,y,z)=>{assert.ok(Math.abs(z-P.z)>4.8);},bar:(k,a,b)=>{assert.ok(a[1]>P.y+12&&b[1]>P.y+12);}});
 assert.deepEqual(stats,{rails:10,markers:6});
});
