import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {parsePWM} from '../dist/blender-models.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {replaceDockFoyer,createCompanionDockArt} from '../dist/aegis-companion-docks.js';
import {installGymFurniture,createGymFinish,GYM_SERVICE_FURNITURE} from '../dist/aegis-gym-art.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan,pathViaInteriorDoor,APARTMENT_WINGS} from '../dist/hideout-district-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {OFFICE_DESKS,PLAN_TABLE} from '../dist/aegis-operations-art.js';

const source=()=>JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
test('retire only the centre obstruction and the four baked stair-step leads',()=>{
 const l=source(),raw=gunzipSync(readFileSync(new URL('../dist/assets/hideout/planque.pwm.gz',import.meta.url)));
 const p=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)).primitives;
 const r=replaceDockFoyer(p,l);assert.deepEqual(r,{pedestal:1902,flexibles:224,retiredColliders:1});
 assert.deepEqual(replaceDockFoyer(p,l),{pedestal:0,flexibles:0,retiredColliders:0});
 assert.equal(l.colliders.filter(b=>/^socle (GAB|CAR)/.test(b.kind)).length,2);
 for(const q of p)q.geometry.dispose();
});
test('direct interior route uses the dedicated door without a detour through another room',()=>{
 const l=source();replaceHideoutBathroom([],l);replaceDockFoyer([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);
 const nav=createHideoutNavigation(l),from=l.spawn;
 assert.ok(nav.clear({x:0,z:9.78,elevation:0},{x:0,z:4.72,elevation:0}));
 for(const id of ['workshop','robots','weapons','outfits','gym-access']){
  const s=l.stations.find(d=>d.id===id),route=pathViaInteriorDoor(nav,from,s),door=APARTMENT_WINGS.find(d=>d.id===s.room);
  assert.ok(route?.length&&route.every(r=>r.z<11.38),id);
  const gates=[from,...route].flatMap((q,i,a)=>{
   if(!i)return [];const p=a[i-1];
   return (p.x-door.x)*(q.x-door.x)<0?[p.z+(q.z-p.z)*(door.x-p.x)/(q.x-p.x)]:[];
  });
  assert.equal(gates.length,1,id);assert.ok(Math.abs(gates[0]-door.z)<.06,id);
 }
 for(const e of l.fitnessEquipment)assert.ok(nav.free(e.x,e.z,0)&&nav.path(from,e)?.length,e.id);
 for(const d of GYM_SERVICE_FURNITURE){assert.equal(l.colliders.find(x=>x.id===d.id).hx,d.w/2);assert.equal(l.colliders.find(x=>x.id===d.id).hz,d.d/2);}
 for(const id of ['quarter-command','quarter-clinic'])assert.ok(nav.path(from,l.stations.find(x=>x.id===id))?.length,id);
});
test('inactive docks idle with five points, only the real charging dock flares',()=>{
 const f=createCompanionDockArt(T,new Map(),{low:true}),m=f.snapshot();
 assert.equal(m.flexibles,4);assert.ok(m.triangles<3200);
 const p={x:0,z:8.9,elevation:0};
 for(const id of ['gaby','cara']){
  f.update(1.0,p,'charge-'+id);assert.deepEqual(f.snapshot().effects.filter(x=>x.active).map(x=>x.id),[id]);
  f.update(2.0,p,null);assert.ok(f.snapshot().effects.every(x=>x.points===5&&!x.active));
 }
 f.dispose();
});
test('office footprints fit seated work, and gym extras stay in a compact batch budget',()=>{
 const l=source();extendAegisLayout(l);
 assert.equal(OFFICE_DESKS.length,8);assert.ok(OFFICE_DESKS.every(x=>x.w>=1.40&&x.w<=1.65&&x.d>=.70&&x.d<=.74));
 assert.equal(l.colliders.filter(c=>c.kind==='AEGIS / bureau assis').length,8);
 assert.equal(l.colliders.filter(c=>c.kind==='AEGIS / chaise de bureau').length,8);
 assert.ok(PLAN_TABLE.w<4&&PLAN_TABLE.d<1.8);
 const f=createGymFinish(T,new Map(),{low:true}),s=f.snapshot();
 assert.equal(s.trainingControls,3);assert.equal(s.footStraps,2);assert.ok(s.batches<12&&s.triangles<3400);
 f.dispose();
});
