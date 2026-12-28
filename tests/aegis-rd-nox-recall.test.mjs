import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout,createRefugeTraversal} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {installRDNoxStation,planRDRecallRoute,createRDRecall,RD_NOX_RECALL_TARGET,createRDResidentState,RD_NOX_WAYPOINTS} from '../dist/aegis-rd-nox.js';
import {rdPoint,isRDPortalObstacle} from '../dist/aegis-rd-layout.js';
import {createRDAirlock} from '../dist/aegis-rd-airlock.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
const fixture=()=>{let l=JSON.parse(fs.readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);l=installApartmentV3(l);installRDNoxStation(l,true);l.colliders=l.colliders.filter(c=>c.id!=='rd-access-infill'&&!isRDPortalObstacle(c));return l;};
const makeAirlock=()=>createRDAirlock(Object.fromEntries(['A_L','A_R','B_L','B_R'].map(x=>['RD_Door_'+x,{position:{x:0}}])));
const far={x:-100,z:-100,elevation:0};
test('recall route from every actual civilian Z2 stop arrives in workshop via real stairs, no unsupported jumps',()=>{
 const l=fixture(),n=createHideoutNavigation(l),tr=createRefugeTraversal();
 for(const start of RD_NOX_WAYPOINTS){
  const route=planRDRecallRoute(n,l,start);assert.ok(route?.length>300,JSON.stringify(start));let p=start,steps=0;
  for(const q of route){assert.ok(tr.surfaces(q.x,q.z).some(v=>Math.abs(v.height-q.elevation)<.001));assert.ok(Math.abs(q.elevation-p.elevation)<.42);if(q.elevation!==p.elevation)steps++;p=q;}
  assert.ok(steps>15);assert.ok(n.inRoom(route.at(-1),'atelier'));assert.deepEqual(route.at(-1),RD_NOX_RECALL_TARGET);
 }
});
test('recall respects repair gate and actual door controllers including both interlocked sas gates plus apartment/workshop doors',()=>{
 const l=fixture(),n=createHideoutNavigation(l),a=makeAirlock(),d=createHideoutDoorState(l),orders=new Set();
 const r=createRDRecall(n,l,{airlock:a,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:id=>{orders.add(id);d.open(id);}}),s=createRDResidentState();
 assert.equal(r.request(s,false),false);assert.equal(r.snapshot().phase,'indisponible');
 assert.equal(r.request(s,true),true);assert.equal(r.snapshot().phase,'rappel');assert.equal(r.request(s,true),true,'repeated recall does not restart');
 let reachedA=false,reachedB=false,moved=false,waited=false;
 for(let i=0;i<5000;i++){
  const p={...s};r.tick(s,.08,far);a.tick(.08,far,[s]);d.update(.08,far);
  assert.ok(Math.hypot(s.x-p.x,s.z-p.z)<=.086,'no teleport');
  const st=a.snapshot();assert.ok(st.a.open===0||st.b.open===0,'real interlock');
  if(st.a.open>.96)reachedA=true;if(st.b.open>.96)reachedB=true;
  if(r.snapshot().reason==='Porte en attente')waited=true;
  moved ||= s.moving;
  if(r.snapshot().phase==='arrivé')break;
 }
 assert.equal(r.snapshot().phase,'arrivé',JSON.stringify({s,recall:r.snapshot(),doors:d.snapshot()}));
 assert.ok(reachedA&&reachedB&&moved&&waited);assert.ok(orders.has('aegis-apartment'));assert.ok([...orders].some(id=>/atelier|workshop/i.test(id)),JSON.stringify([...orders]));
 assert.ok(!orders.has('aegis-range')&&!orders.has('aegis-mission'));assert.ok(n.inRoom(s,'atelier'));assert.ok(Math.hypot(s.x-RD_NOX_RECALL_TARGET.x,s.z-RD_NOX_RECALL_TARGET.z)<.02);
 const done={...s};assert.equal(r.request(s,true),true);r.tick(s,.08,far);assert.deepEqual(s,done);
});
test('recall pauses for player obstruction and may proceed only when approach clears',()=>{
 const l=fixture(),n=createHideoutNavigation(l),r=createRDRecall(n,l),s=createRDResidentState();
 const goal=planRDRecallRoute(n,l,s)[0],dx=goal.x-s.x,dz=goal.z-s.z;
 const k=.7/Math.hypot(dx,dz),player={x:s.x+dx*k,z:s.z+dz*k,elevation:s.elevation};
 assert.equal(r.request(s,true),true);
 const before={...s};for(let i=0;i<200;i++)r.tick(s,.08,player);
 assert.equal(r.snapshot().reason,'Passage occupé');assert.ok(Math.hypot(before.x-s.x,before.z-s.z)<.001);
 for(let i=0;i<30;i++)r.tick(s,.08,far);
 assert.ok(Math.hypot(before.x-s.x,before.z-s.z)>.5);
});
test('sas closure waits on the recalled resident just as for player, without allowing both open',()=>{
 const a=makeAirlock(),nox=rdPoint(0,7.6);a.request('b',{ensure:true});
 for(let i=0;i<80;i++)a.tick(.02,far,[nox]);assert.equal(a.snapshot().b.open,1);
 a.request('a',{ensure:true});for(let i=0;i<120;i++)a.tick(.02,far,[nox]);
 assert.equal(a.snapshot().a.open,0);assert.equal(a.snapshot().b.open,1);assert.equal(a.snapshot().pending,'a');
 for(let i=0;i<120;i++)a.tick(.02,far,[rdPoint(0,5)]);
 assert.equal(a.snapshot().a.open,1);assert.equal(a.snapshot().b.open,0);
});

test('radio duty walks through existing sas, then yields to the original workshop recall',async()=>{
 const {RADIO_NOX_POINT,RADIO_ROOM}=await import('../dist/refuge-radio-life.js');
 const l=fixture(),n=createHideoutNavigation(l),a=makeAirlock(),d=createHideoutDoorState(l);
 const r=createRDRecall(n,l,{airlock:a,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:id=>d.open(id)}),s=createRDResidentState();
 for(const start of RD_NOX_WAYPOINTS){const route=planRDRecallRoute(n,l,start,RADIO_NOX_POINT);assert.ok(route?.length>250);assert.deepEqual(route.at(-1),RADIO_NOX_POINT);}
 assert.equal(r.request(s,false,RADIO_NOX_POINT),false);
 assert.equal(r.request(s,true,RADIO_NOX_POINT),true);
 for(let i=0;i<5000;i++){const p={...s};r.tick(s,.08,far);a.tick(.08,far,[s]);d.update(.08,far);assert.ok(Math.hypot(s.x-p.x,s.z-p.z)<=.086);if(r.snapshot().phase==='arrivé')break;}
 assert.equal(r.snapshot().phase,'arrivé',JSON.stringify({s,recall:r.snapshot()}));assert.equal(r.snapshot().purpose,'radio');assert.ok(n.inRoom(s,RADIO_ROOM));
 assert.ok(Math.hypot(s.x-RADIO_NOX_POINT.x,s.z-RADIO_NOX_POINT.z)<.02);
 assert.equal(r.request(s,true),true);assert.equal(r.snapshot().purpose,'atelier');assert.equal(r.request(s,true,RADIO_NOX_POINT),false);
 for(let i=0;i<5000;i++){r.tick(s,.08,far);a.tick(.08,far,[s]);d.update(.08,far);if(r.snapshot().phase==='arrivé')break;}
 assert.equal(r.snapshot().phase,'arrivé',JSON.stringify({s,recall:r.snapshot()}));assert.ok(n.inRoom(s,'atelier'));
 assert.equal(r.request(s,true,RADIO_NOX_POINT),true,'explicit reassignment after workshop arrival');
});
