import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {AEGIS_FREIGHT_BAY,lowBedRockCenterY,REFUGE_STAIRS,REFUGE_STATIONS,createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';

test('AEGIS parks the physical freight tug on the service deck, clear of the stair and mission route',()=>{
 const layout=extendRefugeLayout(extendAegisLayout(JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)))));
 const b=AEGIS_FREIGHT_BAY,stairs=REFUGE_STAIRS[1],nav=createHideoutNavigation(layout),ground=createRefugeTraversal();
 const tug=layout.colliders.find(o=>o.id==='aegis-freight-tug'),cabinet=layout.colliders.find(o=>o.id==='aegis-freight-charger');
 assert.deepEqual([tug.x,tug.z,tug.y,tug.hx,tug.hz,tug.height],[b.x,b.z,b.y,b.w/2,b.d/2,b.h]);
 assert.equal(ground.height(b.x,b.z,0,b.y),b.y);
 assert.ok(b.x+b.w/2<stairs.x-stairs.width/2-.5);
 assert.equal(nav.free(b.x,b.z,b.y),false);
 assert.equal(nav.free(cabinet.x,cabinet.z,b.y),false);
 const landing={x:stairs.x,z:stairs.z1+.78,elevation:b.y},gate=REFUGE_STATIONS.find(o=>o.id==='mission');
 assert.equal(nav.free(landing.x,landing.z,landing.elevation),true);
 assert.ok(nav.path(landing,gate)?.length);
 assert.ok(nav.path(landing,layout.spawn)?.length);
});

test('rock envelopes no longer rise through the accessible service floor',()=>{
 for(const y of [-14.5,-12.8])for(const sx of [2.3,6])for(const sy of [2.3,4.3])for(const sz of [2.6,5.7]){
  assert.ok(lowBedRockCenterY(y,sx,sy,sz)+Math.hypot(sy*Math.cos(.19),Math.max(sx,sz)*Math.sin(.19))*1.26 <= AEGIS_FREIGHT_BAY.y-.30);
 }
});
