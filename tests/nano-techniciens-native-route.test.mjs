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
test('Native refuge navigation connects each technician C barracks, A canteen and B treatment room in both directions',()=>{
 const {nav,sleep,meal,work}=setup();
 for(const p of work.values())assert.ok(nav.free(p.x,p.z,p.y),`${p.id} standing target is obstructed`);
 for(const id of sleep.keys())for(const [name,a,b] of [['C→A',pos(sleep.get(id)),meal.get(id)],['A→B',meal.get(id),work.get(id)],['B→A',work.get(id),meal.get(id)],['A→C',meal.get(id),pos(sleep.get(id))],['C→B',pos(sleep.get(id)),work.get(id)],['B→C',work.get(id),pos(sleep.get(id))]]){
  const path=nav.path(a,b);assert.ok(path?.length,`${id} ${name} disconnected`);const first=path[0],d=gap(a,first);if(d>=1.6){const n=Math.max(1,Math.ceil(d/.15));for(let i=0;i<=n;i++){const f=i/n;assert.ok(nav.free(a.x+(first.x-a.x)*f,a.z+(first.z-a.z)*f,(a.y??a.elevation??0)+((first.y??first.elevation??0)-(a.y??a.elevation??0))*f),`${id} ${name} initial shortcut obstructed`);}}assert.ok(gap(b,path.at(-1))<1.6,`${id} ${name} destination outside travel tolerance`);
 }
});
test('Native A→B path with a closed treatment room door holds resident until physical opening',()=>{
 const {nav,meal,work}=setup();const id=[...work.keys()][0],travel=createResidentTravel();let open=0,request=0;
 const door={...rdPoint(18.2,47),axis:'z',width:3.20,id:'nano-door'};
 travel.setNavigation(nav,{interlockedDoors:()=>[{...door,open,request:()=>request++}]});
 travel.assign(new Map([[id,meal.get(id)]]),0,{snap:true});travel.assign(new Map([[id,work.get(id)]]),0);
 let t=0,last=travel.pose(id);for(;t<120;t+=.1){travel.advance(t,{x:0,z:0,elevation:-4.6});const p=travel.pose(id);if(p.role==='walk'&&last.role==='walk')assert.ok(gap(last,p)<.15);last={...p};}
 assert.ok(request>0,'resident requested the actual room crossing');assert.ok(travel.pose(id).z>=door.z-.05,'resident stayed outside');open=1;
 for(;t<155;t+=.1)travel.advance(t,{x:0,z:0,elevation:-4.6});assert.ok(gap(travel.pose(id),work.get(id))<.05,'resident reached actual treatment post');
});

test('Native daily route advances both actors through C→A→B→A→C without walking jumps',()=>{
 const {nav,sleep,meal,work}=setup(),travel=createResidentTravel();travel.setNavigation(nav);let t=0;travel.assign(sleep,t,{snap:true});
 for(const dest of [meal,work,meal,sleep]){
  travel.assign(dest,t);let remaining=2400,last=new Map();
  while(remaining-->0){t+=.1;travel.advance(t,{x:0,z:0,elevation:-4.6});for(const id of dest.keys()){const p=travel.pose(id),prev=last.get(id);if(p.role==='walk'&&prev?.role==='walk')assert.ok(gap(prev,p)<.15,`${id} walking jumped`);last.set(id,{...p});}const state=travel.stats();if(!state.walking&&!state.waiting&&!state.blocked)break;}
  for(const [id,p] of dest){assert.equal(travel.pose(id).role,p.role,`${id} failed daily route (${p.role})`);assert.ok(gap(travel.pose(id),p)<.05);}
 }
});
