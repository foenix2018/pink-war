// Exterior shells for the Vesper district. An aperture is a break in the
// front wall, with separate jambs, internal gasket and glass behind the wall.
export function vesperWindowProfile(variant,width){
 const a=width/2;
 if(variant==='civic')return [-1,-.9239,-.7071,-.3827,0,.3827,.7071,.9239,1]
  .map(t=>[t*a,.78+.40*Math.sqrt(1-t*t)]);
 if(variant==='helix')return [[-a,.86],[-a+.13,1.00],[a-.13,1.00],[a,.86]];
 return [[-a,.80],[-a+.20,1.03],[a-.29,1.03],[a,.70]];
}
export function districtFacadeShell(k,[x,z,y,w,d,h],variant,low){
 const {box,rod,quad}=k;
 const surface=variant==='helix'?'concrete':variant==='civic'?'brick':'paint';
 const coreDepth=.72;
 box([x,y+h/2,z],[w-coreDepth*2,h,d-coreDepth*2],surface);
 box([x,y+.16,z],[w,.32,d],'wetRock');
 box([x,y+h+.09,z],[w+.20,.23,d+.20],'concrete');
 let windows=0;
 for(const axis of ['z','x'])for(const n of [-1,1]){
  const span=axis==='x'?d:w;
  const at=(u,yy,dep=0)=>axis==='z'?[x+n*u,y+yy,z+n*(d/2+dep)]:[x+n*(w/2+dep),y+yy,z-n*u];
  const face=(u0,u1,b,t,dep=0,mat=surface)=>quad(at(u0,b,dep),at(u1,b,dep),at(u1,t,dep),at(u0,t,dep),mat);
  const bayCount=Math.max(1,Math.floor(span/(variant==='helix'?4.15:3.18))),bay=span/bayCount;
  const rowCount=Math.floor((h-.7)/3.12)||1;
  for(let row=0;row<rowCount;row++){
   const lo=.30+row*3.12,hi=row===rowCount-1?h:lo+3.12, sill=lo+.65;
   for(let i=0;i<bayCount;i++){
    const u0=-span/2+bay*i,u1=u0+bay,mid=(u0+u1)/2;
    const reserveDoor=axis==='z'&&n===1&&row===0&&Math.abs(mid)<1.9;
    if(reserveDoor||hi-sill<1.38){face(u0,u1,lo,hi);continue;}
    const aperture=Math.min(bay*.72,variant==='helix'?3.26:2.33);
    const pts=vesperWindowProfile(variant,aperture).map(([v,dy])=>[v+mid,sill+dy]);
    const L=pts[0][0],R=pts.at(-1)[0],inset=-.34;
    face(u0,L,lo,hi);face(R,u1,lo,hi);face(L,R,lo,sill);
    const col=(i+row*5+Math.round(x))%6===0?'warmglass':variant==='ordre'?'coldglass':'glass';
    const m=variant==='civic'?'concrete':'edge';
    for(let j=1;j<pts.length;j++){
     const [a,ha]=pts[j-1],[b,hb]=pts[j];
     quad(at(a,ha),at(b,hb),at(b,hi),at(a,hi),surface);                         // wall above the opening
     quad(at(a,sill,inset),at(b,sill,inset),at(b,hb,inset),at(a,ha,inset),col);   // recessed glass
     quad(at(a,ha,inset),at(b,hb,inset),at(b,hb),at(a,ha),m);                   // soffit
     const f=variant==='civic'?.059:.041;
     rod(at(a,ha,-.03),at(b,hb,-.03),f,m);
    }
    const l=pts[0],r=pts.at(-1);
    quad(at(L,sill),at(L,sill,inset),at(L,l[1],inset),at(L,l[1]),m);
    quad(at(R,sill,inset),at(R,sill),at(R,r[1]),at(R,r[1],inset),m);
    quad(at(L,sill,inset),at(L,sill,.09),at(R,sill,.09),at(R,sill,inset),m);
    for(const [u,top] of [l,r])rod(at(u,sill,-.10),at(u,top,-.10),.047,m);
    rod(at(L,sill,-.10),at(R,sill,-.10),.05,m);
    const split=variant==='helix'?[-aperture*.21,aperture*.21]:[0];
    for(const v of split)rod(at(mid+v,sill,-.318),at(mid+v,sill+.855,-.318),.024,'dark');
    if(!low&&variant==='civic'&&i%3===0)rod(at(L+.10,sill+.27,.14),at(R-.10,sill+.27,.14),.034,'edge');
    windows++;
   }
  }
  for(const s of [-1,1]){
   const u=s*(span*.5-.19);
   rod(at(u,.34,.029),at(u,h-.05,.029),variant==='helix'?.095:.057,'edge');
  }
  // Old city arcology bands run between actual rows.
  for(let row=1;row<rowCount;row++)rod(at(-span/2,.32+row*3.12,.06),at(span/2,.32+row*3.12,.06),.068,surface);
 }
 return windows;
}
