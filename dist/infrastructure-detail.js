// Shared mechanical detail. The authored rail/pipe centerlines and collision maps stay unchanged.
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const up=(a,h)=>[a[0],a[1]+h,a[2]];
const shift=(a,v,s)=>a.map((x,i)=>x+v[i]*s);
export function railDetail(a,b,{compact=false}={}){
 const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),parts=[];
 if(len<.01)return parts;
 const n=Math.max(1,Math.ceil(len/2.6)),side=[-dz/len,0,dx/len];
 const box=(p,w,h,d,m)=>parts.push({kind:'box',p,w,h,d,m});
 const beam=(a,b,w,m,g='box')=>parts.push({kind:'beam',a,b,w,m,g});
 for(let i=0;i<=n;i++){
  const p=mix(a,b,i/n);
  box(up(p,.035),.23,.07,.23,'steel');
  beam(p,up(p,1.13),.048,'steel','cyl');
  box(up(p,1.15),.13,.07,.13,'gold');
  // Collar and small diagonal post stiffeners.
  beam(up(p,.05),up(p,.16),.064,'dark','cyl');
  if(!compact){
   for(const q of [-1,1])box(up(shift(p,side,q*.078),.08),.035,.035,.035,'dark');
  }
 }
 for(const h of [.14,.58,1.11])beam(up(a,h),up(b,h),h===.14?.10:.040,h===1.11?'gold':'steel',h===.14?'box':'cyl');
 return parts;
}
export function pipeDetail(a,b,r=.3,{compact=false}={}){
 const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d),parts=[];
 if(!Number.isFinite(r)||r<=0||len<.01)return parts;
 const v=d.map(x=>x/len);
 const beam=(a,b,w,m)=>parts.push({kind:'beam',a,b,w,m,g:'cyl'});
 beam(a,b,r,'steel');
 // A pair of flange discs with a dark gasket in between.
 const count=Math.max(1,Math.ceil(len/(compact?5:3)));
 for(let i=0;i<count;i++){
  const t=(i+.5)/count,p=mix(a,b,t),h=Math.min(.09,len/(count*8));
  beam(shift(p,v,-h),shift(p,v,-h*.20),r*1.30,'steel');
  beam(shift(p,v,-h*.20),shift(p,v,h*.20),r*1.22,'dark');
  beam(shift(p,v,h*.20),shift(p,v,h),r*1.30,'steel');
 }
 // Endpoint ferrules stay inside original axial extent; they never bridge an opening.
 if(len>.18){for(const [p,q] of [[a,1],[b,-1]])beam(p,shift(p,v,q*Math.min(.10,len*.15)),r*1.17,'dark');}
 return parts;
}
export function renderInfrastructure(parts,{box,beam}){
 for(const p of parts){if(p.kind==='box')box(...p.p,p.w,p.h,p.d,p.m);else beam(p.a,p.b,p.w,p.m,p.g);}
}
