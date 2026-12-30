import {ZC_DATA} from './aegis-zone-c-data.js?v=3';
const O=ZC_DATA.origin;
export const zcPoint=(u,s,h=0)=>({x:O.x-s,z:O.z-u,y:O.y+h,elevation:O.y+h});
export const zcLocal=(p)=>({u:O.z-p.z,s:O.x-p.x,h:(p.elevation??p.y??O.y)-O.y});
const deck=d=>{const a=zcPoint(d.u2,d.s2,d.h),b=zcPoint(d.u1,d.s1,d.h);return {id:d.id,name:d.name,y:a.y,x1:a.x,z1:a.z,x2:b.x,z2:b.z};};
export const ZC_DECKS=Object.freeze(ZC_DATA.decks.map(deck));
export const ZC_ROOMS=Object.freeze(ZC_DATA.rooms.map(d=>{const b=deck(d);return {id:b.id,name:b.name,y:b.y,bounds:[b.x1,b.z1,b.x2,b.z2]};}).concat([{id:'zc-access-a',name:'Pupitre Zone C / Zone A',y:O.y,bounds:[O.x-.10,O.z-1.9,O.x+3.1,O.z+1.9]}]));
export const ZC_COLLIDERS=Object.freeze(ZC_DATA.colliders.map(d=>({id:d.id,kind:d.kind,...zcPoint(d.u,d.s,d.h),hx:d.d/2,hz:d.w/2,height:d.height,mantle:false,traversalFloor:true})).concat(ZC_DECKS.filter(d=>d.y>O.y+.1).map(d=>({id:d.id+'-slab',kind:'zc-deck',x:(d.x1+d.x2)/2,z:(d.z1+d.z2)/2,y:d.y-.18,hx:(d.x2-d.x1)/2,hz:(d.z2-d.z1)/2,height:.18,walkableSurface:true}))));
const inside=(p,d)=>p.x>=d.x1-1e-6&&p.x<=d.x2+1e-6&&p.z>=d.z1-1e-6&&p.z<=d.z2+1e-6;
export const ZC_STAIRS=ZC_DATA.stairs;
export function zcSurfaces(x,z){
 const p={x,z},l=zcLocal(p),levels=ZC_DECKS.filter(d=>inside(p,d)).map(d=>({id:d.id,height:d.y}));
 for(const f of ZC_STAIRS)if(Math.abs(l.u-f.u)<=f.width/2+.001&&l.s>=f.s0-.001&&l.s<=f.s1+.001){
  const step=Math.min(f.steps,Math.max(1,Math.floor((l.s-f.s0)/(f.s1-f.s0)*f.steps+1e-6)+1));levels.push({id:f.id,height:O.y+f.h0+(f.h1-f.h0)*step/f.steps});
 }
 return levels;
}
export function zcSupport(x,z,max=Infinity){return zcSurfaces(x,z).some(q=>q.height<=max+1e-6);}
export const ZC_STATIONS=Object.freeze([
 {id:'zc-door-outer-a',name:'Zone C / sas extérieur',room:'zc-access-a',u:1.32,s:-1.22,door:'outer'},
 {id:'zc-door-outer-c',name:'Sas / retour Zone A',room:'zc-sas',u:1.32,s:1.0,door:'outer'},
 {id:'zc-door-inner-a',name:'Sas / Zone C',room:'zc-sas',u:1.32,s:7.7,door:'inner'},
 {id:'zc-door-inner-c',name:'Zone C / retour au sas',room:'zc-sas',u:-1.32,s:9.3,door:'inner'}
].map(d=>({id:d.id,name:d.name,room:d.room,action:'Actionner le sas',radius:1.85,zcDoor:d.door,...zcPoint(d.u,d.s)})));
// Carve only physical wall collisions intersecting the exact existing 3.8m
// opening, leaving jambs, slab, above-door and unrelated volumes intact.
export function carveZoneCOpening(colliders){
 const start=O.z-1.90,end=O.z+1.90,bottom=O.y,top=O.y+3.35,x0=O.x-.52,x1=O.x+.52;
 const out=[];
 for(const a of colliders){
  const left=a.x-a.hx,right=a.x+a.hx,near=a.z-a.hz,far=a.z+a.hz,lo=a.y,hi=a.y+a.height;
  if(!/wall|mur|paroi|limite/i.test(a.kind||'')||right<=x0||left>=x1||far<=start||near>=end||hi<=bottom||lo>=top){out.push(a);continue;}
  // Existing thin wall is split only along the passage/height rectangle.
  // Thick rock retains its flanks and the continuation outside the cut volume.
  let n=0;const part=(l,r,s,t,y,h)=>{if(r-l>.002&&t-s>.002&&h-y>.002)out.push({...a,id:(a.id||'wall')+'-zc-cut-'+n++,x:(l+r)/2,hx:(r-l)/2,z:(s+t)/2,hz:(t-s)/2,y,height:h-y});};
  const l=Math.max(left,x0),r=Math.min(right,x1),s=Math.max(near,start),t=Math.min(far,end),y=Math.max(lo,bottom),h=Math.min(hi,top);
  part(left,l,near,far,lo,hi);part(r,right,near,far,lo,hi);part(l,r,near,s,lo,hi);part(l,r,t,far,lo,hi);part(l,r,s,t,lo,y);part(l,r,s,t,h,hi);
 }
 return out;
}
export function installZoneCLayout(layout){
 layout.colliders=carveZoneCOpening(layout.colliders);layout.colliders.push(...ZC_COLLIDERS.map(c=>({...c})));
 layout.rooms.push(...ZC_ROOMS);layout.stations.push(...ZC_STATIONS);
}
// Local C-only 2-level navigation, lazily built. Existing A/B grid is unchanged.
export function wrapZoneCNavigation(base,layout,{radius=.36,step=.30}={}){
 const b=ZC_DATA.extent,w=Math.ceil((b.u2-b.u1)/step)+1,h=Math.ceil((b.s2-b.s1)/step)+1;
 const grids=new Map(),fixed=ZC_COLLIDERS.filter(c=>!c.walkableSurface);
 const isC=p=>zcLocal(p).s>=-.08;
 const localFloor=(p)=>{const a=zcLocal(p);return a.h>1.50?3.15:0;};
 const room=(p,id)=>{const d=ZC_ROOMS.find(q=>q.id===id);if(!d)return base.inRoom(p,id);const a=d.bounds;return Math.abs((p.elevation??p.y??0)-d.y)<.49&&p.x>=a[0]&&p.x<=a[2]&&p.z>=a[1]&&p.z<=a[3];};
 function free(u,s,h){
  const p=zcPoint(u,s,h);
  if(!zcSurfaces(p.x,p.z).some(q=>Math.abs(q.height-p.y)<.25))return false;
  return !fixed.some(c=>c.y<p.y+1.72&&c.y+c.height>p.y+.09&&Math.abs(c.x-p.x)<c.hx+radius&&Math.abs(c.z-p.z)<c.hz+radius);
 }
 const point=i=>({u:b.u1+(i%w)*step,s:b.s1+Math.floor(i/w)*step});
 const index=(u,s)=>Math.max(0,Math.min(h-1,Math.round((s-b.s1)/step)))*w+Math.max(0,Math.min(w-1,Math.round((u-b.u1)/step)));
 function grid(floor){if(grids.has(floor))return grids.get(floor);const solid=new Uint8Array(w*h);for(let i=0;i<solid.length;i++){const p=point(i);solid[i]=free(p.u,p.s,floor)?0:1;}grids.set(floor,solid);return solid;}
 function flat(a,b,floor){
  const solid=grid(floor),p=zcLocal(a),q=zcLocal(b);
  function near(v){const c=index(v.u,v.s);let best=-1,dist=1000;for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){const x=c%w+dx,z=Math.floor(c/w)+dz;if(x<0||z<0||x>=w||z>=h)continue;const i=z*w+x;if(solid[i])continue;const t=point(i),d=Math.hypot(t.u-v.u,t.s-v.s);if(d<dist){dist=d;best=i;}}return best;}
  const start=near(p),end=near(q);if(start<0||end<0)return null;const prev=new Int32Array(w*h);prev.fill(-1);prev[start]=start;const queue=new Int32Array(w*h);queue[0]=start;let rd=0,wr=1;
  while(rd<wr&&prev[end]===-1){const i=queue[rd++],x=i%w,z=Math.floor(i/w);for(const n of [x>0?i-1:-1,x<w-1?i+1:-1,z>0?i-w:-1,z<h-1?i+w:-1])if(n>=0&&!solid[n]&&prev[n]===-1){prev[n]=i;queue[wr++]=n;}}
  if(prev[end]===-1)return null;
  const path=[];for(let i=end;;i=prev[i]){const v=point(i);path.push(zcPoint(v.u,v.s,floor));if(i===start)break;}path.reverse();
  if(free(q.u,q.s,floor))path.push(zcPoint(q.u,q.s,floor));return path;
 }
 function internal(a,b){const x=localFloor(a),y=localFloor(b);if(x===y)return flat(a,b,x);let best=null;
  for(const f of ZC_STAIRS){
   const lower=zcPoint(f.u,f.s0-.21,0),upper=zcPoint(f.u,f.s1+.32,3.15),start=x===0?lower:upper,end=x===0?upper:lower;
   const one=flat(a,start,x),two=flat(end,b,y);if(!one||!two)continue;const steps=Array.from({length:f.steps},(_,j)=>{const k=x===0?j:f.steps-j-1;return zcPoint(f.u,f.s0+(k+.5)*(f.s1-f.s0)/f.steps,(k+1)*3.15/f.steps);});
   const route=[...one,...steps,end,...two];if(!best||route.length<best.length)best=route;
  }return best;
 }
 function path(a,b){const aa=isC(a),bb=isC(b);if(!aa&&!bb)return base.path(a,b);if(aa&&bb)return internal(a,b);const A=zcPoint(0,-.7),C=zcPoint(0,.35);if(bb){const first=base.path(a,A),second=internal(C,b);return first?.length&&second?.length?[...first,C,...second]:null;}const first=internal(a,C),second=base.path(A,b);return first?.length&&second?.length?[...first,A,...second]:null;}
 return {...base,path,inRoom:room,free(x,z,y=0){const p={x,z,elevation:y};if(!isC(p))return base.free(x,z,y);const a=zcLocal(p);return free(a.u,a.s,a.h);},walkPoint(p){if(!isC(p))return base.walkPoint(p);const h=zcSurfaces(p.x,p.z).find(q=>Math.abs(q.height-(p.y??p.elevation))<=.16);return h?{x:p.x,z:p.z,elevation:h.height}:null;},clear(a,b){if(!isC(a)&&!isC(b))return base.clear(a,b);return false;}};
}

