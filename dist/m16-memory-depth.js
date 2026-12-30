import {isArchiveBay} from './m16-refuge-shell.js';
import {WALLS,ROOMS,groundSample} from './m16-layout.js?v=shared-navigation-v106-asp-v107-ext-v108';
export const MEMORY_SKY='./assets/cc0-m16-env/refuge-memoires.webp';
export const MEMORY_SERVICE_OUTPOSTS=Object.freeze([
  [-206,74,8,7,9],[-212,11,10,8,12],[-91,-204,8,7,12],[-24,-207,9,7,10],
  [206,26,10,8,10],[210,102,9,8,11]
].map(([x,z,a,b,h])=>Object.freeze({x,z,a,b,h,y:groundSample(x,z)})));
export function memoryDepthWalls({compact=false}={}){
 const b=[];
 for(const a of WALLS){
  const along=a.w>a.d,len=along?a.w:a.d,n=Math.max(2,Math.round(len/(compact?4.7:3.3))),width=len/n;
  for(let i=0;i<n;i++)b.push({a,along,width,centre:(i+.5-n/2)*width,detail:i%2===0});
 }
 return b;
}
export function paintMemoryDepth({box,beam,inst},{compact=false,replaceMemoryNorth=false}={}){
 const walls=memoryDepthWalls({compact});let count=0,sconces=0,roofSupports=0;
 const draw=(...a)=>{count++;box(...a);};const rod=(...a)=>{count++;beam(...a);};
 for(const p of walls)for(const side of [-1,1]){
  const {a,along,width,centre,detail}=p,base=a.y;
  const room=ROOMS.find(r=>a.id.startsWith(r.id+'-'));
  const mul=Math.abs((along?room.z:room.x)-(along?a.z:a.x)-side),opposite=Math.abs((along?room.z:room.x)-(along?a.z:a.x)+side);
  const inward=mul<opposite;
  const gallery=a.id.startsWith('memory')||a.id.startsWith('archives');
  if(inward&&replaceMemoryNorth&&a.id.startsWith("memory-n-1"))continue;
  const f=(m,u,y,w,h,t,o=0)=>{
   const at=(along?a.z:a.x)+side*((along?a.d:a.w)*.5+t/2+o),span=centre+u;
   draw(along?a.x+span:at,base+y,along?at:a.z+span,along?w:t,h,along?t:w,m);
  };
  if(inward&&isArchiveBay(a)){
   // The old blind interior lining must not cover the new aperture.
   f('walnut',0,.60,width-.17,.78,.073);
   f('gold',0,4.62,width-.20,.045,.045,.04);
   continue;
  }
  if(gallery&&inward){
   f('concrete',0,2.60,width-.20,2.72,.085);
   f('dark',-width*.45,2.58,.11,2.81,.12,.028);
   f('gold',0,1.22,width-.21,.070,.050,.09);
   f('gold',0,3.98,width-.21,.045,.045,.082);
   if(detail){
    f('dark',0,3.65,Math.min(width-.19,1.78),.22,.21,.03);
    f('warm',0,3.60,Math.min(width-.28,1.65),.058,.064,.175);sconces++;
   }
  }else{
   const accent=a.id.startsWith('medical')?'ceramic':a.id.startsWith('tunnel')?'rust':'steel';
   f('dark',0,.87,width-.15,.13,.09);
   f(accent,0,a.h-1.42,width-.14,.75,.062);
   f('steel',0,a.h-1.01,width-.15,.072,.10);
   f('dark',-width*.44,a.h-1.45,.074,.85,.089,.056);
   if(detail){
    f('rubber',0,a.h-1.48,Math.min(width-.42,1.6),.48,.082,.041);
    for(const dy of [-.144,0,.144])f('grate',0,a.h-1.48+dy,Math.min(width-.47,1.43),.036,.040,.114);
   }
  }
 }
 for(const r of ROOMS.filter(r=>r.id!=='memory')){
  for(const s of [-1,1]){
   const y=r.height+r.h+.53,x=r.x+s*r.w*.34,z=r.z-r.d*.14;
   draw(x,y-.05,z,2.72,.45,1.58,'dark');
   draw(x,y+.22,z,2.63,.18,1.49,'steel');
   for(let j=-2;j<=2;j++)draw(x+j*.30,y+.35,z,.084,.093,1.22,'rubber');
   for(const a of [-1,1])rod([x+a,y+.19,z-.55],[x+a,y-.19,z-.85],.093,'steel','cyl');
   roofSupports++;
  }
 }
 for(const p of MEMORY_SERVICE_OUTPOSTS){
  const {x,z,y,a,b,h}=p,base=y-3.1;
  draw(x,base+.24,z,a*2.08,.90,b*2.08,'concrete');
  draw(x,base+h*.43,z,a*2,h*.85,b*2,'dark');
  for(const s of [-1,1]){
   inst('box','concrete',x+s*a*.49,base+h*.89,z,a*1.12,.33,b*2.12,0,0,-s*.145);count++;
   for(let j=-2;j<=2;j++){
    const u=x+j*a*.36,q=z+s*(b+.070);
    draw(u,base+h*.59,q,a*.24,1.60,.14,'rubber');
    draw(u,base+h*.59,q+s*.092,a*.19,.96,.08,j%2?'glass':'paint');
   }
   draw(x+s*a*.995,base+h*.27,z,.175,.44,b*1.92,'concrete');
  }
  rod([x-a*.57,base+h*.72,z-b*.35],[x-a*.57,base+h+3.1,z-b*.35],.105,'steel','cyl');
 }
 return {wallBays:walls.length,sconces,roofSupports,outposts:MEMORY_SERVICE_OUTPOSTS.length,pieces:count};
}
