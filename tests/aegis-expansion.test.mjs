import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {extendAegisLayout,AEGIS_WINGS} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';

const original=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url),'utf8'));

test('AEGIS preserves apartment stations and enables round trips to every sector',()=>{
 const layout=structuredClone(original);
 replaceHideoutBathroom([],layout);
 extendAegisLayout(layout);
 assert.deepEqual(layout.stations.slice(0,original.stations.length),original.stations);
 assert.deepEqual(layout.showcase,original.showcase);
 assert.equal(layout.rooms.length,original.rooms.length+4);

 extendRefugeLayout(layout);
 normalizeDistrictPlan(layout);
 const nav=createHideoutNavigation(layout);
 for(const room of AEGIS_WINGS){
  assert.ok(nav.free(room.entry.x,room.entry.z),room.id+' entry');
  assert.ok(nav.path(layout.spawn,room.entry)?.length,room.id+' outbound');
  assert.ok(nav.path(room.entry,layout.spawn)?.length,room.id+' inbound');
 }
 assert.ok(!nav.free(27,0));
 assert.ok(!nav.free(-27,0));
 const count=layout.colliders.length;
 extendAegisLayout(layout);
 assert.equal(layout.colliders.length,count);
});
