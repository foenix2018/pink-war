import {buildVeillePlanterFoliage} from './m20-environment-finish.js';
import {attachArchiveReading} from './m15-archive-reading.js';

const sites=[
 {id:'ouest',x:95.7,z:-146.1,yaw:0},
 {id:'est',x:121.45,z:-137.80,yaw:-Math.PI/2},
];
const rotate=(yaw,u,n)=>[u*Math.cos(yaw)+n*Math.sin(yaw),n*Math.cos(yaw)-u*Math.sin(yaw)];
export function planDawnPause(floor){
 if(!floor||floor.id!=='sector-8')return [];
 return sites.map(s=>{
  const y=floor.height,rotateSize=(w,d)=>Math.abs(Math.sin(s.yaw))>.5?[d,w]:[w,d];
  const models=[
   ['banc',0,2.224,.690,.87],
   ['bac',-.98,2.78,.804,.44],
  ].map(([name,n,width,depth,h])=>{
   const [dx,dz]=rotate(s.yaw,0,n),[w,d]=rotateSize(width,depth);
   return {id:'aube-'+s.id+'-'+name,name,yaw:s.yaw,x:s.x+dx,y,z:s.z+dz,w,d,h,width,depth};
  });
  return {...s,y,models};
 });
}
export function dawnPauseCollisions(floor){
 return planDawnPause(floor).flatMap(s=>s.models.map(p=>({id:p.id,kind:'dawn-terrace-furniture',x:p.x,y:p.y,z:p.z,hx:p.w/2,hz:p.d/2,height:p.h,navPad:.08})));
}
export function attachDawnPause(T,root,floor,{box,mesh,geo,mats,steelSurface,compact=false}){
 const places=planDawnPause(floor),units=places.flatMap(p=>p.models);
 for(const p of places){
  const [dx,dz]=rotate(p.yaw,0,.70),turned=Math.abs(Math.sin(p.yaw))>.5;
  box(p.x+dx,p.y+.077,p.z+dz,turned?1.39:3.40,.015,turned?3.40:1.39,'concrete');
 }
 const plants=buildVeillePlanterFoliage(T,places,{compact});
 const plantMat=new T.MeshStandardMaterial({name:'Terrasse / graminées et succulentes',vertexColors:true,roughness:.95,side:T.DoubleSide});
 const cover=mesh(plants,plantMat,0,0,0);cover.receiveShadow=true;cover.userData.noWorldShadow=true;
 const catalog=Object.fromEntries(units.map(p=>[p.id,{asset:new URL('./assets/m20/aube-'+p.name+'.pwm.gz',import.meta.url),yaw:p.yaw}]));
 const fallback=([p])=>{
  const out=[],B=(u,v,n,w,h,d,m)=>{
   const [x,z]=rotate(p.yaw,u,n),o=mesh(geo.box,mats[m],p.x+x,p.y+v,p.z+z);
   o.scale.set(w,h,d);o.rotation.y=p.yaw;out.push(o);
  };
  if(p.name==='banc'){
   for(const u of [-.79,.79])B(u,.22,0,.28,.40,.61,'steel');
   B(0,.485,0,2.19,.067,.56,'wood');B(0,.751,-.245,2.13,.19,.075,'wood');
  }else{
   B(0,.14,0,2.73,.27,.73,'bunker');
   for(const z of [-.324,.324])B(0,.367,z,2.73,.13,.14,'steel');
  }
  return {dispose(){for(const o of out)o.removeFromParent();}};
 };
 const furniture=attachArchiveReading(T,root,units,fallback,{catalog,steelSurface,fetchTimeout:12000});
 return {ready:furniture.ready,stats:furniture.stats,dispose(){
  furniture.dispose();cover.removeFromParent();plants.dispose();plantMat.dispose();
 }};
}

// Flush cutoff drains between the viewing patio and the mountain. Break the
// empty strip with usable infrastructure rather than props in the walk lane.
export function renderDawnDrainage(floor,{box,compact=false}){
 if(floor?.id!=='sector-8')return {runs:0,grates:0};
 let grates=0;
 const lengths=[{x:94.6,span:12.6},{x:114.6,span:17.2}], z=floor.z1+1.79, y=floor.height;
 for(const {x,span} of lengths){
  box(x,y+.059,z,span+.18,.018,.49,'concrete');
  box(x,y+.072,z,span,.012,.32,'dark');
  for(const s of [-1,1])box(x,y+.083,z+s*.157,span,.025,.037,'steel');
  const n=Math.floor(span/.91);
  for(let i=0;i<n;i++){
   const k=x-span*.5+(i+.5)*(span/n),nBars=compact?5:7;
   for(let j=0;j<nBars;j++)box(k+((j+.5)/nBars-.5)*.81,y+.084,z,.042,.024,.274,'steel');
   if(i===n-1||i%4===0){
    box(k,y+.098,z,.34,.018,.28,'dark');
    for(const s of [-1,1])box(k+.12*s,y+.109,z,.035,.01,.055,'steel');
   }
   grates++;
  }
 }
 return {runs:lengths.length,grates};
}
