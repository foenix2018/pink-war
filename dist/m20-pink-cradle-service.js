// Visual-only service connections for the existing synchronization capsules.
export function pinkCradleServicePlan(props,roof){
 if(!roof)return [];
 return props.filter(p=>p.sector===3&&p.kind==='cradle').map((p,i)=>({
  ...p,tint:i?'bluePanel':'pinkPanel',cap:p.y+p.h-.028,underside:roof.height+roof.h+.018,
 }));
}
export function renderPinkCradleService(props,roof,{box,beam,serviceBox=box,serviceBeam=beam}){
 for(const p of pinkCradleServicePlan(props,roof)){
  const {x,y,z,tint,cap,underside}=p;
  box(x,cap+.095,z,1.89,.18,.76,'ivory');
  box(x,cap+.19,z,1.47,.056,.65,tint);
  box(x,underside-.108,z,2.28,.22,1.58,'steel');
  box(x,underside-.24,z,2.16,.085,.38,'dark');
  for(const s of [-1,1]){
   const u=x+s*.51;
   box(u,cap+.21,z,.26,.12,.27,'dark');
   for(const q of [-1,1]){
    const n=z+q*.15;
    serviceBeam([u,cap+.237,n],[u,underside-.256,n],.082,q===s?'cable':'steel','cyl');
   }
   for(const h of [cap+.64,underside-.57])serviceBox(u,h,z,.24,.12,.44,'ivory');
   box(u,cap+.32,z-.222,.15,.052,.024,tint==='pinkPanel'?'pink':'blue');
   box(x+s*.82,y+.038,z,1.39,.045,2.15,'bluePanel');
  }
 }
}
