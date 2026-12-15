import {JANUS_CANOPY} from './m08-junctions.js';
import {LOGISTICS_AWNING} from './m08-logistics-pass.js?v=1';
import {JANUS_SAS_SHELL} from './m08-centre-passage.js?v=1';
import {SUP_ROOM} from './m08-supervision-room.js?v=1';
import {COMMAND_ROOF} from './m08-command-chamber.js?v=1';
import {EXFIL_COVER} from './m08-exfil-approach.js?v=1';

// Every descriptor bounds the existing authored rule. The grid only reduces
// the number of rules examined. It does not approximate roof edges or slots.
export function makeJanusRainQuery(areas,cell=8,covers=[]){
 const rect=(x1,x2,z1,z2,height,skylights=false)=>({x1,x2,z1,z2,height,skylights});
 const centered=(p,height)=>rect(p.x-p.hx,p.x+p.hx,p.z-p.hz,p.z+p.hz,height);
 const commandRadius=COMMAND_ROOF.r*Math.cos(Math.PI/COMMAND_ROOF.facets),r=COMMAND_ROOF;
 const fields=[
  ...areas.filter(a=>a.roof).map(a=>rect(a.x1,a.x2,a.z1,a.z2,a.roof+.08,true)),
  ...covers.map(p=>({...rect(p.x1,p.x2,p.z1,p.z2,p.top),closedEdge:true})),
  ...[JANUS_CANOPY.floor,JANUS_CANOPY.gallery].map(p=>centered(p,p.y+p.height)),
  centered(LOGISTICS_AWNING,LOGISTICS_AWNING.roof),
  ...JANUS_SAS_SHELL.wings.map(w=>rect(w.x1,w.x2,JANUS_SAS_SHELL.z1,JANUS_SAS_SHELL.z2,JANUS_SAS_SHELL.top)),
  ...[SUP_ROOM,EXFIL_COVER].map(p=>rect(p.x1,p.x2,p.z1,p.z2,p.y+p.depth)),
  {...rect(r.x-commandRadius,r.x+commandRadius,r.z-commandRadius,r.z+commandRadius,r.y+r.depth),circle:[r.x,r.z,commandRadius**2]}
 ].sort((a,b)=>b.height-a.height);
 const x0=Math.floor(Math.min(...fields.map(f=>f.x1))/cell),x1=Math.floor(Math.max(...fields.map(f=>f.x2))/cell);
 const z0=Math.floor(Math.min(...fields.map(f=>f.z1))/cell),z1=Math.floor(Math.max(...fields.map(f=>f.z2))/cell);
 const cols=x1-x0+1,rows=z1-z0+1,grid=new Array(cols*rows);
 for(const f of fields)for(let z=Math.floor(f.z1/cell);z<=Math.floor(f.z2/cell);z++)
  for(let x=Math.floor(f.x1/cell);x<=Math.floor(f.x2/cell);x++)
   (grid[(z-z0)*cols+x-x0]??=[]).push(f);
 function lookup(x,z,xEnd=x){
  const start=Math.min(x,xEnd),end=Math.max(x,xEnd),span=start!==end;
  const from=Math.floor(start/cell)-x0,to=Math.floor(end/cell)-x0,kz=Math.floor(z/cell)-z0;
  if(to<0||from>=cols||kz<0||kz>=rows)return -Infinity;
  let height=-Infinity;
  for(let kx=Math.max(0,from);kx<=Math.min(cols-1,to);kx++){
   const bin=grid[kz*cols+kx];
   if(bin)for(const f of bin){
    if(f.height<=height)break;
    if(f.closedEdge){
     if(end<f.x1||start>f.x2||z<f.z1||z>f.z2)continue;
    }else if(end<=f.x1||start>=f.x2||z<=f.z1||z>=f.z2)continue;
    if(f.skylights&&(z-f.z1)%12>=10)continue;
    if(f.circle){
     const dx=(span?Math.min(end,Math.max(start,f.circle[0])):x)-f.circle[0],dz=z-f.circle[1];
     if(dx*dx+dz*dz>=f.circle[2])continue;
    }
    height=f.height;break;
   }
  }
  return height;
 }
 // Only for initial puddle placement. Test a conservative surrounding square
 // against all covers, not just the centre of a rotated puddle.
 const intersectsCover=(x,z,r)=>fields.some(f=>x+r>f.x1&&x-r<f.x2&&z+r>f.z1&&z-r<f.z2);
 return {lookup,intersectsCover,stats:()=>({fields:fields.length,cells:cols*rows,maxCandidates:Math.max(...grid.filter(Boolean).map(a=>a.length))})};
}

// Instancing by material still saves draw calls. Only the costly, widespread
// opaque batches subdivide, so WebGL and WebGPU can cull unseen quadrants.
// No instance is rejected by a guessed distance/LOD or lost at a cell edge.
export function partitionJanusPieces(list,triangles,{low=false,transparent=false}={}){
 const minimum=triangles<=12?(low?24800:33800):(low?9100:12500);
 const depthLimit=triangles<=12?1:2;
 if(transparent||triangles*list.length<minimum)return [list];
 const groups=[],maxLeaf=(low?56:79);
 function split(l,depth){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for(const p of l){
   x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2]);
  }
  const spanX=x1-x0,spanZ=z1-z0,axis=spanX>=spanZ?0:2,span=Math.max(spanX,spanZ);
  if(depth===depthLimit||l.length<=maxLeaf||span<48){groups.push(l);return;}
  const sorted=l.slice().sort((a,b)=>a[axis]-b[axis]),mid=sorted.length>>1;
  if(sorted[mid][axis]-sorted[0][axis]<7||sorted.at(-1)[axis]-sorted[mid-1][axis]<7){groups.push(l);return;}
  split(sorted.slice(0,mid),depth+1);split(sorted.slice(mid),depth+1);
 }
 const large=[],small=[];
 for(const a of list)(Math.max(a[3],a[5])>32?large:small).push(a);
 if(large.length)groups.push(large);
 if(small.length)split(small,0);
 return groups;
}

// Keeps light sources and their fading unchanged; only the expensive ranking
// runs when it can matter rather than constructing/sorting on every frame.
export function makeJanusLightRank(limit){
 let previous=[],zone=null,last=[Infinity,Infinity,Infinity],age=1;
 return {
  update(sources,where,eye,dt){
   age+=Math.max(0,dt);
   const dx=eye.x-last[0],dy=eye.y-last[1],dz=eye.z-last[2];
   if(where===zone&&(dx*dx+dy*dy+dz*dz<.0225||(age<.075&&dx*dx+dy*dy+dz*dz<.36)))return previous;
   zone=where;last=[eye.x,eye.y,eye.z];age=0;
   const picks=[];
   for(const s of sources){
    const d2=(s.x-eye.x)**2+(s.y-eye.y)**2+(s.z-eye.z)**2;
    if(d2>=(s.range+4)**2)continue;
    const penalty=s.area&&s.area!==where&&s.area!=='open'?1.31**2:1,score=d2*10*penalty/s.intensity;
    if(!(score<28**2))continue;
    let at=picks.length;
    while(at>0&&score<picks[at-1].score)at--;
    if(at>=limit)continue;
    picks.splice(at,0,{s,score});
    if(picks.length>limit)picks.pop();
   }
   previous=picks.map(v=>v.s);return previous;
  }
 };
}

// These are the two exterior portals of the closed archive enclosure. A
// conservative horizontal portal test rejects only rack groups that no view
// ray can reach; close shadow casters and viewpoints above the walls stay.
const ARCHIVE=Object.freeze({x1:-98,x2:-35,z1:-98,z2:-40});
export function janusRackClusters(racks){
 const rows=new Map();
 for(const r of racks){
  const key=r.z+(r.x<-68?':ouest':':est');
  (rows.get(key)??(rows.set(key,[]),rows.get(key))).push(r);
 }
 return [...rows.values()].map(list=>{
  const bounds=list.reduce((a,r)=>({x1:Math.min(a.x1,r.x-r.hx-.18),x2:Math.max(a.x2,r.x+r.hx+.18),
   z1:Math.min(a.z1,r.z-r.hz-.18),z2:Math.max(a.z2,r.z+r.hz+.18)}),{x1:Infinity,x2:-Infinity,z1:Infinity,z2:-Infinity});
  return {list,bounds};
 });
}
export function archiveRackVisible(e,bounds,{south=false,east=false}={}){
 if(!e||!Number.isFinite(e.y)||e.y>=7.7)return true;
 if(e.x>ARCHIVE.x1-.4&&e.x<ARCHIVE.x2+.4&&e.z>ARCHIVE.z1-.4&&e.z<ARCHIVE.z2+.4)return true;
 const dx=Math.max(bounds.x1-e.x,0,e.x-bounds.x2),dz=Math.max(bounds.z1-e.z,0,e.z-bounds.z2);
 if(dx*dx+dz*dz<23*23)return true;
 function crosses(a,c,f,lo,hi,b0,b1,t0,t1){
  if(a<=f)return false;
  const u=(f-a)/(b0-a),v=(f-a)/(b1-a);
  const a0=c+(t0-c)*u,a1=c+(t1-c)*u,b2=c+(t0-c)*v,b3=c+(t1-c)*v;
  return Math.min(a0,a1,b2,b3)<=hi&&Math.max(a0,a1,b2,b3)>=lo;
 }
 return !!((south&&crosses(e.z,e.x,-40,-73.75,-66.25,bounds.z1,bounds.z2,bounds.x1,bounds.x2))
        || (east&&crosses(e.x,e.z,-35,-51.75,-44.25,bounds.x1,bounds.x2,bounds.z1,bounds.z2)));
}
