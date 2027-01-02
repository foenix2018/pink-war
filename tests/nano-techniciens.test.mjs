import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createResidentTravel} from '../dist/aegis-resident-travel.js';
import {nanoStaffWorking,nanoStaffActivity,addNanoTechnicianSchedule,NANO_TECHS,LEGACY_NANO_TECHS,nanoStaffReady} from '../dist/nano-techniciens.js';
import {rdLocal} from '../dist/aegis-rd-layout.js';
import {zcLocal} from '../dist/aegis-zone-c-layout.js';
const date=(h,m)=>new Date(2096,0,2,h,m);
const mealSlots=[{slot:'chair-1',role:'meal',x:1,y:-4.6,z:0},{slot:'chair-2',role:'meal',x:2,y:-4.6,z:0}];
const period=m=>m<390||m>=1350?'nuit':m<540?'petit-dejeuner':m<705?'matin':m<810?'dejeuner':m<930?'sieste':m<1110?'apres-midi':m<1230?'diner':'soiree';
const plan=(h,m)=>addNanoTechnicianSchedule(new Map(),period(h*60+m),{minute:h*60+m,zoneC:true,mealSlots});
test('Actual local shift starts/ends at 09.00, 11.45, 14.00, 18.30',()=>{
 for(const [h,m,active] of [[8,59,false],[9,0,true],[11,44,true],[11,45,false],[13,59,false],[14,0,true],[18,29,true],[18,30,false]]){
  assert.equal(nanoStaffWorking(date(h,m)),active);assert.equal(nanoStaffActivity(date(h,m))==='travail',active);const p=plan(h,m);assert.equal(nanoStaffReady([...p.values()]),active);
 }
 assert.equal(NANO_TECHS.length,2);assert.equal(new Set(NANO_TECHS.map(p=>p.id)).size,2);
 const work=plan(10,30);for(const q of work.values())assert.ok(rdLocal(q.x,q.z).x>=18.2);const bed=plan(3,0);for(const q of bed.values()){assert.equal(q.role,'sleep');assert.ok(zcLocal(q).s>45);assert.ok(q.stand);}
 assert.equal(new Set([...bed.values()].map(q=>q.slot)).size,2);
 for(const [h,m]of [[11,45],[12,0],[12,30],[18,30]])assert.ok([...plan(h,m).values()].every(p=>p.role==='meal'));
 const fallback=addNanoTechnicianSchedule(new Map(),'matin',{minute:600,nanoEnabled:false});assert.equal(nanoStaffReady([...fallback.values()],{nanoEnabled:false}),true);for(const q of fallback.values()){const old=LEGACY_NANO_TECHS.find(p=>p.id===q.id);assert.deepEqual([q.x,q.y,q.z,q.yaw],[old.x,old.y,old.z,Math.PI]);assert.ok(rdLocal(q.x,q.z).x<15);}
 const off=addNanoTechnicianSchedule(new Map(),'dejeuner',{minute:705,nanoEnabled:false,mealSlots});assert.ok([...off.values()].every(p=>p.role==='meal'));
});
test('Interlock holds technician at the closed door, then moves at walking speed, no teleport',()=>{
 const travel=createResidentTravel();let open=0,requests=0;const start={id:'tech1',x:0,y:-4.6,z:0,role:'staff-rd'},end={...start,x:3};
 travel.setNavigation({path:()=>[{x:0,y:-4.6,z:0},{x:1,y:-4.6,z:0},{x:2,y:-4.6,z:0},{x:3,y:-4.6,z:0}]},{interlockedDoors:()=>[{id:'secure',axis:'x',x:1.5,z:0,y:-4.6,width:3.8,open,request:()=>requests++}]});
 travel.assign(new Map([['tech1',start]]),0,{snap:true});travel.assign(new Map([['tech1',end]]),0);let t=0;for(;t<4;t+=.05)travel.advance(t,{x:2,z:5,elevation:-4.6});assert.ok(requests>0);const blocked=travel.pose('tech1').x;assert.ok(blocked<=1.5);assert.equal(travel.occupants().length,1);open=1;for(;t<10;t+=.05)travel.advance(t,{x:2,z:5,elevation:-4.6});assert.equal(travel.pose('tech1').x,3);
});
test('A temporarily blocked route is retried rather than teleporting offscreen',()=>{let reachable=false;const travel=createResidentTravel();const a={id:'x',x:0,z:0,y:0,role:'chat'},b={...a,x:2};travel.setNavigation({path:()=>reachable?[a,b]:null});travel.assign(new Map([['x',a]]),0,{snap:true});travel.assign(new Map([['x',b]]),.5);let t=.5;for(;t<5;t+=.05)travel.advance(t,{x:100,z:100,elevation:0});assert.equal(travel.pose('x').x,0);reachable=true;for(;t<18;t+=.05)travel.advance(t,{x:100,z:100,elevation:0});assert.equal(travel.pose('x').x,2);});
