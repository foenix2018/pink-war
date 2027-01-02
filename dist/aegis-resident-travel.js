// Reuse the refuge's navigation grid and real sliding doors; no new collider,
// character, mesh or per-frame path search. All coordinates are metres.
const floor=p=>p.y??p.elevation??0;
const point=p=>({x:p.x,z:p.z,y:floor(p)});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,floor(a)-floor(b));
const same=(a,b)=>gap(a,b)<.08&&a.role===b.role;
const stand=p=>p.role==='sleep'?(p.stand??{x:p.x,z:p.z+1.35,y:-4.6}):point(p);
// Accès imposé à un poste étroit (derrière un comptoir, dans une cabine) : suite de points entre le chemin libre et la place.
const acces=p=>p?.approche??[],seuil=p=>acces(p)[0]??stand(p);
const seated=p=>['meal','lounge','bar'].includes(p.role)||p.role==='rise';
export function createResidentTravel(){
 let nav=null,doors=null,openDoor=null,interlockedDoors=null,desired=new Map(),moving=new Map(),pending=[],last=-1,next=0;
 function setNavigation(value,options={}){nav=value;doors=options.doors;openDoor=options.openDoor;interlockedDoors=options.interlockedDoors;}
 function assign(schedule,t,{snap=false}={}){
  const before=desired;desired=schedule;
  if(snap){pending=[];moving.clear();next=t;return;}
  const waiting=new Map(pending.map(task=>[task.id,task]));pending=[];const previous=moving;moving=new Map();
  for(const [id,p] of desired){
   // A second wall-clock change must begin from what is actually visible,
   // not the old destination that a waiting resident never reached.
   // Un trajet déjà en cours vers la même place continue sans s'arrêter.
   const m=previous.get(id),w=waiting.get(id);
   if(m&&!m.blocked&&same(m.target,p)){m.target=p;moving.set(id,m);continue;}
   if(w&&same(w.target,p)){w.target=p;pending.push(w);continue;}
   const old=m?.pose??w?.old??before.get(id);
   if(old&&!same(old,p))pending.push({id,old,target:p,due:t+pending.length*.75});
  }
 }
 function advance(t,player){
  const dt=last<0||t<last?0:Math.min(.1,t-last);last=t;
  if(nav&&t>=next&&pending.length&&pending[0].due<=t){
   const task=pending.shift(),start=seuil(task.old),end=seuil(task.target),sortie=[...acces(task.old)].reverse(),entree=acces(task.target).slice(1).concat(acces(task.target).length?stand(task.target):[]);
   const route=nav.path(start,end);
   // Standing targets must be reached on real free floor, not by walking
   // from the grid's snapped endpoint through a console or a wall. Seating
   // and laying down retain their intentional contact offsets.
   const lastPoint=route?.at(-1);let endSafe=true;
   // Le dernier demi-mètre, contre un lit ou un établi, est un contact voulu : la grille garde 55 cm de marge, pas la personne.
   if(lastPoint&&nav.free&&!seated(task.target)&&gap(lastPoint,end)>.5){const d=gap(lastPoint,end),n=Math.max(1,Math.ceil(d/.12));for(let i=1;i<=n;i++){const f=i/n;if(!nav.free(lastPoint.x+(end.x-lastPoint.x)*f,lastPoint.z+(end.z-lastPoint.z)*f,floor(lastPoint)+(floor(end)-floor(lastPoint))*f)){endSafe=false;break;}}}
   // The native path simplifier omits its start point when the first
   // straight segment is clear (often 5+ metres in the treatment hall).
   // A clear long segment is legitimate walking, not a teleport.
   const portee=p=>seated(p)?2:1.6;let startSafe=route?.length&&gap(start,route[0])<portee(task.old);
   if(route?.length&&!startSafe&&nav.free){const first=route[0],d=gap(start,first),n=Math.max(1,Math.ceil(d/.15));startSafe=true;for(let i=0;i<=n;i++){const f=i/n;if(!nav.free(start.x+(first.x-start.x)*f,start.z+(first.z-start.z)*f,floor(start)+(floor(first)-floor(start))*f)){startSafe=false;break;}}}
   const valid=route?.length&&startSafe&&gap(end,lastPoint)<portee(task.target)&&endSafe;
   if(valid){
    const rising=seated(task.old),previousRole=task.old.previousRole??task.old.role;
    moving.set(task.id,{target:task.target,pose:{...task.old,...stand(task.old),approche:undefined,role:rising?'rise':'walk',previousRole,vx:0,vz:0},path:sortie.map(point).concat(route.map(point),point(end),entree.map(point)),at:0,holdUntil:rising?t+.72:t});
   }
   // If a room becomes disconnected, never walk straight through a wall.
   // Keep the old spot until the route becomes available. Retry at bounded cadence.
   else moving.set(task.id,{target:task.target,pose:task.old,blocked:true,retryCount:(task.retryCount??0)+1,retryAt:t+Math.min(18,3+3*(task.retryCount??0))});
   next=t+.75;
  }
  for(const [id,m] of moving){
   if(m.blocked){if(t>=m.retryAt){moving.delete(id);pending.push({id,old:m.pose,target:m.target,due:t+1.4,retryCount:m.retryCount});}continue;}
   const p=m.pose;
   p.elevation=p.y;
   if(t<m.holdUntil){p.vx=p.vz=0;continue;}
   if(m.arrived){moving.delete(id);continue;}
   if(p.role==='rise'){p.role='walk';p.vx=p.vz=0;}
   const q=m.path[m.at];
   if(!q){
    if(seated(m.target)){Object.assign(p,m.target,{role:'arrive',vx:0,vz:0});m.arrived=true;m.holdUntil=t+.24;continue;}
    moving.delete(id);continue;
   }
   const d=gap(p,q);
   if(d<.045){Object.assign(p,q);m.at++;continue;}
   let wait=false;
   for(const door of [...(doors?.()??[]),...(interlockedDoors?.()??[])]){
    if(Math.abs(floor(p)-door.y)>.65)continue;
    const axis=door.axis==='x'?'x':'z',side=axis==='x'?'z':'x';
    if(Math.abs(p[axis]-door[axis])<1.30&&Math.abs(p[side]-door[side])<door.width/2+.24){
     const crossing=(q[axis]-door[axis])*(p[axis]-door[axis])<=0;
     if(door.request){if(crossing&&door.open<.96){door.request();wait=true;}}
     else {if(!door.manual)openDoor?.(door.id);if(door.open<.85&&crossing)wait=true;}
    }
   }
   if(wait){p.vx=p.vz=0;continue;}
   const speed=1.05,step=Math.min(1,dt*speed/d),dx=q.x-p.x,dz=q.z-p.z;
   p.x+=dx*step;p.z+=dz*step;p.y+=(q.y-p.y)*step;p.elevation=p.y;
   if(Math.hypot(dx,dz)>.015)p.yaw=Math.atan2(dx,dz);
   p.vx=dt?dx*step/dt:0;p.vz=dt?dz*step/dt:0;
  }
 }
 function pose(id){return moving.get(id)?.pose??pending.find(p=>p.id===id)?.old??desired.get(id);}
 function occupants(){return [...desired.keys()].map(id=>pose(id)).filter(Boolean);}
 return {setNavigation,assign,advance,pose,occupants,stats:()=>({walking:[...moving.values()].filter(m=>!m.blocked).length,waiting:pending.length,blocked:[...moving.values()].filter(m=>m.blocked).length})};
}
