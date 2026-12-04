import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CANTEEN_COUNTER,CANTEEN_SERVICE_ID,canteenMenu} from '../dist/aegis-canteen-service.js';
import {createCanteenArt} from '../dist/aegis-canteen-art.js';
import {REFUGE_STAFF,REFUGE_STATIONS,REFUGE_HEIGHTS,extendRefugeLayout,refugeStationAction} from '../dist/aegis-refuge-layout.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {refugeLifePhase} from '../dist/aegis-refuge-life.js';
import {stationMenu} from '../dist/planque-vr-stations.js';
const source=()=>JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
test('service counter blocks its footprint but leaves dining, exit and the new counter station reachable',()=>{
 const l=source();extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);
 const nav=createHideoutNavigation(l),s=l.stations.find(d=>d.id===CANTEEN_SERVICE_ID);
 const b=l.colliders.find(x=>x.id===CANTEEN_COUNTER.id),outer={x:18.4,z:30.3,elevation:REFUGE_HEIGHTS[1]};
 assert.deepEqual([b.x,b.z,b.hx*2,b.hz*2,b.height],[CANTEEN_COUNTER.x,CANTEEN_COUNTER.z,CANTEEN_COUNTER.w,CANTEEN_COUNTER.d,CANTEEN_COUNTER.h]);
 assert.equal(nav.free(b.x,b.z,b.y),false);
 assert.ok(nav.inRoom(s,'canteen')&&nav.free(s.x,s.z,s.y));
 assert.ok(nav.path(outer,s)?.length&&nav.path(s,outer)?.length);
 for(const staff of REFUGE_STAFF.filter(s=>s.id.startsWith('canteen-'))){
  assert.ok(staff.z-.32>=16.3+.14);
  assert.ok(staff.z+.32<b.z-b.hz);
 }
 assert.equal(refugeStationAction(s.id),'rest');
 assert.ok(REFUGE_STATIONS.find(s=>s.id==='canteen'));
});
test('menu content follows chapters and VR uses ordinary regeneration without any nano charge',()=>{
 const phases=[[],[12],[12,17],[12,17,20]].map(refugeLifePhase);
 assert.equal(new Set(phases.map(p=>canteenMenu(p).dish)).size,4);
 let restCalls=0;
 const model=stationMenu(CANTEEN_SERVICE_ID,{profile:{completed:[12]},actions:{heal(rest){assert.equal(rest,true);restCalls++;}}});
 assert.match(model.body[0],/Bouillon chaud/);assert.equal(model.buttons.length,1);
 model.buttons[0].onSelect();assert.equal(restCalls,1);
});
test('the original service geometry is mobile-batched with three hotplates and two washing stations',()=>{
 const previous=globalThis.document;let writes=0;
 const c={fillRect(){writes++;},fillText(){},fillStyle:'',font:''};
 globalThis.document={createElement:()=>({getContext:()=>c})};
 try{
  const a=createCanteenArt(T,new Map(),REFUGE_HEIGHTS[1],{low:true}),m=a.snapshot();
  assert.ok(m.triangles<9500&&m.draws<=14);
  assert.equal(m.hotPositions,3);assert.equal(m.washBasins,2);assert.equal(m.trayReturn,true);
  const old=writes;a.update('quotidien');assert.equal(writes,old);a.update('veille');assert.ok(writes>old);
  assert.equal(a.snapshot().dish,canteenMenu('veille').dish);a.dispose();
 }finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;}
});
