// Reuse the refuge's navigation grid and real sliding doors; no new collider,
// character, mesh or per-frame path search. All coordinates are metres.
const floor=p=>p.elevation??p.y??0;
const point=p=>({x:p.x,z:p.z,y:floor(p)});
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,floor(a)-floor(b));
const same=(a,b)=>gap(a,b)<.08&&a.role===b.role;
const stand=p=>p.role==='sleep'?{x:p.x,z:p.z+1.35,y:-4.6}:point(p);
const seated=p=>['meal','lounge','bar'].includes(p.role)||p.role==='rise';
export function createResidentTravel(){
 let nav=null,doors=null,openDoor=null,desired=new Map(),moving=new Map(),pending=[],last=-1,next=0;
 function setNavigation(value,options={}){nav=value;doors=options.doors;openDoor=options.openDoor;}
 function assign(schedule,t,{snap=false}={}){
  const before=desired;desired=schedule;
  if(snap){pending=[];moving.clear();next=t;return;}
  const waiting=new Map(pending.map(task=>[task.id,task.old]));pending=[];const previous=moving;moving=new Map();
  for(const [id,p] of desired){
   // A second wall-clock change must begin from what is actually visible,
   // not the old destination that a waiting resident never reached.
   const old=previous.get(id)?.pose??waiting.get(id)??before.get(id);
   if(old&&!same(old,p))pending.push({id,old,target:p,due:t+pending.length*.75});
  }
 }
 function advance(t,player){
  const dt=last<0||t<last?0:Math.min(.1,t-last);last=t;
  if(nav&&t>=next&&pending.length&&pending[0].due<=t){
   const task=pending.shift(),start=stand(task.old),end=stand(task.target);
   const route=nav.path(start,end);
   const valid=route?.length&&gap(start,route[0])<1.6&&gap(end,route.at(-1))<1.6;
   if(valid){
    const rising=seated(task.old),previousRole=task.old.previousRole??task.old.role;
    moving.set(task.id,{target:task.target,pose:{...task.old,...start,role:rising?'rise':'walk',previousRole,vx:0,vz:0},path:route.map(point).concat(end),at:0,holdUntil:rising?t+.72:t});
   }
   // If a room becomes disconnected, never walk straight through a wall.
   // Keep the old spot while the player is present, and reconcile offscreen.
   else moving.set(task.id,{target:task.target,pose:task.old,blocked:true});
   next=t+.75;
  }
  for(const [id,m] of moving){
   if(m.blocked){if(!player||gap(m.pose,{...player,y:player.elevation??0})>13)moving.delete(id);continue;}
   const p=m.pose;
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
   for(const door of doors?.()??[]){
    if(Math.abs(floor(p)-door.y)>.65)continue;
    const axis=door.axis==='x'?'x':'z',side=axis==='x'?'z':'x';
    if(Math.abs(p[axis]-door[axis])<1.30&&Math.abs(p[side]-door[side])<door.width/2+.24){
     if(!door.manual)openDoor?.(door.id);
     if(door.open<.85&&(q[axis]-door[axis])*(p[axis]-door[axis])<=0)wait=true;
    }
   }
   if(wait){p.vx=p.vz=0;continue;}
   const speed=1.05,step=Math.min(1,dt*speed/d),dx=q.x-p.x,dz=q.z-p.z;
   p.x+=dx*step;p.z+=dz*step;p.y+=(q.y-p.y)*step;
   if(Math.hypot(dx,dz)>.015)p.yaw=Math.atan2(dx,dz);
   p.vx=dt?dx*step/dt:0;p.vz=dt?dz*step/dt:0;
  }
 }
 function pose(id){return moving.get(id)?.pose??pending.find(p=>p.id===id)?.old??desired.get(id);}
 return {setNavigation,assign,advance,pose,stats:()=>({walking:[...moving.values()].filter(m=>!m.blocked).length,waiting:pending.length,blocked:[...moving.values()].filter(m=>m.blocked).length})};
}
