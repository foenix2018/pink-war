export const JANUS_ORDERS=Object.freeze({
 id:'s1-1',x:-50,z:138.55,supportZ:139.38,backZ:140.24,backWidth:5.25,backHeight:3.24,backDepth:.33,
 units:Object.freeze([{offset:-1.73,id:'tiroirs',w:1.41,d:.86,h:2.66},{offset:1.73,id:'classeurs',w:1.48,d:.91,h:2.66}]),
});
export function janusOrdersSolids(height){
 const p=JANUS_ORDERS;
 return [...p.units.map(u=>{
  const x=p.x+u.offset,z=p.supportZ;
  return {id:'m18-janus-ordres-'+u.id,kind:'mobilier d’archives',x,z,y:height(x,z),hx:u.w/2,hz:u.d/2,height:u.h,navPad:.07};
 }),{id:'m18-janus-ordres-dosseret',kind:'cloison technique',x:p.x,z:p.backZ,y:height(p.x,p.backZ),hx:p.backWidth/2,hz:p.backDepth/2,height:p.backHeight,navPad:.07}];
}
export function janusOrdersReadout({done=false,available=false,hold=null}={}){
 if(done)return {label:'Ordres consultés',second:null,tone:'done'};
 if(hold?.name===JANUS_ORDERS.id)return {label:'Lecture en cours',second:Math.max(0,Math.ceil(hold.remaining)),tone:'reading'};
 if(available)return {label:'Ordres initiaux',second:null,tone:'available'};
 return {label:'Index local',second:null,tone:'idle'};
}
