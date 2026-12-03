import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan,DISTRICT_ENTRIES,DISTRICT_PUBLIC_ROOMS} from '../dist/hideout-district-layout.js';
const source=()=>JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
test('residence has a private bathroom and no door into the two technical wings',()=>{
 const l=source();extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);const n=createHideoutNavigation(l);
 assert.equal(l.rooms.find(r=>r.id==='bain').access,'private');
 assert.ok(DISTRICT_PUBLIC_ROOMS.every(id=>l.rooms.find(r=>r.id===id).access==='public'));
 assert.ok(l.doors.some(d=>d.id==='bain'));assert.ok(!l.doors.some(d=>d.id==='armurerie'||d.id==='tenues'));
 for(const side of [-1,1])assert.ok(!n.free(4.55*side,1.25,0),side);
 assert.ok(!n.free(-10.9,-6.35,0));assert.ok(!n.free(10.9,-6.35,0));
});
test('all four sectors are open from the street and preserve links to live rooms',()=>{
 const l=source();extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);const n=createHideoutNavigation(l);
 const home=l.spawn;
 for(const id of ['bath','workshop','robots','weapons','outfits','gym-access','quarter-command','quarter-clinic','hub-archive','lounge','range']){
  const s=l.stations.find(s=>s.id===id),p=n.path(home,s);
  assert.ok(p?.length,id);
  const end=p.at(-1);assert.ok(Math.hypot(s.x-end.x,s.z-end.z)<s.radius,id+' station proximity');
  if(['workshop','robots','weapons','outfits','quarter-command','quarter-clinic'].includes(id))assert.ok(p.some(q=>q.z>12),id+' through district');
 }
 for(const d of Object.values(DISTRICT_ENTRIES))assert.ok(n.free(d.x,d.z,0),d.x);
});

import {refugeRoom,refugeSurface,mixRefugeActivity} from '../dist/aegis-refuge-acoustics.js';
test('the outside passage has recorded wind and metallic steps without bleeding into the home',()=>{
 const street={x:0,z:15.10,elevation:0},home={x:0,z:8.9,elevation:0};
 assert.equal(refugeRoom(street),'district-street');assert.equal(refugeSurface(street),'metal');
 assert.ok(mixRefugeActivity(street).sources.some(s=>s.kind==='wind'));assert.ok(!mixRefugeActivity(home).sources.some(s=>s.kind==='wind'));
});
