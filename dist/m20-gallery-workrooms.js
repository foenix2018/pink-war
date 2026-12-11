import {attachArchiveReading} from './m15-archive-reading.js';

const rooms=[
 {id:'s20-sector-1-0',yaw:Math.PI/2,units:[
  ['cellules',-1.32,-3.03,2.90,.82,2.44,'steel'],['diagnostic',1.70,-3.01,1.62,.80,1.805,'dark'],
 ]},
 {id:'s20-sector-1-1',yaw:Math.PI,units:[
  ['etabli',-1.48,-2.62,2.15,.88,1.31,'wood'],['essai',1.54,-2.67,1.24,.78,1.41,'steel'],
 ]},
];
function local(room,yaw,u,v,n){
 const sx=Math.round(Math.sin(yaw)),cz=Math.round(Math.cos(yaw));
 return [room.x+u*cz+n*sx,room.y+v,room.z-u*sx+n*cz];
}
export function planM20Gallery(spaces){
 return rooms.flatMap(spec=>{
  const room=spaces.rooms.find(s=>s.id===spec.id);
  if(!room)return [];
  const rotated=spec.yaw===Math.PI/2;
  const furniture=spec.units.map(([name,u,n,w,d,h,material])=>{
   const [x,y,z]=local(room,spec.yaw,u,0,n);
   return {id:room.id+'-'+name,name,u,n,x,y,z,w:rotated?d:w,d:rotated?w:d,localW:w,localD:d,h,material,yaw:spec.yaw};
  });
  return [{room,yaw:spec.yaw,replaces:room.id+'-furn',width:rotated?room.d:room.w,depth:rotated?room.w:room.d,furniture}];
 });
}
export function gallerySpacePlan(spaces){
 const replaced=new Set(planM20Gallery(spaces).map(p=>p.replaces));
 return {...spaces,furniture:spaces.furniture.filter(p=>!replaced.has(p.id))};
}
export function galleryCollisions(spaces){
 return planM20Gallery(spaces).flatMap(s=>s.furniture.map(p=>({
  id:p.id,kind:'gallery-furniture',x:p.x,y:p.y,z:p.z,hx:p.w/2,hz:p.d/2,height:p.h,navPad:.08,
 })));
}
export function attachM20Gallery(T,root,spaces,{box,beam,light,mesh,geo,mats,steelSurface}){
 const plans=planM20Gallery(spaces);
 for(const p of plans){
  const control=p.room.id.endsWith('-0'),half=p.width/2,back=p.depth/2;
  const P=(u,v,n)=>local(p.room,p.yaw,u,v,n),rotated=p.yaw===Math.PI/2;
  const B=(u,v,n,w,h,d,m)=>box(...P(u,v,n),rotated?d:w,h,rotated?w:d,m);
  const wire=(a,b,r=.042,m='cable')=>beam(P(...a),P(...b),r,m,'cyl');
  // Separate floor treatments; no step and no new floor colliders.
  if(control){
   B(0,.064,-1.70,p.width-.72,.017,1.15,'rubber');
   for(const side of [-1,1]){
    B(side*(half-.44),.065,-1.70,.065,.021,1.19,'yellowPaint');
   }
   B(0,.065,-1.124,p.width-.83,.021,.053,'yellowPaint');
  }else{
   B(-1.48,.064,-1.54,2.67,.017,1.05,'rubber');
   B(-1.48,.065,-1.02,2.67,.021,.055,'steel');
  }
  for(const side of [-1,1]){
   B(side*(half-.153),.77,0,.08,1.12,p.depth-.49,control?'bluePanel':'paint');
   B(side*(half-.105),1.35,0,.10,.10,p.depth-.43,'steel');
   for(let i=-2;i<=2;i++)B(side*(half-.199),.77,i*1.04,.014,1.12,.036,'dark');
  }
  B(0,1.35,-back+.153,p.width-.40,.10,.08,'steel');
  B(0,3.96,-back+.55,p.width-.52,.105,.34,'steel');
  for(const u of [-half+.5,0,half-.50])B(u,4.19,-back+.55,.075,.36,.42,'dark');
  // Tray route ends at mock cabinet glands or the rear of the workbench.
  if(control){
   for(const u of [-2.26,-1.32,-.38])wire([u,2.43,-3.147],[u,3.92,-3.147],.078,'dark');
   wire([1.97,3.96,-back+.55],[1.97,3.96,-back+.17]);
   wire([1.97,3.96,-back+.17],[1.97,1.12,-back+.17]);
   wire([1.97,1.12,-back+.17],[1.97,1.12,-3.33]);
   B(1.62,2.64,-back+.169,1.62,.74,.091,'dark');
   B(1.62,2.64,-back+.107+.127,1.47,.62,.054,'bluePanel');
   for(let i=0;i<3;i++)B(1.41+i*.23,2.65-i*.081,-back+.268,.75-i*.17,.020,.013,'blue');
  }else{
   for(const u of [-1.95,1.83]){
    wire([u,3.93,-back+.55],[u,3.93,-back+.16]);
    wire([u,3.93,-back+.16],[u,1.18,-back+.16]);
    wire([u,1.18,-back+.16],[u,1.18,-2.97]);
   }
   B(-1.48,2.09,-back+.17,2.21,.91,.095,'steel');
   B(-1.48,2.09,-back+.108+.125,2.09,.79,.050,'dark');
   for(let i=0;i<5;i++){
    const u=-2.33+i*.29,v=2.24-(i%3)*.07;
    B(u,v,-back+.275,.055,.34-(i%3)*.05,.04,'ivory');
    B(u,v-.16,-back+.282,.097,.125,.045,i%2?'yellowPaint':'paint');
    if(i<3){
     B(u-.044,v+.19-(i%3)*.025,-back+.278,.033,.066,.038,'ivory');
     B(u+.044,v+.19-(i%3)*.025,-back+.278,.033,.066,.038,'ivory');
    }
   }
   for(const i of [0,1,2])B(-.75,2.17-i*.145,-back+.280,.151-i*.031,.081,.04,'paint');
   B(-1.48,1.73,-back+.35,2.12,.058,.40,'steel');
   B(-1.48,1.685,-back+.49,1.43,.039,.12,'warm');
   light(...P(-1.48,1.56,-back+.48),0xffdeb5,2.4,2.75);
  }
  // Return-air grille set into the lateral wall over the clearance line.
  const ventSide=control?-1:1;
  B(ventSide*(half-.16),2.64,.76,.092,.49,1.17,'dark');
  for(let i=0;i<6;i++)B(ventSide*(half-.214),2.48+i*.063,.76,.024,.019,1.01,'steel');
  for(const n of [-1.60,1.25]){
   B(0,4.12,n,p.width-.78,.21,.12,'dark');
   B(-.77,3.986,n,1.42,.078,.228,'steel');
   B(-.77,3.938,n,1.22,.020,.145,control?'blue':'warm');
   light(...P(-.77,3.78,n),control?0xc7e4ff:0xffe3b5,10.0,7.5);
  }
 }
 const units=plans.flatMap(p=>p.furniture);
 const catalog=Object.fromEntries(units.map(p=>[p.id,{asset:new URL('./assets/m20/galerie-'+p.name+'.pwm.gz',import.meta.url),yaw:p.yaw}]));
 const fallback=([p])=>{
  const out=[];
  const b=(u,v,n,w,h,d,m)=>{
   const o=mesh(geo.box,mats[m],...local(p,p.yaw,u,v,n));o.scale.set(w,h,d);o.rotation.y=p.yaw;out.push(o);
  };
  if(p.name==='cellules'){
   b(0,.09,0,2.86,.18,.80,'dark');
   for(const a of [-.94,0,.94]){
    b(a,1.16,-.04,.89,2.22,.66,'steel');
    b(a,1.95,.30,.65,.31,.08,'dark'); b(a,1.98,.35,.38,.086,.014,'white');
   }
  }else if(p.name==='essai'){
   b(0,.51,0,1.17,1.02,.73,'steel'); b(0,1.20,0,1.01,.34,.57,'dark');
   b(-.23,1.25,.29,.37,.13,.014,'blue');
  }else{
   b(0,.94,0,p.localW,.095,p.localD,p.name==='etabli'?'wood':'steel');
   for(const a of [-1,1])for(const z of [-1,1])b(a*(p.localW/2-.10),.46,z*.29,.070,.91,.072,'steel');
   b(0,1.10,-.12,.65,.23,.40,'dark');
   if(p.name==='diagnostic')b(.34,1.57,-.25,.62,.36,.065,'blue');
   else b(.62,.50,0,.69,.73,.68,'dark');
  }
  return {dispose(){for(const m of out)m.removeFromParent();}};
 };
 return attachArchiveReading(T,root,units,fallback,{catalog,steelSurface,fetchTimeout:12000});
}
