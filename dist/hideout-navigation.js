import {RD_NANO_DECKS} from './aegis-rd-layout.js';
import {FORUM_BRIDGE_DECKS,FORUM_BRIDGE_STAIR,FORUM_BRIDGE_ROUTE,forumStairAt,forumStairHeight} from './aegis-forum-bridge.js';
import {UPPER_GALLERY_HEIGHTS,UPPER_GALLERY_DECKS,UPPER_GALLERY_FLIGHTS,UPPER_GALLERY_CONNECTIONS,upperGallerySurfaces,upperStairContains,upperStairHeight} from './aegis-upper-gallery-layout.js?v=refuge-dortoir-lylu-1-raccords-3';
import {footprintContains} from './world-collision.js';
import {REFUGE_DECKS,REFUGE_HEIGHTS,REFUGE_STAIRS,insideRefugeRect,stairAt,stairY} from './aegis-refuge-layout.js?v=refuge-salle-repos-1-raccords-3-rd5-z2-hangar2-b03';

// A compact, precomputed navigation grid for the furnished refuge. World units = metres.
export function createHideoutNavigation(layout,options={}){
 if(layout.refugeRevision)return connectUpperGallery(createRefugeNavigation(layout,options),layout,options);
 return createFloorNavigation(layout,options);
}
function createFloorNavigation(layout,{radius=.55,step=.25}={}){
 const bounds=layout.bounds,w=Math.ceil((bounds.x2-bounds.x1)/step)+1,h=Math.ceil((bounds.z2-bounds.z1)/step)+1;
 const solid=new Uint8Array(w*h),boxes=layout.colliders.filter(b=>!b.noCollision&&(b.y||0)<1.8&&(b.y||0)+b.height>.05);
 const point=i=>({x:bounds.x1+(i%w)*step,z:bounds.z1+Math.floor(i/w)*step});
 const index=(x,z)=>Math.max(0,Math.min(h-1,Math.round((z-bounds.z1)/step)))*w+Math.max(0,Math.min(w-1,Math.round((x-bounds.x1)/step)));
 for(const b of boxes){const x1=Math.max(0,Math.ceil((b.x-b.hx-radius-bounds.x1)/step)),x2=Math.min(w-1,Math.floor((b.x+b.hx+radius-bounds.x1)/step)),z1=Math.max(0,Math.ceil((b.z-b.hz-radius-bounds.z1)/step)),z2=Math.min(h-1,Math.floor((b.z+b.hz+radius-bounds.z1)/step));for(let z=z1;z<=z2;z++)for(let x=x1;x<=x2;x++){if(b.shape!=='disc'||footprintContains(b,bounds.x1+x*step,bounds.z1+z*step,radius))solid[z*w+x]=1;}}
 if(layout.walkable)for(let i=0;i<solid.length;i++){const p=point(i);if(!layout.walkable(p.x,p.z))solid[i]=1;}
 const free=(x,z)=>x>=bounds.x1&&x<=bounds.x2&&z>=bounds.z1&&z<=bounds.z2&&(!layout.walkable||layout.walkable(x,z))&&!boxes.some(b=>footprintContains(b,x,z,radius));
 function nearest(p){const base=index(p.x,p.z);if(!solid[base])return base;let best=-1,distance=Infinity;const bx=base%w,bz=Math.floor(base/w);for(let dz=-8;dz<=8;dz++)for(let dx=-8;dx<=8;dx++){const x=bx+dx,z=bz+dz;if(x<0||x>=w||z<0||z>=h)continue;const i=z*w+x;if(solid[i])continue;const q=point(i),d=Math.hypot(q.x-p.x,q.z-p.z);if(d<distance){distance=d;best=i;}}return best;}
 function clear(a,b){
  if(!free(a.x,a.z)||!free(b.x,b.z))return false;
  if(layout.walkable){const samples=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/step);for(let i=1;i<samples;i++){const f=i/samples;if(!layout.walkable(a.x+(b.x-a.x)*f,a.z+(b.z-a.z)*f))return false;}}
  for(const box of boxes){
   if(box.shape==='disc'){
    const dx=b.x-a.x,dz=b.z-a.z,u=((box.x-a.x)*dx+(box.z-a.z)*dz)/(dx*dx+dz*dz||1),f=Math.max(0,Math.min(1,u));
    if(footprintContains(box,a.x+dx*f,a.z+dz*f,radius))return false;
    continue;
   }
   let lo=0,hi=1;for(const [key,half]of [['x','hx'],['z','hz']]){const min=box[key]-box[half]-radius,max=box[key]+box[half]+radius,d=b[key]-a[key];if(Math.abs(d)<1e-9){if(a[key]<min||a[key]>max){lo=2;break;}}else{const p=(min-a[key])/d,q=(max-a[key])/d;lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));if(lo>hi)break;}}if(lo<=hi&&lo<=1&&hi>=0)return false;}
  return true;
 }
 function path(from,to){
  const start=nearest(from),goal=nearest(to);if(start<0||goal<0)return null;
  const previous=new Int32Array(w*h);previous.fill(-1);previous[start]=start;const queue=new Int32Array(w*h);queue[0]=start;let read=0,end=1;
  while(read<end&&previous[goal]===-1){const i=queue[read++],x=i%w,z=Math.floor(i/w);for(const next of [x>0?i-1:-1,x<w-1?i+1:-1,z>0?i-w:-1,z<h-1?i+w:-1])if(next>=0&&!solid[next]&&previous[next]===-1){previous[next]=i;queue[end++]=next;}}
  if(previous[goal]===-1)return null;const points=[];for(let i=goal;i!==start;i=previous[i])points.push(point(i));points.push(point(start));points.reverse();
  const compact=[];let at=from,i=0;while(i<points.length){let j=i;while(j+1<points.length&&clear(at,points[j+1]))j++;compact.push(points[j]);at=points[j];i=j+1;}if(free(to.x,to.z)&&clear(at,to))compact.push({...to});return compact;
 }
 const inRoom=(point,id)=>{const room=layout.rooms?.find(r=>r.id===id);if(!room)return !layout.rooms?.length;const [x1,z1,x2,z2]=room.bounds;return point.x>=x1&&point.x<=x2&&point.z>=z1&&point.z<=z2;};
 return{path,free,clear,point,index,solid,width:w,height:h,step,inRoom};
}

function createRefugeNavigation(layout,options){
 const elevation=p=>p.elevation??p.y??0;
 const level=p=>REFUGE_HEIGHTS.reduce((a,y,i)=>Math.abs(y-elevation(p))<Math.abs(REFUGE_HEIGHTS[a]-elevation(p))?i:a,0);
 const floorGrids=REFUGE_HEIGHTS.map(y=>{
  const surfaces=[...REFUGE_DECKS,...(layout.nanoTreatment?RD_NANO_DECKS:[]),...FORUM_BRIDGE_DECKS].filter(d=>d.y===y);
  const overheadFlight=REFUGE_STAIRS.find(s=>s.low===y);
  const underFlight=(x,z)=>overheadFlight&&Math.abs(x-overheadFlight.x)<overheadFlight.width/2+.63&&z>=overheadFlight.z0-.48&&z<=overheadFlight.z1+.50;
  const underUpper=(x,z)=>y===0&&UPPER_GALLERY_FLIGHTS.some(s=>s.low===0&&upperStairContains({...s,width:s.width+1.23},x,z)&&upperStairHeight(s,x)<2.06);
  return createFloorNavigation({bounds:layout.bounds,walkable:(x,z)=>!underFlight(x,z)&&!underUpper(x,z)&&!(y===-4.6&&forumStairAt(x,Math.max(z,FORUM_BRIDGE_STAIR.zBottom),.63)&&z>=FORUM_BRIDGE_STAIR.zBottom-.64&&forumStairHeight(z)<-2.43)&&surfaces.some(s=>insideRefugeRect({x,z},s)),
   colliders:layout.colliders.filter(b=>!b.walkableSurface&&!b.mobile&&b.kind!=='stair-rail'&&b.kind!=='upper-gallery-stair-rail'&&b.kind!=='forum-bridge-stair-rail').map(b=>({...b,y:(b.y||0)-y}))},options);
 });
 const landing=(s,upper)=>({x:s.x,z:upper?s.z0-.82:s.z1+.78,elevation:upper?s.high:s.low});
 function path(from,to){
  let at=from,deck=level(from);const goal=level(to),points=[];
  const stair=stairAt(from.x,from.z);
  if(stair&&Math.abs(stairY(stair,from.z)-elevation(from))<.32){
   const index=REFUGE_STAIRS.indexOf(stair),upper=goal<=index;
   points.push({x:stair.x,z:from.z,elevation:elevation(from)});
   at=landing(stair,upper);deck=upper?index:index+1;points.push(at);
  }
  if(forumStairAt(from.x,from.z)&&Math.abs(forumStairHeight(from.z)-elevation(from))<.32){
   const upper=goal===0;
   at=FORUM_BRIDGE_ROUTE[upper?0:1];deck=upper?0:1;
   points.push({x:FORUM_BRIDGE_STAIR.x,z:from.z,elevation:elevation(from)},at);
  }
  while(deck!==goal){
   const down=deck<goal,s=REFUGE_STAIRS[down?deck:deck-1];
   // Prefer the new passage for trips from the western roof to the lounge,
   // keeping the courtyard stairs for routes whose start and destination are elsewhere.
   const [roof,ground]=FORUM_BRIDGE_ROUTE;
   const westRoute=deck<=1&&goal<=1&&((deck===0?at.z>17.02&&at.x<-7:to.z>17.02&&to.x<-7));
   const candidates=[[landing(s,down),landing(s,!down)]];
   if(westRoute)candidates.unshift(down?[roof,ground]:[ground,roof]);
   let walk,first,last;
   for(const pair of candidates){
    [first,last]=pair;walk=floorGrids[deck].path(at,first);
    if(walk?.length&&floorGrids[deck].free(first.x,first.z))break;walk=null;
   }
   if(!walk?.length)return null;
   points.push(...walk.map(p=>({...p,elevation:REFUGE_HEIGHTS[deck]})),last);
   at=last;deck+=down?1:-1;
  }
  const end=floorGrids[deck].path(at,to);
  return end?.length?points.concat(end.map(p=>({...p,elevation:REFUGE_HEIGHTS[deck]}))):null;
 }
 function inRoom(point,id){
  const room=layout.rooms.find(r=>r.id===id);
  if(!room||Math.abs(elevation(point)-(room.y||0))>.48)return false;
  const [x1,z1,x2,z2]=room.bounds;return insideRefugeRect(point,{x1,z1,x2,z2});
 }
 return{path,inRoom,level,free:(x,z,y=0)=>floorGrids[level({y})].free(x,z),clear:(a,b)=>level(a)===level(b)&&floorGrids[level(a)].clear(a,b)};
}

function connectUpperGallery(base,layout,options){
 const elevation=p=>p.elevation??p.y??0;
 const levels=[...REFUGE_HEIGHTS,...UPPER_GALLERY_HEIGHTS];
 const level=p=>levels.reduce((a,y)=>Math.abs(y-elevation(p))<Math.abs(a-elevation(p))?y:a,0);
 const routeCache=new Map();
 function grid(y){
  if(routeCache.has(y))return routeCache.get(y);
  const surfaces=UPPER_GALLERY_DECKS.filter(d=>d.y===y);
  const g=createFloorNavigation({bounds:layout.bounds,walkable:(x,z)=>surfaces.some(s=>insideRefugeRect({x,z},s)),
   colliders:layout.colliders.filter(b=>!b.walkableSurface&&!b.mobile&&b.kind!=='upper-gallery-stair-rail'&&b.kind!=='forum-bridge-stair-rail').map(b=>({...b,y:(b.y||0)-y}))},options);
  routeCache.set(y,g);return g;
 }
 const hi=y=>y>0;
 function floorPath(a,b,y){return hi(y)?grid(y).path(a,b)?.map(p=>({...p,elevation:y})):base.path(a,b);}
 const atStair=p=>UPPER_GALLERY_FLIGHTS.findIndex(s=>upperStairContains(s,p.x,p.z)&&Math.abs(upperStairHeight(s,p.x)-elevation(p))<.32);
 const flatPath=(a,b)=>{const y=level(a),z=level(b);return (!hi(y)&&!hi(z)||y===z)?floorPath(a,b,y):null;};
 function routeToFloor(from,to){
  const on=atStair(from);
  if(!hi(level(from))&&!hi(level(to))&&on<0)return base.path(from,to);
  const goals=UPPER_GALLERY_CONNECTIONS.flat(),start=goals.length,finish=start+1,nodes=[...goals,from,to];
  const queue=[[start,[]]],reached=new Set([start]);
  while(queue.length){
   const [id,walk]=queue.shift(),p=nodes[id];
   if(id===finish)return walk;
   for(let j=0;j<nodes.length;j++){
    if(reached.has(j))continue;const q=nodes[j];
    let path;
    if(id===start&&on>=0&&Math.floor(j/2)===on&&j<start){
     path=[{x:p.x,z:UPPER_GALLERY_FLIGHTS[on].z,elevation:elevation(p)},q];
    }else if(id<start&&j<start&&Math.floor(j/2)===Math.floor(id/2)) path=[q];
    else path=flatPath(p,q);
    if(!path?.length)continue;reached.add(j);queue.push([j,walk.concat(path)]);
   }
  }
  return null;
 }
 // Taps may target a tread between floors. Do not send that position to
 // the nearest floor grid: it can route to a slab above or below the stair.
 function stairTarget(p){
  const upper=atStair(p);
  if(upper>=0){
   const f=UPPER_GALLERY_FLIGHTS[upper];
   return {id:f.id, point:{x:p.x,z:f.z,elevation:upperStairHeight(f,p.x)},ends:UPPER_GALLERY_CONNECTIONS[upper]};
  }
  if(forumStairAt(p.x,p.z)&&Math.abs(forumStairHeight(p.z)-elevation(p))<.32)
   return {id:FORUM_BRIDGE_STAIR.id,point:{x:FORUM_BRIDGE_STAIR.x,z:p.z,elevation:forumStairHeight(p.z)},ends:FORUM_BRIDGE_ROUTE};
  const f=stairAt(p.x,p.z);
  if(f&&Math.abs(stairY(f,p.z)-elevation(p))<.32)
   return {id:f.id,point:{x:f.x,z:p.z,elevation:stairY(f,p.z)},ends:[
    {x:f.x,z:f.z0-.82,elevation:f.high},{x:f.x,z:f.z1+.78,elevation:f.low}]};
  return null;
 }
 function walkPoint(p){
  if(![p?.x,p?.z,p?.y??p?.elevation].every(Number.isFinite))return null;
  const x=p.x,z=p.z,y=p.y??p.elevation;
  const heights=upperGallerySurfaces(x,z).map(s=>s.height);
  for(const d of [...REFUGE_DECKS,...(layout.nanoTreatment?RD_NANO_DECKS:[]),...FORUM_BRIDGE_DECKS])if(insideRefugeRect(p,d))heights.push(d.y);
  if(forumStairAt(x,z))heights.push(forumStairHeight(z));
  const f=stairAt(x,z);
  if(f)heights.push(stairY(f,z));
  const hit=heights.filter(h=>Math.abs(h-y)<=.115).sort((a,b)=>Math.abs(a-y)-Math.abs(b-y))[0];
  return hit===undefined?null:{x,z,elevation:hit};
 }
 function path(from,to){
  const target=stairTarget(to);
  if(!target)return routeToFloor(from,to);
  const start=stairTarget(from);
  if(start?.id===target.id)return [start.point,target.point];
  // Try the closest end in height first; the other end is a fallback if
  // furniture or a closed private opening blocks the level connection.
  for(const end of [...target.ends].sort((a,b)=>Math.abs(a.elevation-elevation(from))-Math.abs(b.elevation-elevation(from)))){
   const route=routeToFloor(from,end);
   const last=route?.at(-1);
   if(last&&Math.hypot(last.x-end.x,last.z-end.z)<.27)return route.concat(target.point);
  }
  return null;
 }
 return {...base,path,walkPoint,free:(x,z,y=0)=>hi(level({y}))?grid(level({y})).free(x,z):base.free(x,z,y),
  clear:(a,b)=>hi(level(a))?level(a)===level(b)&&grid(level(a)).clear(a,b):!hi(level(b))&&base.clear(a,b)};
}
