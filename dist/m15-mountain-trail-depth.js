import {EXPLORATION,DECKS,WALLS,ROOMS,SOLIDS,groundSample} from './m15-layout.js';
import {M15_DRIVEWAYS} from './m15-floor-spec.js';
export const PINK_MASSIF_SKY='./assets/cc0-m15-env/pink-massif.webp';
const rngFrom=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const segments=[...EXPLORATION,...M15_DRIVEWAYS].flatMap(r=>r.points.slice(1).map((b,i)=>({a:r.points[i],b,w:r.width/2,id:r.id})));
function distance({a,b},x,z){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
}
export function clearMountainShoulder(x,z){
 return segments.every(l=>distance(l,x,z)>l.w+.56)&&!DECKS.some(o=>x>o.x1-.67&&x<o.x2+.67&&z>o.z1-.67&&z<o.z2+.67)
  &&!SOLIDS.some(o=>Math.abs(x-o.x)<o.w/2+.68&&Math.abs(z-o.z)<o.d/2+.68);
}
export function trailShoulders({compact=false}={}){
 const rnd=rngFrom(14717),out=[];
 for(const a of segments.slice(0,segments.length-M15_DRIVEWAYS.reduce((n,r)=>n+r.points.length-1,0))){
  const dx=a.b[0]-a.a[0],dz=a.b[1]-a.a[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
  for(let u=2.2;u<len-1.6;u+=compact?7.4:5.1)for(const s of [-1,1]){
   const gap=a.w+1.25+rnd()*2.9,x=a.a[0]+u*dx/len+nx*s*gap,z=a.a[1]+u*dz/len+nz*s*gap;
   if(!clearMountainShoulder(x,z))continue;
   const y=groundSample(x,z),g=Math.max(Math.abs(groundSample(x+.65,z)-y),Math.abs(groundSample(x,z+.65)-y));
   if(g>.78)continue;
   out.push({id:a.id,x,z,y,nx,nz,size:.46+rnd()*.23,snow:rnd()>.44,angle:rnd()*6.28,tufts:g<.46&&rnd()>.22});
  }
 }
 return out;
}

export function trailScreeTintPlan({compact=false}={}){
 const bins=new Map(),cell=8;
 for(const p of trailShoulders({compact})){
  const mark={...p,r:2.9+p.size*1.14};
  for(let ix=Math.floor((p.x-mark.r)/cell);ix<=Math.floor((p.x+mark.r)/cell);ix++){
   for(let iz=Math.floor((p.z-mark.r)/cell);iz<=Math.floor((p.z+mark.r)/cell);iz++){
    const k=ix+':'+iz;
    if(!bins.has(k))bins.set(k,[]);
    bins.get(k).push(mark);
   }
  }
 }
 return (x,z,base,walk)=>{
  if(walk)return base;
  const nearby=bins.get(Math.floor(x/cell)+':'+Math.floor(z/cell));
  if(!nearby)return base;
  let amount=0;
  for(const p of nearby){
   const f=Math.max(0,1-Math.hypot(p.x-x,p.z-z)/p.r);
   amount=Math.max(amount,f*f*.85);
  }
  if(!amount||!clearMountainShoulder(x,z))return base;
  const target=[.71,.68,.62];
  return base.map((v,i)=>v+(target[i]-v)*amount);
 };
}
export function paintMountainTrailDepth({box,beam,inst},{compact=false}={}){
 let parts=0,wallBays=0,gutters=0;
 const draw=(...v)=>{parts++;box(...v);},bar=(...v)=>{parts++;beam(...v);},stamp=(...v)=>{parts++;inst(...v);};
 const shoulders=trailShoulders({compact}),rnd=rngFrom(4377);
 for(const p of shoulders){
  for(let j=0;j<(compact?3:5);j++){
   const off=(j-1)*.31, beside=(rnd()-.5)*.49,x=p.x+p.nx*beside-p.nz*off,z=p.z+p.nz*beside+p.nx*off;
   if(!clearMountainShoulder(x,z))continue;
   const size=p.size*(.42+rnd()*.47),y=groundSample(x,z);
   stamp('rock','rock',x,y+size*.078,z,size,size*.45,size*.58,.07,p.angle+j*.51,-.08);
   if(p.snow&&j===0)stamp('rock','snow',x,y+size*.18,z,size*.88,size*.20,size*.47,0,p.angle,0);
  }
  if(p.tufts)for(let k=0;k<4;k++){
   const a=p.angle+k*1.52;
   const x=p.x+Math.cos(a)*.22,z=p.z+Math.sin(a)*.22;
   if(clearMountainShoulder(x,z))bar([x,p.y+.02,z],[x+Math.cos(a)*.26,p.y+.30+rnd()*.07,z+Math.sin(a)*.26],.039,k%3?'leaf2':'leaf','cyl');
  }
 }
 for(const p of WALLS){
  const along=p.w>p.d,len=along?p.w:p.d,h=p.h,n=Math.ceil(len/(compact?4.6:3.1)),width=len/n;
  for(let i=0;i<n;i++){
   const u=(i+.5-n/2)*width; wallBays++;
   for(const side of [-1,1]){
    const face=(material,d,y,w,ht,t,off=0)=>{
     const at=(along?p.z:p.x)+side*((along?p.d:p.w)/2+t/2+off);
     draw(along?p.x+u+d:at,p.y+y,along?at:p.z+u+d,along?w:t,ht,along?t:w,material);
    };
    face('dark',0,1.10,width-.13,.12,.064);
    face('steel',0,1.26,width-.18,.065,.09);
    face(p.id.startsWith('pods')?'polymer':'concrete',0,h-2.62,width-.17,1.05,.074);
    face('steel',0,h-2.04,width-.13,.096,.117);
    if(i%2===0){
     face('rubber',0,h-2.53,Math.min(1.71,width-.38),.53,.1,.049);
     for(const v of [-.17,0,.17])face('grate',0,h-2.53+v,Math.min(1.51,width-.48),.042,.060,.105);
    }
   }
  }
 }
 for(const r of ROOMS.filter(r=>r.id!=='pods')){
  for(const s of [-1,1]){
   const y=r.height+r.h+.31,z=r.z+s*r.d*.49;
   bar([r.x-r.w*.47,y,z],[r.x+r.w*.47,y,z],.18,'steel','cyl');
   for(const k of [-.34,.34]){
    const x=r.x+r.w*k;
    bar([x,y,z],[x,y-2.35,z+s*.074],.11,'steel','cyl');
    draw(x,y-.36,z,.30,.15,.25,'dark');gutters++;
   }
  }
 }
 return {shoulders:shoulders.length,trails:new Set(shoulders.map(a=>a.id)).size,wallBays,gutters,parts};
}
