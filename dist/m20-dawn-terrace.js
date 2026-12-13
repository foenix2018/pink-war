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
export function attachDawnPause(T,root,floor,{box,mesh,geo,mats,steelSurface}){
 const places=planDawnPause(floor),units=places.flatMap(p=>p.models);
 const matsOwn=[],green=[],straw=[];
 const tri=(bucket,p,yaw,u,y,n,h,slant,turn)=>{
  const w=.026+(turn%3)*.008,tx=Math.cos(turn)*w,tz=Math.sin(turn)*w;
  for(const [x,v,z] of [[u-tx,y,n-tz],[u+tx,y,n+tz],[u+slant,y+h,n+.036]]){
   const [dx,dz]=rotate(yaw,x,z);
   bucket.push(p.x+dx,p.y+v,p.z+dz);
  }
 };
 for(const p of places){
  // Wear at the feet is given a narrower separate patch, not a blocking lip.
  const [dx,dz]=rotate(p.yaw,0,.70);
  const turned=Math.abs(Math.sin(p.yaw))>.5;
  box(p.x+dx,p.y+.077,p.z+dz,turned?1.39:3.40,.015,turned?3.40:1.39,'concrete');
  const planter=p.models[1];
  for(let i=0;i<11;i++){
   const u=-1.05+i*.212, n=.09*Math.sin(i*1.39);
   for(let j=0;j<7;j++){
    const turn=(i*2+j)*1.46;
    tri((i+j)%4===0?straw:green,planter,p.yaw,u+.052*Math.sin(turn),.37,n+.075*Math.cos(turn),.115+.19*(.5+.5*Math.sin(i*2+j*.81)),.10*Math.sin(turn),turn);
   }
  }
 }
 const cover=[];
 for(const [points,color] of [[green,0x69764a],[straw,0xb3a47a]]){
  if(points.length===0)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color,roughness:.96,side:T.DoubleSide});
  matsOwn.push(mat);
  const o=mesh(g,mat,0,0,0);o.receiveShadow=true;o.userData.noWorldShadow=true;cover.push(o);
 }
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
  furniture.dispose();for(const o of cover){o.geometry.dispose();o.removeFromParent();}
  for(const mat of matsOwn)mat.dispose();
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
