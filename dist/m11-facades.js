// Exterior shells for the Vesper district. An aperture is a break in the
// front wall, with separate jambs, internal gasket and glass behind the wall.
export const FACADE_BAND_RADIUS=.068;
const facadeRows=h=>Math.floor((h-.7)/3.12)||1;
export const facadeBandHeights=h=>Array.from({length:facadeRows(h)-1},(_,i)=>.32+(i+1)*3.12);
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
  const rowCount=facadeRows(h);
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
    const cave=variant==='civic';
    const active=cave?(i+row*3+Math.abs(Math.round(x))+(axis==='x'?3:1)+(n<0?2:0))%5===0
     :(i+row*5+Math.round(x))%6===0;
    const col=cave?'civicglass':active?'warmglass':variant==='ordre'?'coldglass':'glass';
    const m=cave?'concrete':'edge';
    for(let j=1;j<pts.length;j++){
     const [a,ha]=pts[j-1],[b,hb]=pts[j];
     quad(at(a,ha),at(b,hb),at(b,hi),at(a,hi),surface);                         // wall above the opening
     quad(at(a,sill,inset),at(b,sill,inset),at(b,hb,inset),at(a,ha,inset),col);
     if(cave){
      const lining=-.615;
      quad(at(a,sill,lining),at(b,sill,lining),at(b,hb,lining),at(a,ha,lining),active?'civicWarm':'civicReveal');
      quad(at(a,ha,lining),at(b,hb,lining),at(b,hb,inset),at(a,ha,inset),'civicReveal');
      rod(at(a,ha-.023,inset+.018),at(b,hb-.023,inset+.018),.027,'edge');
     }
     quad(at(a,ha,inset),at(b,hb,inset),at(b,hb),at(a,ha),m);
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
    if(variant==='civic'){
     // Tapered stone sill with a drip lip, and a removable metal frame
     // attached inside the recess rather than painted on the front plane.
     quad(at(L-.055,sill-.105,.126),at(R+.055,sill-.105,.126),
          at(R+.055,sill+.003,.063),at(L-.055,sill+.003,.063),'concrete');
     rod(at(L-.05,sill-.103,.128),at(R+.05,sill-.103,.128),.022,'wetRock');
     rod(at(L+.055,sill+.053,-.307),at(R-.055,sill+.053,-.307),.025,'dark');
     for(const u of [L+.065,R-.065]){
      rod(at(u,sill+.05,-.288),at(u,sill+.70,-.288),.026,'edge');
     }
     // The glazing sits in front of partially recessed blinds. The jamb
     // extension covers the narrow return all the way to the back of the bay.
     for(const u of [L+.005,R-.005]){
      quad(at(u,sill,-.615),at(u,sill,inset),at(u,sill+.76,inset),at(u,sill+.76,-.615),'civicReveal');
     }
     const fraction=((i+row+axis.length)%3===0)?.70:.48;
     const P=L+.084,Q=L+aperture*fraction;
     if(!active||i%2===0)for(let ribbon=0;ribbon<(low?3:5);ribbon++){
      const lo=sill+.075+ribbon*.126,up=lo+.092;
      quad(at(P,lo,-.459),at(Q,lo,-.459),at(Q,up,-.487),at(P,up,-.487),active?'woodShutter':'paint');
     }
     if(i%3===0||active){
      rod(at(L+.065,sill+.41,-.282),at(R-.065,sill+.41,-.282),.026,'edge');
      if(!low)for(const u of [L+.097,R-.097]){
       rod(at(u,sill+.41,-.296),at(u,sill+.41,-.247),.021,'dark');
      }
     }
    }
    windows++;
   }
  }
  for(const s of [-1,1]){
   const u=s*(span*.5-.19);
   rod(at(u,.34,.029),at(u,h-.05,.029),variant==='helix'?.095:.057,'edge');
  }
  // Old city arcology bands run between actual rows.
  for(const band of facadeBandHeights(h))rod(at(-span/2,band,.06),at(span/2,band,.06),FACADE_BAND_RADIUS,surface);
 }
 return windows;
}
