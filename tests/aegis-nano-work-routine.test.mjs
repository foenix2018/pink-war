import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installZoneCLayout,wrapZoneCNavigation} from '../dist/aegis-zone-c-layout.js';
import {installRDNanoLayout,isRDPortalObstacle,rdPoint} from '../dist/aegis-rd-layout.js';
import {addNanoTechnicianSchedule} from '../dist/nano-techniciens.js';
import {REFUGE_MEAL_SLOTS,REFUGE_BAR_SLOTS,REFUGE_SLEEP_SLOTS} from '../dist/aegis-resident-clock.js';
import {isRDCourFurnitureObstacle} from '../dist/aegis-rd-refuge-links.js';
import {createResidentTravel} from '../dist/aegis-resident-travel.js';
const original=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
const pos=p=>p.role==='sleep'?p.stand:p;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.y??a.elevation??0)-(b.y??b.elevation??0));
function setup(){
 const layout=structuredClone(original);
 replaceHideoutBathroom([],layout);extendAegisLayout(layout);extendRefugeLayout(layout);normalizeDistrictPlan(layout);installZoneCLayout(layout);installRDNanoLayout(layout);
 // Same loaded-geometry conditions as planque.js: old sealed wall and relocated furniture removed.
 layout.colliders=layout.colliders.filter(c=>c.id!=='rd-access-infill'&&!isRDPortalObstacle(c)&&!isRDCourFurnitureObstacle(c,true));
 const nav=wrapZoneCNavigation(createHideoutNavigation(layout),layout);
 const at=(period,minute)=>addNanoTechnicianSchedule(new Map(),period,{minute,zoneC:true,nanoEnabled:true,mealSlots:REFUGE_MEAL_SLOTS,barSlots:REFUGE_BAR_SLOTS,sleepSlots:REFUGE_SLEEP_SLOTS});
 return {nav,sleep:at('nuit',200),meal:at('dejeuner',720),work:at('matin',600)};
}
import {createNanoWorkRoutine,NANO_WORK_POSTS,NANO_WORK_STEPS,nanoWorkReady,nanoWorkSupervised} from '../dist/aegis-nano-work-routine.js';
import {N07_LOGISTICS,NANO_RECEIVER_COLLIDER} from '../dist/aegis-rd-nano-logistics.js';
import {rdLocal} from '../dist/aegis-rd-layout.js';
import {nanoStaffWorking} from '../dist/nano-techniciens.js';
const ids=Object.keys(NANO_WORK_POSTS);
test('All authored work posts have real navigation and avoid the NOX cart/rack service envelope',()=>{
 const {nav}=setup();
 for(const id of ids){
  const posts=Object.values(NANO_WORK_POSTS[id]);
  for(const p of posts){
   assert.ok(nav.free(p.x,p.z,p.y),p.slot+' obstructed');
   const l=rdLocal(p.x,p.z);assert.ok(l.z< N07_LOGISTICS.rackZ-N07_LOGISTICS.operatorOffset-1.6,p.slot+' intersects NOX operator');
   assert.ok(Math.hypot(p.x-NANO_RECEIVER_COLLIDER.x,p.z-NANO_RECEIVER_COLLIDER.z)>2);
  }
  for(const a of posts)for(const b of posts){if(a===b)continue;const path=nav.path(a,b);assert.ok(path?.length,a.slot+'→'+b.slot);assert.ok(gap(path.at(-1),b)<1.6);}
 }
});
test('Walk all seven steps using the actual resident travel, wait for both at posts, no teleport, and retain shift shutdown',()=>{
 const {nav,work,meal}=setup(),travel=createResidentTravel(),routine=createNanoWorkRoutine();
 travel.setNavigation(nav);let t=0;travel.assign(work,t,{snap:true});assert.equal(routine.update(t,600,travel.occupants()),true);
 let stage=-1,seen=new Set(),walked=0,previous=new Map();
 for(let i=0;i<5000;i++){
  t+=.1;
  if(routine.update(t,600,travel.occupants()))travel.assign(routine.apply(work),t);
  const s=routine.snapshot();if(s.step!==stage){stage=s.step;seen.add(stage);}
  travel.advance(t,{x:0,z:0,elevation:-4.6});
  for(const p of travel.occupants()){
   const prior=previous.get(p.id);if(p.role==='walk'&&prior?.role==='walk'){assert.ok(gap(prior,p)<.15,p.id+' jump');walked++;}previous.set(p.id,{...p});
  }
  if(s.settledAt!=null)assert.ok(nanoWorkReady(travel.occupants(),{minute:600}));
  if(s.cycle>=1)break;
 }
 assert.equal(seen.size,NANO_WORK_STEPS.length);assert.ok(walked>100);assert.ok(routine.snapshot().cycle>=1);
 assert.ok(routine.update(t,710,travel.occupants()));assert.equal(routine.snapshot().active,false);assert.equal(routine.apply(meal),meal);assert.equal(nanoWorkReady(travel.occupants(),{minute:710}),false);
});
test('No phantom activation before arrival, while off shift, or at a false/non-work post',()=>{
 const {work,meal}=setup();const routine=createNanoWorkRoutine();
 assert.equal(routine.update(0,600,[...meal.values()]),true);
 assert.equal(routine.update(100,600,[...meal.values()]),false);assert.equal(routine.snapshot().step,0);assert.equal(routine.snapshot().settledAt,null);
 assert.equal(nanoWorkReady([...work.values()],{minute:600}),true);assert.equal(nanoWorkReady([...work.values()],{minute:1110}),false);
 const p=routine.apply(work);const [a,b]=p.values();
 assert.equal(nanoWorkReady([{...a,x:a.x-1},b],{minute:600}),false);
 assert.equal(nanoWorkSupervised([{...a,role:'walk'},b],{minute:600}),true);
 assert.equal(nanoWorkSupervised([{...a,role:'walk',nanoDuty:null},b],{minute:600}),false);
 assert.equal(nanoWorkSupervised([{...a,role:'walk',...rdPoint(18,47)},b],{minute:600}),false);
 assert.equal(nanoWorkSupervised([{...a,role:'walk',...rdPoint(21.65,54.25)},b],{minute:600}),false);
 assert.equal(routine.update(101,710,[...p.values()]),true);assert.equal(routine.update(120,840,[...p.values()]),true);assert.equal(routine.snapshot().step,0);
});
