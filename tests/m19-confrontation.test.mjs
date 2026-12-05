import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ORDRE_CORE_TOWERS,ordreCoreCollisions,ordreEncounter} from '../dist/m19-confrontation.js';
import {createOrdreProjection} from '../dist/m19-projection.js';
import {createCoreShowpiece} from '../dist/m19-core-showpiece.js';
import {ORDRE_DISPLAY_RISE,ORDRE_DISPLAY_SCALE,ordreAisle,ordreDisplayCollisions} from '../dist/m19-ordre-chamber.js';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m19-layout.js';
import {footprintContains} from '../dist/world-collision.js';

const arena=t=>({name:'arena',total:50,remaining:50-t});
test('canonical reply precedes the game’s reinforcement window without changing the existing hold',()=>{
 assert.equal(L.HOLDS.arena,50);
 assert.equal(ordreEncounter(arena(2)).beat.speaker,'ORDRE');
 assert.match(ordreEncounter(arena(7)).beat.text,/répéter les erreurs/);
 assert.equal(ordreEncounter(arena(13)).beat.speaker,'GHJU');
 assert.equal(ordreEncounter(arena(17)).beat.speaker,'LYLU');
 assert.equal(ordreEncounter(arena(18.9)).reinforcing,false);
 assert.equal(ordreEncounter(arena(20.1)).reinforcing,true);
 assert.equal(ordreEncounter(arena(8),true).lip,0);
 assert.equal(ordreEncounter(null,false,true).level,.12);
});
test('the hologram takes independent speech, listening and loss-of-control states',()=>{
 const d=createOrdreProjection(T,{low:true});
 const {position:positions}=d.root.children[0].geometry.attributes;
 const resting=positions.array.slice();
 d.update(2,ordreEncounter(arena(2)),{near:true});assert.equal(d.stats().phase,'parole');assert.ok(d.stats().open>.01);
 const changed=[];
 for(let i=0;i<positions.count;i++)if(positions.getY(i)!==resting[i*3+1]||positions.getZ(i)!==resting[i*3+2])changed.push(i);
 assert.ok(changed.length>0&&changed.length<positions.count/4);
 assert.ok(changed.every(i=>Math.abs(resting[i*3]*ORDRE_DISPLAY_SCALE[0])<2&&resting[i*3+1]*ORDRE_DISPLAY_SCALE[1]>-2.6&&resting[i*3+1]*ORDRE_DISPLAY_SCALE[1]<-.9));
 assert.ok(positions.updateRanges[0].count<positions.array.length/2);
 d.update(2,ordreEncounter(arena(2),true),{near:true,reduced:true});assert.equal(d.stats().open,0);
 assert.deepEqual(positions.array,resting);
 d.update(13,ordreEncounter(arena(13)));assert.equal(d.stats().phase,'écoute');
 d.phase(true);d.update(1,ordreEncounter(null,false,true));assert.equal(d.stats().phase,'affaibli');d.dispose();
});
test('four towers are staged on the real floor without closing the central path or the objective stations',()=>{
 const t=L.createTraversal(),collisions=ordreCoreCollisions();
 for(const p of ORDRE_CORE_TOWERS)assert.equal(t.height(p.x,p.z,0,12.25),12);
 for(const p of L.objectiveStations().filter(p=>p.id.startsWith('s7')||p.id==='truth'))assert.ok(collisions.every(c=>!footprintContains(c,p.face.x,p.face.z,.48)));
 for(const p of L.GUIDES.flat().filter(p=>Math.abs(p.y-12)<1.9))assert.ok(collisions.every(c=>!footprintContains(c,p.x,p.z,.33)),JSON.stringify(p));
 const scene=new T.Scene(),v=createCoreShowpiece(T,scene,{low:true});
 assert.equal(v.stats().towers,4);assert.ok(v.stats().batches<=11);
 v.update(1,{neutralized:true,relays:3,player:{x:105,z:-85}});assert.match(v.stats().mode,/canal/);
 v.dispose();assert.equal(scene.children.length,0);
});
test('the ORDRE monument fits its chamber and its four steps support the player',()=>{
 const feature=L.MACHINES[0],room=L.ROOMS.find(r=>r.id==='sector-6');
 const colliders=L.buildCollisions();
 for(const part of ordreDisplayCollisions(feature)){
  assert.ok(colliders.some(c=>c.id===part.id));
  assert.ok(L.GUIDES.flat().every(p=>!footprintContains(part,p.x,p.z,.33)));
 }
 for(const low of [true,false]){
  const projection=createOrdreProjection(T,{low});
  const bounds=new T.Box3().setFromObject(projection.root);
  assert.ok(ORDRE_DISPLAY_RISE+bounds.max.y*ORDRE_DISPLAY_SCALE[1]<room.h);
  projection.dispose();
 }
 const hall=ordreAisle(feature);
 assert.equal(L.walkSurfaces(feature.x,hall.front-1)[0].surface,'metal');
 assert.equal(L.walkSurfaces(hall.left-.2,hall.front-1)[0].surface,'concrete');
 const game=new ArenaGame(colliders,()=>.5,L.createTraversal());
 game.nextWave=-1;game.mode='campaign';
 Object.assign(game.player,{x:feature.x,z:feature.z+6,elevation:feature.y,grounded:true,verticalSpeed:0});
 for(let i=0;i<220;i++)game.step(1/60,{x:0,z:-.65,yaw:0,moveYaw:0});
 assert.ok(game.player.grounded);
 assert.equal(game.player.elevation,feature.y+.8);
 assert.ok(game.player.z>feature.z+2.4&&game.player.z<feature.z+2.55);
});
