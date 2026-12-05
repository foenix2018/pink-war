// One actor per companion, with a continuous route through the actual atelier door.
export const COMPANION_DOCK_IDS=Object.freeze({'gab-1':'gaby','car-14':'cara'});
export const COMPANION_PASSAGE=Object.freeze({id:'atelier',x:4.55,z:9.10,minOpen:.60});
const radius=.18;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const smooth=t=>t*t*(3-2*t);
const length=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const vector=p=>[p.x,p.y,p.z];
const point=([x,y,z])=>({x,y,z});
export function createCompanionRoute(home,bench,halfHeight=.153){
 const dockY=bench.y+.142+halfHeight,seatX=bench.x+.06,seatZ=bench.z+.225;
 const {x,z}=COMPANION_PASSAGE;
 const corners=[vector(home),[home.x,1.69,home.z+.57],
  [x-.81,1.68,z],[x+.75,1.67,z],
  [bench.x-.19,1.67,z-.05],[seatX,1.64,bench.z+1.12],
  [seatX,1.58,seatZ+.27],[seatX,dockY,seatZ]];
 // Round the bends inside the surveyed corridor, then sample by distance.
 const pts=[corners[0]];
 for(let i=1;i<corners.length-1;i++){
  const p=corners[i],a=corners[i-1],b=corners[i+1];
  const trim=Math.min(.21,length(a,p)*.25,length(b,p)*.25);
  const left=mix(p,a,trim/length(p,a)),right=mix(p,b,trim/length(p,b));
  for(let n=0;n<=6;n++){const t=n/6;pts.push(mix(mix(left,p,t),mix(p,right,t),t));}
 }
 pts.push(corners.at(-1));
 const stops=[0];for(let i=1;i<pts.length;i++)stops.push(stops[i-1]+length(pts[i-1],pts[i]));
 const distance=stops.at(-1);
 return {duration:Math.max(3.4,distance/2.5),seat:point(pts.at(-1)),sample(t){
  const progress=smooth(Math.max(0,Math.min(1,t)))*distance;
  let i=1;while(i<stops.length-1&&stops[i]<progress)i++;
  return point(mix(pts[i-1],pts[i],(progress-stops[i-1])/(stops[i]-stops[i-1])));
 }};
}
function needsPassage(a,b){
 return Math.min(a.x,b.x)<COMPANION_PASSAGE.x+.095+radius
     &&Math.max(a.x,b.x)>COMPANION_PASSAGE.x-.095-radius;
}
export function createCompanionTransport({actors,bench,door,changed=()=>{}}){
 const runs=new Map();
 for(const [id,dock] of Object.entries(COMPANION_DOCK_IDS))
  runs.set(id,{id,dock,actor:actors?.[dock],phase:'standby',progress:0,route:null,pose:null});
 const state=u=>({id:u.id,phase:u.phase,available:!!u.actor});
 const phase=(u,next)=>{u.phase=next;changed(state(u));};
 return {
  status(id){const u=runs.get(id);return id===undefined?[...runs.values()].map(state):u?state(u):null;},
  inTransit(){return [...runs.values()].some(u=>u.phase==='arriving'||u.phase==='returning');},
  snapshot(){return [...runs.values()].map(u=>({...state(u),dock:u.dock,pose:u.actor?u.actor.position():null,progress:u.progress}));},
  request(id){
   const u=runs.get(id);if(!u?.actor||[...runs.values()].some(v=>v.phase!=='standby'))return false;
   u.pose=u.actor.position();u.route=createCompanionRoute(u.pose,bench,u.actor.halfHeight);
   u.progress=0;u.actor.place(u.pose);phase(u,'arriving');return true;
  },
  recall(id){
   const u=runs.get(id);if(!u||!['arriving','docked'].includes(u.phase))return false;
   phase(u,'returning');return true;
  },
  step(dt){
   if(!Number.isFinite(dt)||dt<=0)return;
   dt=Math.min(.10,dt);
   for(const u of runs.values()){
    const coming=u.phase==='arriving';if(!coming&&u.phase!=='returning')continue;
    const t=Math.max(0,Math.min(1,u.progress+(coming?1:-1)*dt/u.route.duration)),next=u.route.sample(t);
    if(!coming&&t<.12&&u.actor.dockPosition)next.y+=(u.actor.dockPosition().y-u.route.sample(0).y)*smooth(1-t/.12);
    if(needsPassage(u.pose,next)&&door){
     door.open();
     if(!door.clear())continue;
    }
    u.progress=t;u.pose=next;u.actor.place(next);
    if(coming&&t===1)phase(u,'docked');
    if(!coming&&t===0){u.actor.release();u.route=null;u.pose=null;phase(u,'standby');}
   }
  },
  reset(){
   for(const u of runs.values()){u.actor?.release();u.route=null;u.pose=null;u.progress=0;u.phase='standby';}
  }
 };
}
