// Planque: the same two hall spheres visit the existing maintenance station.
// Uses the conservative apartment flight-clearance grid and actual moving doors.
import {createLE0FlightGrid,LE0_FLIGHT} from './hideout-le0.js?v=hall-2';
import {COMPANION_DOCKS} from './aegis-companion-docks.js';
import {WORKSHOP_ROBOT_APPROACH} from './aegis-workshop-placement.js';
import {segmentBox} from './world-collision.js';
const ids={'gab-1':'gaby','car-14':'cara'};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=p=>({x:p.x,z:p.z});
const Y=LE0_FLIGHT.height,R=LE0_FLIGHT.radius;
export function createRefugeSphereDispatch({layout,doorStates=()=>[],doorBodies=()=>[],openDoor=()=>{},onStatus=()=>{}}){
 const states=Object.fromEntries(COMPANION_DOCKS.map(d=>[d.id,{id:d.id,...point(d),phase:'standby',route:[],yaw:0,away:0}]));
 const home=id=>COMPANION_DOCKS.find(d=>d.id===id);
 const departure=id=>({...point(home(id)),z:home(id).z+.6});
 let grid=null,gridColliders=null,door=null;
 function getGrid(){if(!grid||gridColliders!==layout.colliders){grid=createLE0FlightGrid(layout);gridColliders=layout.colliders;}return grid;}
 const read=id=>states[ids[id]||id];
 function phase(s,value){s.phase=value;s.away=0;onStatus(s.id,value);}
 function plan(s,target){
  getGrid();
  const p=grid.path(s,target);
  if(!p||distance(p.at(-1)||s,target)>.015)return false;
  s.route=p;return true;
 }
 function request(id){
  const s=read(id);if(!s||Object.values(states).some(s=>s.phase!=='standby'))return false;
  getGrid();
  const via=departure(s.id);
  if(!grid.clear(s,via,Y))return false;
  const route=grid.path(via,WORKSHOP_ROBOT_APPROACH);
  if(!route||distance(route.at(-1),WORKSHOP_ROBOT_APPROACH)>.015)return false;
  s.route=[via,...route];s.launch=1.4;
  phase(s,'arriving');return true;
 }
 function startReturn(s){
  if(distance(s,home(s.id))<.015){s.x=home(s.id).x;s.z=home(s.id).z;s.route=[];s.wantReturn=false;phase(s,'standby');return true;}
  getGrid();
  const via=departure(s.id);
  if(distance(s,home(s.id))<.61&&grid.clear(s,home(s.id),Y))s.route=[point(home(s.id))];
  else{if(!grid.clear(via,home(s.id),Y)||!plan(s,via))return false;s.route.push(point(home(s.id)));}
  s.wantReturn=false;phase(s,'returning');return true;
 }
 function recall(id){
  const s=read(id);if(!s||s.phase==='standby')return false;
  if(s.phase==='returning'&&!s.wantReturn)return true;
  s.wantReturn=true;s.route=[];s.launch=0;
  if(!startReturn(s))phase(s,'returning');
  return true;
 }
 function recallAll(){let count=0;for(const s of Object.values(states))if(recall(s.id))count++;return count;}
 function update(dt,{player,leo,active=true}={}){
  if(!active||!Number.isFinite(dt)||dt<=0)return;
  dt=Math.min(.10,dt);
  for(const s of Object.values(states)){
   if(s.phase==='standby')continue;
   if(s.wantReturn){s.retryReturn=Math.max(0,(s.retryReturn||0)-dt);if(s.retryReturn===0){s.retryReturn=.75;startReturn(s);}if(s.wantReturn||s.phase==='standby')continue;}
   s.retry=Math.max(0,(s.retry||0)-dt);
   if(s.launch>0){s.launch=Math.max(0,s.launch-dt);continue;}
   if(s.phase==='docked'){
    const inWorkshop=player&&Math.abs(player.elevation||0)<.85&&player.x>4.55&&player.x<10.75&&player.z>3.1&&player.z<11.45;
    s.away=inWorkshop?0:s.away+dt;
    if(s.away>15)recall(s.id);
    continue;
   }
   const goal=s.route[0];
   if(!goal){phase(s,s.phase==='arriving'?'docked':'standby');continue;}
   const d=distance(s,goal);
   if(d<1e-8){s.route.shift();continue;}
   const v=Math.min(d,dt*1.25),next={x:s.x+(goal.x-s.x)*v/d,z:s.z+(goal.z-s.z)*v/d};
   // Open only the real workshop doorway, wait until leaves fully retract.
   door??=layout.doors.find(d=>d.id==='atelier'&&!d.manual);
   if(door){
    const normal=door.axis==='x'?'x':'z',along=normal==='x'?'z':'x';
    if(Math.abs(s[normal]-door[normal])<1.10&&Math.abs(s[along]-door[along])<door.width/2+.24){
     openDoor(door.id);
     if((doorStates().find(d=>d.id===door.id)?.open??0)<.96)continue;
    }
   }
   const a={x:s.x,y:Y,z:s.z},b={...next,y:Y};
   if(!grid.clear(s,next,Y)||doorBodies().some(c=>!c.noCollision&&c.height>0&&segmentBox(a,b,{...c,hx:c.hx+R,hz:c.hz+R,y:(c.y||0)-LE0_FLIGHT.above,height:c.height+LE0_FLIGHT.above+LE0_FLIGHT.below})!==null))continue;
   const people=[player,leo,...Object.values(states).filter(o=>o!==s)].filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.elevation??0)<.70);
   const obstacle=people.find(p=>distance(next,p)<.48&&distance(next,p)<distance(s,p)-.001);
   if(obstacle){
    // Replan around stationary occupants with the same conservative flight grid.
    if((s.retry??0)<=0){
     s.retry=.6;
     const returning=s.phase==='returning',target=returning?departure(s.id):WORKSHOP_ROBOT_APPROACH;
     const detour=grid.path(s,target,people);
     if(detour?.length&&distance(detour.at(-1),target)<.015)s.route=returning?[...detour,point(home(s.id))]:detour;
    }
    continue;
   }
   s.yaw=Math.atan2(next.x-s.x,next.z-s.z);
   s.x=next.x;s.z=next.z;
   if(d-v<1e-8)s.route.shift();
  }
 }
 return{request,recall,recallAll,update,status(id){const s=read(id);return s&&{id:s.id,phase:s.phase,x:s.x,z:s.z,y:Y,yaw:s.yaw};},snapshot:()=>Object.fromEntries(Object.keys(states).map(id=>[id,{id,...point(states[id]),phase:states[id].phase,y:Y,yaw:states[id].yaw}]))};
}
