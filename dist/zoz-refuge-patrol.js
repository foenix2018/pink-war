// Navigation for the fictional refuge inspector, strictly confined to supported public game floors.
import {createHideoutNavigation} from './hideout-navigation.js';
import {createRefugeTraversal,REFUGE_STAFF} from './aegis-refuge-layout.js';
import {solidCollider,footprintContains,colliderYaw} from './world-collision.js';
import {FLOOR,ZOZ_DOCK,inCourt} from './zoz-cour.js?v=dock2';
const H=1.48,R=.42,HOME={x:ZOZ_DOCK.x,z:ZOZ_DOCK.z,elevation:FLOOR};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const publicIds=new Set(['bibliotheque','briefing','cour','lounge','canteen','stand-access','arsenal','equipement','logistique','depart','resident-hall','resident-lockers','resident-dorm','resident-annex-west','resident-annex-east','resident-annex-link','resident-annex-vestibule','resident-sanitary','resistance-school','resistance-office','resistance-archives','resistance-maintenance','archives-etage-un','archives-etage-deux','forum-bar']);
const permitted=p=>!(Math.abs(p.elevation)<.55&&p.z<11.95)&&!(p.elevation>1&&p.elevation<5.2&&p.x<14.8&&p.z<17);
export function createZozRefugePatrol(layout,{residents=[],doorStates=()=>[],doorBodies=()=>[],openDoor=()=>{},random=Math.random}={}){
 const people=[...residents,...REFUGE_STAFF],traversal=createRefugeTraversal(),doors=layout.doors||[];
 // A virtual private boundary is confined to this agent's planner, not the player or room geometry.
 const noPrivate={id:'zoz-apartment-exclusion',x:0,z:0,y:-.04,hx:27,hz:11.86,height:2.45};
 const residentClearance=people.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)).map(p=>({x:p.x,z:p.z,y:p.elevation??p.y??0,hx:.37,hz:.37,height:1.75}));
 const nav=createHideoutNavigation({...layout,colliders:[...layout.colliders,noPrivate,...residentClearance]}, {radius:.48,step:.32});
 const solid=layout.colliders.filter(b=>solidCollider(b)&&!b.walkableSurface&&b.kind!=='deck');
 const blocked=(p,boxes=solid)=>boxes.some(b=>{if(!footprintContains(b,p.x,p.z,R))return false;const yaw=colliderYaw(b),localZ=(p.x-b.x)*Math.sin(yaw)+(p.z-b.z)*Math.cos(yaw),y=(b.y||0)+localZ*(b.slope||0);return p.y+.51>y&&p.y-.34<y+b.height;});
 const roomAt=p=>layout.rooms.find(r=>publicIds.has(r.id)&&Math.abs((r.y||0)-p.elevation)<.42&&p.x>=r.bounds[0]&&p.x<=r.bounds[2]&&p.z>=r.bounds[1]&&p.z<=r.bounds[3]);
 function occupied(p,others=people){return others.some(a=>Math.abs((a.elevation??a.y??0)-p.elevation)<.55&&distance(p,a)<.84);}
 const reachable=new Map(),unreachable=new Set(),visited=new Map();
 const state={...HOME,y:FLOOR+H,yaw:Math.PI,index:0,walked:0,rounds:0,room:'cour',target:'cour',phase:'ronde',scans:0,scan:0};
 let route=[],trail=[],phase='out',targetIndex=0,hold=.35,duration=0,elapsed=0,scanDelay=4,scanTime=0,wait=0,returning=false,atHome=true;
 const targets=[
  ...[[5,35],[0,35],[-5.5,32.5]].map(([x,z])=>({id:'cour',name:'Cour centrale',x,z,elevation:FLOOR})),
  ...layout.stations.filter(s=>publicIds.has(s.room)&&s.id!=='cour'&&s.id!=='charge-zoz').map(s=>({id:s.room,name:layout.rooms.find(r=>r.id===s.room)?.name||s.name,x:s.x,z:s.z,elevation:s.elevation??s.y??0})),
  ...layout.rooms.filter(r=>publicIds.has(r.id)&&!layout.stations.some(s=>s.room===r.id)).map(r=>({id:r.id,name:r.name,x:(r.bounds[0]+r.bounds[2])/2,z:(r.bounds[1]+r.bounds[3])/2,elevation:r.y||0})),
  {id:'passerelles',name:'Passerelle haute',x:6.5,z:15.2,elevation:0},
  {id:'services',name:'Allée des services',x:21.7,z:36,elevation:-9.2}
 ];
 if(!targets.length)throw Error('Missing refuge patrol sites');
 const support=(p,h)=>traversal.surfaces(p.x,p.z).filter(v=>Math.abs(v.height-h)<.88).sort((a,b)=>Math.abs(a.height-h)-Math.abs(b.height-h))[0];
 function routeTo(q){
  if(!permitted(q)||!nav.free(q.x,q.z,q.elevation))return null;
  let raw=nav.path(HOME,q);if((!raw?.length||distance(raw.at(-1),q)>.24)&&q.id==='forum-bar'){const threshold={x:-17,z:16.1,elevation:0},a=nav.path(HOME,threshold),b=nav.path(threshold,q);if(a?.length&&b?.length&&distance(a.at(-1),threshold)<.24)raw=[...a,...b];}
  if(!raw?.length||distance(raw.at(-1),q)>.24)return null;
  const samples=[];let a=HOME,last=HOME;
  for(const b of raw){const dy=b.elevation-a.elevation,n=Math.max(1,Math.ceil(Math.hypot(distance(a,b),dy)/.18));
   for(let i=1;i<=n;i++){const u=i/n,p={x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u},expected=a.elevation+dy*u,f=support(p,expected);if(!f)return null;
    // Follow actual stair treads between floor levels; never fly across an unsupported shaft.
    const node={...p,elevation:f.height,y:f.height+H};if(!permitted(node)||Math.abs(node.elevation-last.elevation)>.42||blocked(node)||occupied(node))return null;
    if(doors.some(d=>d.manual&&Math.abs((d.y||0)-node.elevation)<.55&&Math.abs(node[d.axis||'z']-d[d.axis||'z'])<.43&&Math.abs(node[d.axis==='x'?'z':'x']-d[d.axis==='x'?'z':'x'])<d.width*.5+.35))return null;
    samples.push(node);last=node;
   }a=b;
  }
  return samples;
 }
 function prepare(i){
  if(reachable.has(i))return reachable.get(i);if(unreachable.has(i))return null;
  const t=targets[i],r=layout.rooms.find(r=>r.id===t.id);
  const pts=[[0,0],[.75,0],[-.75,0],[0,.75],[0,-.75],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]];
  if(r){pts.push([(r.bounds[0]+r.bounds[2])/2-t.x,(r.bounds[1]+r.bounds[3])/2-t.z]);for(let z=r.bounds[1]+.8;z<r.bounds[3]-.65;z+=2.2)for(let x=r.bounds[0]+.8;x<r.bounds[2]-.65;x+=2.2)pts.push([x-t.x,z-t.z]);}
  for(const [dx,dz] of pts){const q={...t,x:t.x+dx,z:t.z+dz};if(r&&(q.x<r.bounds[0]+.4||q.x>r.bounds[2]-.4||q.z<r.bounds[1]+.4||q.z>r.bounds[3]-.4))continue;const path=routeTo(q);if(path?.length){reachable.set(i,path);return path;}}
  if(t.id==='forum-bar'){for(const [x,z] of [[-17,19.25],[-17,18.75],[-17,18.15],[-17,17.4],[-18,16.75],[-19,16.75],[-17,16.1]]){const path=routeTo({id:'forum-bar',x,z,elevation:0});if(path?.length){t.fallback=true;reachable.set(i,path);return path;}}}
  unreachable.add(i);return null;
 }
 function returnHome(manual=false){returning=manual;phase='back';state.target='cour';state.phase=manual?'rappel':'retour';atHome=false;route=[...trail].reverse();hold=0;if(!route.length&&distance(state,HOME)<.04)arrive();}
 function arrive(){phase='out';atHome=true;trail=[];route=[];state.elevation=FLOOR;state.x=HOME.x;state.z=HOME.z;state.rounds++;state.target='cour';state.room='cour';hold=returning?8:4;returning=false;state.phase='ronde';}
 function choose(){let i=targetIndex++%targets.length;let path=prepare(i);if(!path?.length){hold=.6;return;}
  route=[...path];trail=[{...HOME,y:FLOOR+H}];atHome=false;phase='out';state.target=targets[i].fallback?'bar-acces':targets[i].id;state.phase='ronde';
 }
 function requestRecall(){if(atHome){hold=Math.max(8,hold);return true;}if(phase==='out')returnHome(true);else {returning=true;state.phase='rappel';}return true;}
 function useDoor(p,q){for(const d of doors){if(d.manual||d.id==='aegis-apartment'||Math.abs((d.y||0)-q.elevation)>.6)continue;const axis=d.axis||'z',other=axis==='x'?'z':'x';if(Math.abs(p[axis]-d[axis])<1.10&&Math.abs(p[other]-d[other])<d.width*.5+.14&&(Math.abs(q[axis]-d[axis])<Math.abs(p[axis]-d[axis])||Math.abs(p[axis]-d[axis])<.43)){openDoor(d.id);const s=doorStates().find(s=>s.id===d.id);if(s&&s.open<.92)return false;}}return true;}
 function update(dt,player,idle=false){elapsed+=dt;state.y=state.elevation+H+.035*Math.sin(elapsed*1.6);if(idle){state.scan=0;return;}
  if((scanDelay-=dt)<=0){scanTime=.85+random()*.55;scanDelay=5+random()*11;state.scans++;}
  scanTime=Math.max(0,scanTime-dt);state.scan=scanTime;
  if((hold-=dt)>0)return;
  if(!route.length){if(atHome)choose();else if(phase==='out'){const r=roomAt(state);if(r)visited.set(r.id,{id:r.id,name:r.name,count:(visited.get(r.id)?.count||0)+1,at:elapsed});else if(['passerelles','services','bar-acces'].includes(state.target))visited.set(state.target,{id:state.target,name:state.target==='bar-acces'?'Coursive du Ralliement (extérieur)':targets.find(t=>t.id===state.target)?.name,count:(visited.get(state.target)?.count||0)+1,at:elapsed});returnHome();}else arrive();return;}
  const goal=route[0],dist=Math.hypot(distance(state,goal),goal.elevation-state.elevation),v=Math.min(dist,dt*1.22),f=dist?v/dist:1,x=state.x+(goal.x-state.x)*f,z=state.z+(goal.z-state.z)*f,elevation=state.elevation+(goal.elevation-state.elevation)*f,q={x,z,elevation,y:elevation+H};
  if(!useDoor(state,q)||blocked(q,doorBodies())||Math.abs((player?.elevation??99)-q.elevation)<.65&&distance(q,player)<.80&&distance(q,player)<distance(state,player)-.001){wait+=dt;if(wait>5&&phase==='out')returnHome();return;}
  wait=0;const r=roomAt(q);state.room=r?.id||'coursive';if(dist>.001){state.yaw=Math.atan2(goal.x-state.x,goal.z-state.z);state.walked+=v;}Object.assign(state,q);if(dist<=v+.001){route.shift();if(phase==='out')trail.push(goal);}
 }
 const report=()=>({visits:[...visited.values()],scans:state.scans,routeTarget:state.target,zone:roomAt(state)?.name||'Passerelles et circulations',recalling:returning,home:atHome,connected:reachable.size,unreachable:unreachable.size});
 return {state,update,requestRecall,report,anchors:[HOME],fixedFree:(x,z)=>inCourt({x,z,elevation:FLOOR})&&!blocked({x,z,y:FLOOR+H}),testRoutes:()=>targets.map((t,i)=>({id:t.id,ok:!!prepare(i),length:reachable.get(i)?.length||0,...(t.fallback?{accessOnly:true}:{})}))};
}
