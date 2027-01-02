// N-07 two-person work routine. Physical target coordinates use the actual
// authored Blender room, existing refuge resident travel and shift calendar.
// No new model, inventory, collider or independent movement engine.
import {RD_STAFF,rdPoint,rdLocal} from './aegis-rd-layout.js';
import {nanoStaffWorking,NANO_TECH_IDS} from './nano-techniciens.js';
const [A,B]=NANO_TECH_IDS;
const make=(id,name,x,z,yaw,look)=>Object.freeze({id,role:'staff-'+id,slot:id+'-'+name,
 ...rdPoint(x,z),yaw,nanoDuty:name,nanoLook:Object.freeze(rdPoint(...look))});
export const NANO_WORK_POSTS=Object.freeze({
 [A]:Object.freeze({
  console:make(A,'console',21.38,42,Math.PI,[22.43,42,1.22]),
  'reject-inspection':make(A,'reject-inspection',21.30,39.35,Math.PI,[23.42,38.10,.75]),
  exchange:make(A,'exchange',20.5,45.55,Math.PI/2,[20.5,48.45,1.45]),
 }),
 [B]:Object.freeze({
  console:make(B,'console',21.38,50.8,Math.PI,[22.43,50.8,1.22]),
  'substrate-inspection':make(B,'substrate-inspection',21.30,48.2,Math.PI,[25.3,48.2,1.18]),
  exchange:make(B,'exchange',20.5,48.45,-Math.PI/2,[20.5,45.55,1.45]),
 })
});
// Inspect one station at a time; colleagues meet on the room-side footpath,
// never on the central outside refuge aisle or the NOX cart transfer route.
export const NANO_WORK_STEPS=Object.freeze([
 {name:'console-initial',duties:['console','console'],dwell:20},
 {name:'rejets',duties:['reject-inspection','console'],dwell:13},
 {name:'console-a',duties:['console','console'],dwell:14},
 {name:'substrat',duties:['console','substrate-inspection'],dwell:15},
 {name:'console-b',duties:['console','console'],dwell:15},
 {name:'échange',duties:['exchange','exchange'],dwell:13},
 {name:'retour-console',duties:['console','console'],dwell:22},
].map(s=>Object.freeze({...s,duties:Object.freeze(s.duties)})));
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z,(p.y??p.elevation??0)-q.y);
function settled(p,target){return !!p&&p.id===target.id&&p.role===target.role&&gap(p,target)<.2;}
function post(id,name){return NANO_WORK_POSTS[id]?.[name]??null;}
export function nanoAssignedWorkPost(p){return p&&Object.values(NANO_WORK_POSTS[p.id]??{}).find(q=>settled(p,q))||null;}
/** Strict machine authorization: both are at legitimate physical work sites. */
export function nanoWorkReady(occupants=[],{minute=new Date(),enabled=true}={}){
 return !!enabled&&nanoStaffWorking(minute)&&NANO_TECH_IDS.every(id=>occupants.some(p=>p.id===id&&!!nanoAssignedWorkPost(p)));
}
/** Optional continuous supervision while a worker walks *between* assigned
 * sites, but not while arriving from barracks/canteen or leaving the room.
 * Requires prior valid nanoDuty metadata in the travel pose. */
export function nanoWorkSupervised(occupants=[],{minute=new Date(),enabled=true}={}){
 return !!enabled&&nanoStaffWorking(minute)&&NANO_TECH_IDS.every(id=>occupants.some(p=>{
  if(p.id!==id)return false;if(nanoAssignedWorkPost(p))return true;
  if(p.role!=='walk'||!post(id,p.nanoDuty))return false;
  const l=rdLocal(p.x,p.z);
  // Excludes room threshold, outside corridor, NOX dock and machinery.
  return l.x>=19.4&&l.x<=21.95&&l.z>=38.65&&l.z<=51.15&&Math.abs((p.y??p.elevation??0)+4.6)<.2;
 }));
}
export function createNanoWorkRoutine(){
 let active=false,step=0,settledAt=null,cycle=0,last=null;
 const current=()=>NANO_WORK_STEPS[step];
 const targets=()=>NANO_TECH_IDS.map((id,i)=>post(id,current().duties[i]));
 function update(t,minute,occupants=[],{enabled=true}={}){
  const wanted=enabled&&nanoStaffWorking(minute);
  if(!wanted){const changed=active;active=false;step=cycle=0;settledAt=last=null;return changed;}
  if(!active||last!=null&&t<last){active=true;step=cycle=0;settledAt=null;last=t;return true;}
  last=t;
  // Do not advance until both actually reached the locations. Long walks
  // from A/C, wardrobe transitions or blocked doors consume no dwell budget.
  if(!targets().every(q=>occupants.some(p=>settled(p,q)))){settledAt=null;return false;}
  settledAt??=t;
  if(t-settledAt<current().dwell)return false;
  step=(step+1)%NANO_WORK_STEPS.length;if(step===0)cycle++;
  settledAt=null;return true;
 }
 function apply(schedule){
  if(!active)return schedule;
  let changed=false;const result=new Map(schedule);
  for(const [i,target] of targets().entries()){
   const old=schedule.get(target.id);
   if(!old||old.role!==target.role)continue;
   result.set(target.id,{...old,...target,variant:old.variant,
    nanoExchange:target.nanoDuty==='exchange'?{partner:NANO_TECH_IDS[1-i],session:cycle}:null});
   changed=true;
  }
  return changed?result:schedule;
 }
 function snapshot(){return {active,step,cycle,stage:active?current().name:null,settledAt,targets:active?targets():[]};}
 return {update,apply,snapshot};
}
// Assert the original console positions remain the authored campaign posts.
for(const p of RD_STAFF){const q=post(p.id,'console');if(!q||gap(p,q)>1e-6)throw Error('AEGIS N-07 / poste de travail d’origine différent');}
