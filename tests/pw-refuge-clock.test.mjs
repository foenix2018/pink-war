import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {AEGIS_ROUTINE_RESIDENTS,AEGIS_EXTRA_SEATS,createRefugeLife} from '../dist/aegis-refuge-life.js';
import {REFUGE_SLEEP_SLOTS,REFUGE_BAR_SLOTS,refugeDayPeriod,planRefugeResidents,placeSleepingResident} from '../dist/aegis-resident-clock.js';
import {REFUGE_DINING_CHAIRS,extendRefugeLayout,REFUGE_STAFF} from '../dist/aegis-refuge-layout.js';
import {createResidentTravel} from '../dist/aegis-resident-travel.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
const at=(h,m=0)=>new Date(2026,11,26,h,m);
test('clock follows device-local hour, including exact meal, nap and night boundaries',()=>{
 for(const [h,m,phase] of [[0,0,'nuit'],[6,29,'nuit'],[6,30,'petit-dejeuner'],[9,0,'matin'],[11,45,'dejeuner'],[13,30,'sieste'],[15,30,'apres-midi'],[18,30,'diner'],[20,30,'soiree'],[22,30,'nuit']])assert.equal(refugeDayPeriod(at(h,m)),phase);
});
for(const phase of ['quotidien','accueil','reparation','veille']){
 test(phase+': actual beds and actual bar/canteen seats, no duplicated people, story cast preserved',()=>{
  const roster=AEGIS_ROUTINE_RESIDENTS.filter(p=>p.phases.includes(phase));
  assert.equal(roster.length,AEGIS_EXTRA_SEATS.filter(p=>p.phases.includes(phase)).length+2);
  for(const period of ['nuit','petit-dejeuner','matin','dejeuner','sieste','apres-midi','diner','soiree']){
   const schedule=planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,phase,period),slots=[...schedule.values()];
   assert.equal(schedule.size,roster.length);assert.equal(new Set(slots.map(p=>p.slot)).size,slots.length);
   for(const p of slots){assert.ok(roster.some(r=>r.id===p.id));assert.ok([p.x,p.y,p.z].every(Number.isFinite));
    if(p.role==='sleep')assert.ok(REFUGE_SLEEP_SLOTS.some(b=>b.slot===p.slot&&b.y===p.y&&b.x===p.x));
    if(p.role==='bar')assert.ok(REFUGE_BAR_SLOTS.some(b=>b.slot===p.slot&&b.x===p.x&&b.z===p.z));
    if(['petit-dejeuner','dejeuner','diner'].includes(period)){
     assert.ok(['meal','bar'].includes(p.role));if(p.role==='meal')assert.ok(REFUGE_DINING_CHAIRS.some(c=>c.id===p.slot&&c.x===p.x&&c.z===p.z));
    }
   }
   if(period==='nuit')assert.ok(slots.filter(p=>p.role==='sleep').length>=roster.length-1);
   if(period==='sieste'){assert.ok(slots.some(p=>p.role==='sleep'));assert.ok(slots.some(p=>p.role==='lounge'));}
   if(['petit-dejeuner','dejeuner','diner'].includes(period)){assert.ok(slots.some(p=>p.role==='bar'));assert.ok(slots.some(p=>p.role==='meal'));}
  }
  for(const p of REFUGE_STAFF.filter(p=>!p.id.startsWith('habitant-')))assert.ok(!roster.some(r=>r.id===p.id));
 });
}
test('real bone transform places sleeper on both bunk tiers, face up and head near pillow',()=>{
 for(const legacy of [false,true])for(const slot of [REFUGE_SLEEP_SLOTS[0],REFUGE_SLEEP_SLOTS[4]]){
  const root=new T.Group(),head=new T.Group(),pelvis=new T.Group(),chest=new T.Group();head.position.y=1.74;pelvis.position.y=.9;chest.position.y=1.35;root.add(head,pelvis,chest);
  const bones=legacy?{Head:head,Pelvis:pelvis,Chest:chest}:{head,pelvis,spine2:chest};
  placeSleepingResident(T,root,bones,slot,{legacy});const pos=head.getWorldPosition(new T.Vector3()),face=new T.Vector3(0,0,legacy?1:-1).applyQuaternion(root.quaternion);
  assert.ok(face.y>.99);assert.ok(Math.abs(pos.z-slot.headZ)<.16);assert.ok(pos.y>slot.y+.05&&pos.y<slot.y+.26);
 }
});
function world(){const w=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));replaceHideoutBathroom([],w);extendAegisLayout(w);extendRefugeLayout(w);normalizeDistrictPlan(w);return w;}
for(const [from,to] of [['matin','dejeuner'],['nuit','petit-dejeuner'],['dejeuner','sieste'],['soiree','nuit'],['apres-midi','diner']]){
 test('actual refuge navigation: '+from+' → '+to+' via public sliding doors',()=>{
  const w=world(),navigation=createHideoutNavigation(w),t=createResidentTravel();
  const doors=w.doors.map(d=>({...d,y:d.y??0,open:0,hold:0}));
  t.setNavigation(navigation,{doors:()=>doors,openDoor:id=>{const d=doors.find(d=>d.id===id);assert.ok(!d.manual);d.hold=3;}});
  const a=planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,'accueil',from),b=planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,'accueil',to);
  t.assign(a,0);t.advance(0);t.assign(b,1);let walked=0;
  for(let f=0;f<18000;f++){
   for(const d of doors){d.hold=Math.max(0,d.hold-1/60);d.open=Math.max(0,Math.min(1,d.open+(d.hold?2.7:-1.45)/60));}
   t.advance(1+f/60,{x:0,z:0,elevation:0});walked=Math.max(walked,t.stats().walking);
  }
  assert.ok(walked>0);assert.deepEqual(t.stats(),{walking:0,waiting:0,blocked:0});
  for(const [id,p] of b)assert.deepEqual(t.pose(id),p);
 });
}
test('refuge clock reaches changed schedule without reloading and does not change cast count',async()=>{
 const root=new T.Group();let date=at(14,0);
 const life=createRefugeLife(T,root,{now:()=>date,loadCrowd:async()=>({scene:new T.Group()}),loadHumans:async()=>({clips:[],bodies:[]}),loadFeatured:async()=>{throw Error('test fixture');}});
 life.update(0);assert.equal(life.stats().period,'sieste');assert.ok(life.stats().asleep>0);const n=life.stats().scheduled.length;
 date=at(19,0);life.update(3);assert.equal(life.stats().period,'diner');assert.equal(life.stats().asleep,0);assert.equal(life.stats().scheduled.length,n);assert.equal(life.stats().seated,n);
 await life.ready;life.dispose();
});
