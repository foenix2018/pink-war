export const INTERCHANGE_BOUNDARY=97.5;
export const INTERCHANGE_SHOW=Object.freeze({x:111.2,y:10.4,z:-63.7,terminalX:116.7,roadZ:-63.7});
export const INTERCHANGE_SECTIONS=Object.freeze([
 {id:'amorce',x:103.60,w:5.25,falls:false},
 {id:'tablier-1',x:109.29,w:5.90,falls:true,at:.60,end:2.55,fall:8.75,z:1.04,tilt:.63},
 {id:'tablier-2',x:114.37,w:4.20,falls:true,at:1.16,end:3.24,fall:8.05,z:-.84,tilt:-.77},
 {id:'rampe-lointaine',x:123.75,w:14.40,falls:false}
].map(Object.freeze));
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u);};
export function interchangeAt(age,{collapsed=false,reduced=false,characterId='ghju'}={}){
 const elapsed=age==null?null:Math.max(0,age);
 const active=elapsed!=null&&elapsed<8.5;
 const done=collapsed&&(elapsed==null||elapsed>=3.28);
 const contact=active&&elapsed>=2.13&&elapsed<7.15;
 const progress=contact?ease(2.13,5.75,elapsed):0;
 return {
  active,done,contact,
  hero:characterId==='lylu'?'ghju':'lylu',
  heroX:123.20-progress*4.29,
  dust:active?(ease(.70,1.90,elapsed)*(1-ease(4.5,8.5,elapsed)))*(reduced?.54:1):0,
  impact:active&&elapsed>=.71&&elapsed<=3.35,
  segments:INTERCHANGE_SECTIONS.map(s=>{
   const f=s.falls?(done?1:elapsed==null?0:ease(s.at,s.end,elapsed)):0;
   return{id:s.id,drop:s.falls?s.fall*f:0,turn:s.falls?s.tilt*f:0,depth:s.falls?s.z*f:0};
  })
 };
}
