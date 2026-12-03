import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ORDRE_CORE_TOWERS,ordreCoreCollisions,ordreEncounter} from '../dist/m19-confrontation.js';
import {createOrdreProjection} from '../dist/m19-projection.js';
import {createCoreShowpiece} from '../dist/m19-core-showpiece.js';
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
 d.update(2,ordreEncounter(arena(2)),{near:true});assert.equal(d.stats().phase,'parole');assert.ok(d.stats().open>.01);
 d.update(2,ordreEncounter(arena(2),true),{near:true,reduced:true});assert.equal(d.stats().open,0);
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
