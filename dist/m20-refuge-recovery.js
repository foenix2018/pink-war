import {attachArchiveReading} from './m15-archive-reading.js';

const furniture=[
 {id:'refuge-paravent',model:'paravent',x:-121.9,z:130.04,w:2.38,d:.56,h:1.82},
 {id:'refuge-repos-1',model:'lit-camp',x:-121.9,z:123.75,w:2.19,d:.72,h:.77},
 {id:'refuge-repos-2',model:'lit-camp',x:-121.9,z:126.87,w:2.19,d:.72,h:.77},
 {id:'refuge-desserte',model:'desserte',x:-123.96,z:125.31,w:1.12,d:.62,h:.96},
];
export const recoveryPlans=floor=>floor?.id==='sector-0'?furniture.map(p=>({...p,y:floor.height})):[];
export const recoveryCollisions=floor=>recoveryPlans(floor).map(p=>({
 id:p.id,kind:'refuge-recovery-furniture',x:p.x,z:p.z,y:p.y,hx:p.w/2,hz:p.d/2,height:p.h,navPad:.08,
}));

export function attachRefugeRecovery(T,root,floor,{box,mesh,geo,mats,steelSurface}){
 const units=recoveryPlans(floor);
 for(const p of units){
  // Separate wear footprints, thinner than a threshold: never a navigation collider.
  box(p.x,p.y+.077,p.z,p.w+.36,.015,p.d+.38,'refugeFloor');
 }
 const fallback=([p])=>{
  const parts=[];
  const B=(u,v,n,w,h,d,m)=>{
   const o=mesh(geo.box,mats[m],p.x+u,p.y+v,p.z+n);
   o.scale.set(w,h,d);parts.push(o);return o;
  };
  if(p.model==='lit-camp'){
   for(const u of [-.84,.84])for(const q of [-1,1])B(u,.295,0,.057,.69,.061,'steel').rotation.x=q*.74;
   for(const n of [-.314,.314])B(0,.57,n,2.1,.053,.048,'steel');
   B(0,.609,0,2.07,.08,.61,'blanket');
   B(-.77,.69,0,.39,.121,.50,'fabric');B(.41,.669,0,1.18,.063,.59,'aegis');
  }else if(p.model==='paravent'){
   for(const u of [-1.12,0,1.12]){B(u,.9,0,.048,1.76,.05,'steel');B(u,.047,0,.13,.09,.54,'dark');}
   B(0,1.76,0,2.24,.043,.046,'steel');B(0,1.04,0,2.2,1.29,.047,'blanket');
  }else{
   for(const u of [-.47,.47])for(const n of [-.24,.24])B(u,.44,n,.051,.84,.05,'steel');
   for(const y of [.24,.76])B(0,y,0,1.045,.049,.55,'steel');
   B(-.24,.85,0,.49,.136,.38,'ivory');B(.25,.825,-.07,.27,.078,.22,'aegis');
  }
  return {dispose(){for(const o of parts)o.removeFromParent();}};
 };
 const catalog=Object.fromEntries(units.map(p=>[p.id,{
  asset:new URL(p.model==='lit-camp'?'./assets/m20/refuge-lit-camp-blender.pwm.gz':'./assets/m20/refuge-'+p.model+'.pwm.gz',import.meta.url),yaw:0,
 }]));
 return attachArchiveReading(T,root,units,fallback,{catalog,steelSurface,fetchTimeout:12000});
}
