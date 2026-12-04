import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {extendFitnessLayout,FITNESS_PROGRAMS} from '../dist/hideout-fitness.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
test('gym has a separate open entrance, real partition and reachable aisle',()=>{
 assert.equal(l.gymRevision,1);
 const gym=l.rooms.find(r=>r.id==='gym'),work=l.rooms.find(r=>r.id==='atelier'),portal=l.portals.find(p=>p.id==='gym');
 assert.equal(gym.bounds[1],work.bounds[3]);assert.equal(portal.width,3.05);assert.ok(l.portals.some(p=>p.id==='atelier'));assert.ok(!l.doors.some(d=>d.id==='gym'||d.id==='atelier'));
 const nav=createHideoutNavigation(l);
 assert.ok(nav.free(4.55,7.65));assert.ok(nav.free(4.55,1.25));assert.ok(!nav.free(7.5,3.2));
 assert.ok(nav.free(6.35,7.65));assert.ok(nav.path({x:0,z:4.6},{x:6.35,z:7.65})?.length);
 for(const kind of ['Gym squat et banc','Gym rack haltères','Gym rameur','Gym casier']){
  const c=l.colliders.find(b=>b.kind===kind);assert.ok(c,kind);assert.ok(!nav.free(c.x,c.z),kind);
 }
 const w=l.stations.find(s=>s.id==='workshop');assert.ok(nav.inRoom(w,'atelier'));assert.ok(nav.free(w.x,w.z));assert.ok(nav.path({x:0,z:4.6},w)?.length);
});

test('the running deck and exercise mat fit the playable gym without closing its aisle or the rower approach',()=>{
 const world=structuredClone(l);
 replaceHideoutBathroom([],world);
 extendAegisLayout(world);extendRefugeLayout(world);normalizeDistrictPlan(world);
 extendFitnessLayout(world);
 const nav=createHideoutNavigation(world);
 for(const station of world.fitnessEquipment){
  assert.ok(nav.inRoom(station,'gym'),station.id);
  assert.ok(nav.free(station.x,station.z),station.id);
  assert.ok(nav.path(world.spawn,station)?.length,station.id+' approach');
 }
 const {x,z}=FITNESS_PROGRAMS.treadmill.anchor;
 assert.ok(!nav.free(x,z));
 const mat=FITNESS_PROGRAMS.mat.anchor;
 assert.ok(nav.free(mat.x,mat.z));
 assert.equal(world.fitnessEquipment.length,5);
});
