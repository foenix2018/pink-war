import * as L from './m15-layout.js';
const labels={lab:'B2',archives:'ARCH',pods:'PINK',data:'DATA',destruct:'R-15'};
export function facadePlan(){
 const result=[];
 for(const r of L.ROOMS)for(const w of L.WALLS.filter(w=>w.id.startsWith(r.id+'-'))){
  const along=w.w>w.d,len=Math.max(w.w,w.d),side=Math.sign(along?w.z-r.z:w.x-r.x);
  const count=Math.max(1,Math.floor(len/5.5));
  for(let i=0;i<count;i++)result.push({wall:w.id,room:r.id,label:labels[r.id],along,side,x:w.x,z:w.z,y:w.y,h:w.h,u:-len/2+(i+.5)*len/count,span:Math.min(3.2,len/count-.7),thick:Math.min(w.w,w.d)});
 }
 return result;
}
export function renderFacadeBay(p,{box,beam,compact=false}){
 const {along,side,x,y,z,u,span,h,thick}=p;
 const B=(du,v,depth,w,hh,d,m)=>box(x+(along?u+du:side*depth),y+v,z+(along?side*depth:u+du),along?w:d,hh,along?d:w,m);
 const face=thick/2;
 // Drainage sill and roof-edge flashing: narrow, attached to the existing wall.
 B(0,1.30,face+.075,span,.09,.15,'steel');
 B(0,h-.6,face+.075,span,.14,.15,'dark');
 // Ventilated service cladding, only on the existing solid parapet.
 B(0,.78,face+.055,span,.64,.11,'dark');
 B(0,.78,face+.116,span-.12,.53,.025,'paint');
 const n=compact?4:7;
 for(let j=0;j<n;j++)B(-span*.37+j*span*.74/(n-1),.78,face+.135,.045,.39,.025,'dark');
 for(const q of [-1,1]){
  B(q*(span/2-.09),.78,face+.14,.04,.48,.035,'steel');
  B(q*(span/2-.09),1.30,face+.13,.15,.13,.10,'steel');
 }
 // Upper sunshade blades are above head height, and never cross a doorway.
 for(let j=0;j<(compact?2:4);j++)B(0,h-1.10-j*.19,face+.11,span,.055,.17,'steel');
}
