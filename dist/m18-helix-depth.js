import {WALLS,ROOMS,groundSample} from './m18-layout.js';
export const HELIX_DAWN='./assets/cc0-m18-env/helix-aube.webp';
export const HELIX_MACHINE_SHEDS=Object.freeze([
 [-205,113,8,7,9],[-206,-19,10,8,17],[-98,-208,11,7,13],[-12,-206,9,7,10],
 [205,-62,9,7,17],[205,85,8,8,11]
].map(([x,z,a,b,h])=>Object.freeze({x,z,a,b,h,y:groundSample(x,z)})));
export function plantWallBays({compact=false}={}){
 const bays=[];
 for(const a of WALLS){
  const along=a.w>a.d,len=along?a.w:a.d,n=Math.max(2,Math.round(len/(compact?4.7:3.3))),width=len/n;
  for(let i=0;i<n;i++)bays.push({a,along,width,centre:(i+.5-n/2)*width,detail:i%2===0});
 }
 return bays;
}
export function paintHelixDepth({box,beam,inst,cyl},{compact=false,omitOldShedRoofs=false,omitExterior=null}={}){
 const walls=plantWallBays({compact});let count=0,verticalSets=0,roofSupports=0;
 const draw=(...a)=>{count++;box(...a);};const rod=(...a)=>{count++;beam(...a);};
 for(const p of walls)for(const side of [-1,1]){
  const {a,along,width,centre,detail}=p,base=a.y;
  if(side===1&&omitExterior?.(a))continue;
  const f=(m,u,y,w,h,t,o=0)=>{
   const at=(along?a.z:a.x)+side*((along?a.d:a.w)*.5+t/2+o),span=centre+u;
   draw(along?a.x+span:at,base+y,along?at:a.z+span,along?w:t,h,along?t:w,m);
  };
  const accent=a.id.startsWith('wall-2')?'paint':a.id.startsWith('wall-3')?'rust':'steel';
  const power=a.id.startsWith('wall-6')||a.id.startsWith('wall-7');
  f('dark',0,1.05,width-.15,.15,.068);
  f(accent,0,a.h-2.22,width-.27,1.47,.088);
  f('steel',0,a.h-1.42,width-.16,.118,.128);
  f('dark',-width*.42,a.h-2.27,.14,1.62,.12,.064);
  if(detail){
   f('rubber',0,a.h-2.24,Math.min(width-.47,1.60),.62,.082,.041);
   for(const dy of [-.198,0,.198])f('grate',0,a.h-2.24+dy,Math.min(width-.56,1.43),.039,.050,.114);
   if(power){
    f('steel',width*.31,2.38,.19,4.52,.083,.045);
    f('dark',width*.31,2.68,.243,.18,.137,.076);
    f('dark',width*.31,4.36,.243,.18,.137,.076);
    f('paint',width*.31,2.57,.108,.54,.070,.133);
    verticalSets++;
   }
  }
 }
 for(const r of ROOMS)for(const s of [-1,1]){
  const y=r.height+r.h+.58,x=r.x+s*r.w*.33,z=r.z-r.d*.14;
  draw(x,y-.07,z,3.05,.44,1.56,'dark');
  draw(x,y+.21,z,2.96,.21,1.45,'steel');
  for(let j=-2;j<=2;j++)draw(x+j*.33,y+.35,z,.084,.093,1.17,'rubber');
  for(const a of [-1,1])rod([x+a,y+.19,z-.55],[x+a,y-.19,z-.85],.093,'steel','cyl');
  roofSupports++;
 }
 for(const p of HELIX_MACHINE_SHEDS){
  const {x,z,y,a,b,h}=p,base=y-3.1;
  draw(x,base+.24,z,a*2.08,.90,b*2.08,'concrete');
  draw(x,base+h*.40,z,a*2,h*.80,b*2,'dark');
  for(const s of [-1,1]){
   if(!omitOldShedRoofs){inst('box','concrete',x+s*a*.49,base+h*.87,z,a*1.12,.33,b*2.12,0,0,-s*.145);count++;}
   for(let j=-1;j<=1;j++){
    const u=x+j*a*.49,q=z+s*(b+.070);
    draw(u,base+h*.54,q,a*.29,2.16,.14,'rubber');
    draw(u,base+h*.54,q+s*.092,a*.22,1.25,.08,j%2?'glass':'paint');
   }
   rod([x+s*a*.67,base+h*.72,z-b*.35],[x+s*a*.67,base+h+3.1,z-b*.35],.237,'steel','cyl');
   cyl(x+s*a*.67,base+h+3.18,z-b*.35,.27,.15,'dark');count++;
  }
 }
 return {wallBays:walls.length,verticalSets,roofSupports,sheds:HELIX_MACHINE_SHEDS.length,pieces:count};
}
