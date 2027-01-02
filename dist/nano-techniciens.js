// AEGIS: shift schedule for the two existing rigged Zone B researchers.
// Time is the player's local wall clock, same eight periods as the refuge.
import {RD_STAFF,rdPoint,rdLabPoint} from './aegis-rd-layout.js';
import {ZC_DATA} from './aegis-zone-c-data.js';
import {zcPoint} from './aegis-zone-c-layout.js';
export const NANO_TECH_IDS=Object.freeze(['rd-research-nano','rd-research-armor']);
const ids=new Set(NANO_TECH_IDS);
export function nanoStaffWorking(now=new Date()){const m=typeof now==='number'?now:now.getHours()*60+now.getMinutes();return m>=540&&m<705||m>=840&&m<1110;}
export function nanoStaffActivity(now=new Date()){const m=typeof now==='number'?now:now.getHours()*60+now.getMinutes();return m<390||m>=1350?'nuit':m<540?'petit-dejeuner':m<705?'travail':m<810?'dejeuner':m<840?'sieste':m<1110?'travail':m<1230?'diner':'soiree';}
export function nanoStaffReady(occupants=[],{nanoEnabled=true}={}){return (nanoEnabled?NANO_TECHS:LEGACY_NANO_TECHS).every(post=>occupants.some(p=>p.id===post.id&&p.role===post.role&&Math.hypot(p.x-post.x,p.z-post.z,(p.y??0)-post.y)<.2));}
export const isNanoTechnician=p=>ids.has(typeof p==='string'?p:p?.id);
export const NANO_TECHS=Object.freeze(RD_STAFF.filter(isNanoTechnician).map(p=>Object.freeze({...p,role:'staff-'+p.id,variant:p.id.endsWith('nano')?'H_REPARATION':'H_FORUM'})));
// If the wing cannot be loaded retain the two original physical lab posts.
export const LEGACY_NANO_TECHS=Object.freeze(NANO_TECHS.map((p,i)=>Object.freeze({...p,...rdLabPoint(i===0?-5.3:3.55,34.84),yaw:Math.PI})));
// Reserve ground-floor rooms in the second barracks; existing agricultural
// workers use barracks 1. Stand coordinates come from the room's authored worker post.
const BEDS=Object.freeze([1,2].map(n=>{
 const key=`zc-baraque-2-0-room-${n}`,bed=ZC_DATA.colliders.find(p=>p.id===key+'-bed'),access=ZC_DATA.workers.find(p=>p.id===key+'-resident');
 const top=bed.h+.83,pos=zcPoint(bed.u,bed.s,top),foot=zcPoint(access.u,access.s,access.h);
 return Object.freeze({...pos,x:pos.x,y:pos.y,z:pos.z,slot:key+'-bed',role:'sleep',bed:key,tier:0,sleepAxis:'x',headX:pos.x-.84,stand:{x:foot.x,y:foot.y,z:foot.z},yaw:Math.PI/2,depth:bed.d,width:bed.w});
}));
function unusedSeats(all,occupied){const keys=new Set([...occupied.values()].map(q=>q.slot));return all.filter(q=>!keys.has(q.slot));}
export function addNanoTechnicianSchedule(schedule,period,{minute=0,zoneC=true,nanoEnabled=true,barSlots=[],sleepSlots=[],mealSlots=[]}={}){
 const map=new Map(schedule);let available=unusedSeats(mealSlots,map),bar=unusedSeats(barSlots,map),sleep=unusedSeats(zoneC?BEDS:sleepSlots,map);
 const activity=nanoStaffActivity(minute);
 for(const [i,p]of (nanoEnabled?NANO_TECHS:LEGACY_NANO_TECHS).entries()){
  let slot=p;
  const rest=()=>sleep.shift()??available.shift()??bar.shift()??({...p,role:'chat'});
  if(activity==='nuit'||activity==='sieste')slot=rest();
  else if(['petit-dejeuner','dejeuner','diner'].includes(activity))slot=(activity==='diner'&&i===1?bar.shift():null)??available.shift()??bar.shift()??rest();
  else if(activity==='soiree')slot=bar.shift()??available.shift()??rest();
  // Off-duty activities never inherit work gestures due to the global refuge period.
  else if(activity==='travail')slot=p;
  map.set(p.id,{...p,...slot,id:p.id,variant:p.variant,slot:slot.slot??p.id});
 }
 return map;
}
export function nanoInterlockedDoors(rd,zoneC){
 const out=[];const a=rd?.airlock?.snapshot?.();for(const [id,z]of [['a',2.4],['b',7.6]])if(a){const p=rdPoint(0,z);out.push({id:'resident-rd-'+id,...p,axis:'x',width:3.8,open:a[id].open,request:()=>rd.airlock.request(id,{ensure:true})});}
 const c=zoneC?.airlock?.snapshot?.();for(const [id,s]of [['outer',0],['inner',8.5]])if(c){const p=zcPoint(0,s);out.push({id:'resident-zc-'+id,...p,axis:'x',width:3.8,open:c[id].open,request:()=>{if(!c.prepared){void zoneC.ensure();return false;}return zoneC.airlock.request(id,{ensure:true});}});}
 return out;
}
