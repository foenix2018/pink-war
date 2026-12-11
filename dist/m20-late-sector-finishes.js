import {separationProfile} from './m20-separation-vault.js';

export function renderWatchMemorial(props,rooms,{box,beam,light}){
 const p=props.find(p=>p.kind==='memorial'&&p.sector===5),r=rooms.find(r=>r.id==='sector-5');
 if(!p||!r)return;
 const {x,y,z}=p,B=(u,v,n,w,h,d,m)=>box(x+u,y+v,z+n,w,h,d,m);
 B(0,2.707,.320,2.81,.226,.155,'dark');
 B(0,2.707,.397,2.66,.196,.010,'steel');
 B(0,.052,.025,3.70,.094,2.38,'bunker');
 B(0,.106,.70,3.61,.043,.095,'copper');
 for(const s of [-1,1]){
  B(s*1.72,1.38,-.50,.176,2.51,.44,'ivory');
  B(s*1.73,.26,-.59,.316,.25,.58,'steel');
  B(s*1.72,1.83,-.265,.052,1.44,.044,s<0?'pinkPanel':'bluePanel');
  B(s*1.72,2.62,-.43,.272,.12,.62,'steel');
  B(s*1.72,2.551,-.241,.135,.021,.181,'warm');
  light(x+s*1.72,y+2.52,z-.20,0xffd9be,2,4);
 }
 const top=r.height+r.h;
 for(const u of [-1.38,1.38])beam([x+u,top-.12,z+.15],[x+u,top-.70,z+.15],.079,'steel','cyl');
 box(x,top-.718,z+.15,3.44,.124,.58,'steel');
 box(x,top-.790,z+.18,2.96,.026,.267,'warm');
 light(x,top-.89,z+.25,0xffe5cb,8,9);
}

export function lineSpans(towers){
 const list=towers.filter(p=>p.sector==='sector-6');
 return [...new Set(list.map(p=>p.z))].sort((a,b)=>a-b).flatMap(z=>{
  const [a,b]=list.filter(p=>p.z===z).sort((a,b)=>a.x-b.x);
  return a&&b?[{a,b,z,base:Math.max(a.y,b.y),x0:a.x+.48,x1:b.x-.48}]:[];
 });
}
export function renderLineHall(towers,{box,beam,light}){
 for(const {a,b,z,base,x0,x1} of lineSpans(towers)){
  const h=base+8.25,step=(x1-x0)/8;
  for(const n of [z-.53,z+.53]){
   for(const y of [h,h+1.31])beam([x0,y,n],[x1,y,n],.142,'dark');
   for(let j=0;j<8;j++){
    const x=x0+j*step;
    beam([x,h,n],[x+step,h+1.31,n],.102,'steel');
    beam([x,h,n],[x,h+1.31,n],.104,'steel');
   }
   beam([x1,h,n],[x1,h+1.31,n],.104,'steel');
  }
  for(const t of [a,b]){
   box(t.x,h+.58,z,1.57,1.68,1.36,'steel');
   box(t.x,h-.23,z,1.49,.20,1.50,'dark');
  }
  for(const j of [1,3,5,7]){
   const x=x0+j*step;
   box(x,h,z,.122,.14,1.25,'steel');
   box(x,h-.157,z,1.64,.173,.58,'dark');
   box(x,h-.253,z,1.42,.019,.425,'warm');
   if(j===3||j===7)light(x,h-.46,z,0xffddb4,38,19);
  }
  beam([x0,h-.19,z-.36],[x1,h-.19,z-.36],.068,'cable','cyl');
 }
}

// Passive steel connections only; the original farewell controls all light and motion.
export function separationServicePlan(props,rooms){
 const r=rooms.find(p=>p.id==='sector-7');
 if(!r)return [];
 return props.filter(p=>p.kind==='separator'&&p.sector===7).map(p=>{
  const roof=separationProfile(r,(p.x-r.x)/(r.w*.5),(p.z-r.z)/(r.d*.5));
  return {p,bottom:p.y+p.h-.09,roof:roof[1]-.15};
 });
}
export function renderSeparationService(props,rooms,{box,beam}){
 for(const {p,bottom,roof} of separationServicePlan(props,rooms)){
  const {x,z,y}=p;
  box(x,bottom+.056,z,2.14,.20,.80,'steel');
  for(const side of [-1,1]){
   const u=x+side*.56;
   beam([u,bottom+.15,z-.22],[u,roof,z-.22],.134,'cable','cyl');
   beam([u+side*.22,bottom+.15,z-.22],[u+side*.22,roof,z-.22],.074,'steel','cyl');
   for(const yy of [bottom+.43,(bottom+roof)*.5,roof-.18])box(u+side*.12,yy,z-.22,.45,.12,.33,'steel');
   box(x+side*1.01,y+.038,z,1.75,.046,2.77,'steel');
  }
  box(x,roof+.064,z-.22,2.10,.176,.73,'dark');
 }
}
