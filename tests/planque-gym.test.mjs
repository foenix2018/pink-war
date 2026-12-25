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

import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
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
 // Le tapis de sol et le sac se jugent sur le plan réel de l'appartement (rack d'haltères à l'ouest).
 const flat=structuredClone(world);installApartmentV3(flat);const real=createHideoutNavigation(flat);
 for(const station of flat.fitnessEquipment)assert.ok(real.free(station.x,station.z),station.id+' (appartement)');
 assert.equal(world.fitnessEquipment.length,6);
 assert.ok(world.fitnessEquipment.some(s=>s.id==="bag"),"le sac de frappe est un poste de la salle");
});

test('activity monitor is bolted to a solid gym partition away from both passages',async()=>{
 const {GYM_ACTIVITY_WALL,APARTMENT_WINGS}=await import('../dist/hideout-district-layout.js');
 const {installGymFurniture}=await import('../dist/aegis-gym-art.js');
 const world=structuredClone(l);
 replaceHideoutBathroom([],world);extendAegisLayout(world);extendRefugeLayout(world);normalizeDistrictPlan(world);installGymFurniture(world);extendFitnessLayout(world);
 const nav=createHideoutNavigation(world),p=GYM_ACTIVITY_WALL.mount;
 const wall=world.colliders.find(w=>w.id===GYM_ACTIVITY_WALL.id);
 assert.ok(wall,'the named wall exists as a solid in the actual refuge layout');
 assert.ok(Math.abs(p.x-wall.x)+.76<wall.hx-.025&&p.y-.415>wall.y&&p.y+.415<wall.y+wall.height);
 assert.ok(Math.abs((p.z-.147)-(wall.z+wall.hz))<.012,'back bracket rests against the wall');
 assert.equal(p.yaw,0,'screen faces the gym side of the partition');
 const door=APARTMENT_WINGS.find(d=>d.id==='gym');
 assert.ok(p.x-.76>door.x+.28,'the display and its backing are off the sliding-door plane');
 const station=world.stations.find(s=>s.id==='gym-access');
 assert.deepEqual({x:station.x,z:station.z},GYM_ACTIVITY_WALL.approach);
 assert.ok(nav.inRoom(station,'gym'));assert.ok(nav.free(station.x,station.z));
 assert.ok(nav.path(world.spawn,station)?.length);
 assert.ok(Math.hypot(station.x-p.x,station.z-p.z)<station.radius);
});
