import {colliderYaw} from './world-collision.js';
// Broad phase only. The original routines still resolve every retained hit,
// slope, moving vertical gate and tie in exactly their original order.
const CELL=7,EPS=1e-6,LIMIT=48;
const indexOf=v=>Math.floor(v/CELL);
const cellKey=(x,z)=>x+':'+z;
function describe(b){
 const s=b.shotBounds??b;
 return {b,s,x:b.x,z:b.z,hx:b.hx,hz:b.hz,rot:colliderYaw(b),shape:b.shape,
  x1:s.x,z1:s.z,hx1:s.hx,hz1:s.hz,rot1:colliderYaw(s),shape1:s.shape};
}
function same(a,b){
 if(a.b!==b)return false;
 const s=b.shotBounds??b;
 return a.s===s&&a.x===b.x&&a.z===b.z&&a.hx===b.hx&&a.hz===b.hz&&a.rot===colliderYaw(b)&&a.shape===b.shape
  &&a.x1===s.x&&a.z1===s.z&&a.hx1===s.hx&&a.hz1===s.hz&&a.rot1===colliderYaw(s)&&a.shape1===s.shape;
}
function extent(x,z,hx,hz,rot,shape){
 if(![x,z,hx,hz,rot].every(Number.isFinite)||hx<0||hz<0)return null;
 // Use the narrow phase's conservative radial reach on rotated boxes.
 const a=rot?hx+hz:hx,b=rot?hx+hz:shape==='disc'?Math.max(hx,hz):hz;
 return [x-a-EPS,z-b-EPS,x+a+EPS,z+b+EPS];
}
function union(a,b){
 return a&&b?[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]:null;
}
export function createCombatObstacleIndex({profile=false}={}){
 let source=null,revision=[],grid=new Map(),wide=[],bounds=[],seen=new Uint32Array(0),stamp=0;
 const metrics={rebuilds:0,queries:0,linear:0,candidates:0};
 function rebuild(obstacles){
  source=obstacles;revision=obstacles.map(describe);grid=new Map();wide=[];
  bounds=revision.map(a=>union(extent(a.x,a.z,a.hx,a.hz,a.rot,a.shape),extent(a.x1,a.z1,a.hx1,a.hz1,a.rot1,a.shape1)));
  seen=new Uint32Array(obstacles.length);stamp=0;
  if(profile)metrics.rebuilds++;
  for(let i=0;i<bounds.length;i++){
   const box=bounds[i];
   if(!box){wide.push(i);continue;}
   const x0=indexOf(box[0]),z0=indexOf(box[1]),x1=indexOf(box[2]),z1=indexOf(box[3]);
   if((x1-x0+1)*(z1-z0+1)>LIMIT){wide.push(i);continue;}
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
    const key=cellKey(x,z),g=grid.get(key);
    if(g)g.push(i);else grid.set(key,[i]);
   }
  }
 }
 function sync(obstacles){
  if(source!==obstacles||revision.length!==obstacles.length){rebuild(obstacles);return;}
  for(let i=0;i<obstacles.length;i++)if(!same(revision[i],obstacles[i])){rebuild(obstacles);return;}
 }
 function forSegment(obstacles,a,b,padding=0){
  if(profile){metrics.queries++;metrics.linear+=obstacles.length;}
  const pad=2*Math.max(0,padding)+EPS;
  const loX=Math.min(a.x,b.x)-pad,hiX=Math.max(a.x,b.x)+pad,loZ=Math.min(a.z,b.z)-pad,hiZ=Math.max(a.z,b.z)+pad;
  const x0=indexOf(loX),x1=indexOf(hiX),z0=indexOf(loZ),z1=indexOf(hiZ);
  if(obstacles!==source||obstacles.length!==revision.length||!Number.isFinite(x0+z0+x1+z1)||(x1-x0+1)*(z1-z0+1)>LIMIT){
   if(profile)metrics.candidates+=obstacles.length;
   return obstacles;
  }
  stamp=(stamp+1)>>>0;if(!stamp){seen.fill(0);stamp=1;}
  const chosen=[];
  const keep=id=>{
   if(seen[id]===stamp)return;
   seen[id]=stamp;
   const box=bounds[id];
   if(!box||!(box[2]<loX||box[0]>hiX||box[3]<loZ||box[1]>hiZ))chosen.push(id);
  };
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
   const cell=grid.get(cellKey(x,z));if(cell)for(const id of cell)keep(id);
  }
  for(const id of wide)keep(id);
  if(chosen.length>1)chosen.sort((x,z)=>x-z);
  if(profile)metrics.candidates+=chosen.length;
  return chosen.map(i=>obstacles[i]);
 }
 return {sync,forSegment,stats:()=>({...metrics})};
}
