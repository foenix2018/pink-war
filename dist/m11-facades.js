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
 const revealed=variant==='civic'||variant==='helix';
 if(!revealed)box([x,y+h/2,z],[w-coreDepth*2,h,d-coreDepth*2],surface);
 else for(let row=0;row<facadeRows(h);row++){
  const floor=.30+row*3.12,ceil=row===facadeRows(h)-1?h:floor+3.12;
  box([x,y+floor-.091,z],[w-.27,.18,d-.27],'yardConcrete');
  if(row===facadeRows(h)-1)box([x,y+ceil-.20,z],[w-.27,.14,d-.27],'civicPlaster');
  box([x,y+(floor+ceil)/2,z],[.16,ceil-floor-.13,d-.40],'civicPlaster');
  box([x,y+(floor+ceil)/2,z],[w-.40,ceil-floor-.13,.16],'civicPlaster');
 }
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
    const col=revealed?'civicglass':active?'warmglass':'coldglass';
    const m=cave?'concrete':'edge';
    for(let j=1;j<pts.length;j++){
     const [a,ha]=pts[j-1],[b,hb]=pts[j];
     quad(at(a,ha),at(b,hb),at(b,hi),at(a,hi),surface);                         // wall above the opening
     quad(at(a,sill,inset),at(b,sill,inset),at(b,hb,inset),at(a,ha,inset),col);
     quad(at(a,ha,inset),at(b,hb,inset),at(b,hb),at(a,ha),m);
     if(revealed){
      const f=cave?.047:.033;
      quad(at(a,ha-f,-.046),at(b,hb-f,-.046),at(b,hb+f,-.046),at(a,ha+f,-.046),m);
      quad(at(a,ha-f,-.095),at(b,hb-f,-.095),at(b,hb-f,-.046),at(a,ha-f,-.046),'edge');
     }else rod(at(a,ha,-.03),at(b,hb,-.03),.041,m);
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
     if(i%3===0||active){
      rod(at(L+.065,sill+.41,-.282),at(R-.065,sill+.41,-.282),.026,'edge');
      if(!low)for(const u of [L+.097,R-.097]){
       rod(at(u,sill+.41,-.296),at(u,sill+.41,-.247),.021,'dark');
      }
     }
    }
    if(revealed){
     // Furnish the space, not the plane of the window. No emissive backing plate.
     const along=axis==='x';
     const item=(du,yy,depth,ww,hh,dd,mat)=>box(at(mid+du,lo+yy,-depth),along?[dd,hh,ww]:[ww,hh,dd],mat);
     const cell=(i+row*2+(axis==='z'?1:0)+(n>0?1:0)+Math.abs(Math.round(z)))%4;
     if(cell===0||cell===2){
      item(0,.78,1.30,aperture*.75,.083,.50,cave?'woodShutter':'steel');
      for(const side of [-1,1])item(side*aperture*.30,.37,1.30,.060,.73,.43,'edge');
      item(-.21,.854,1.42,.24,.055,.17,'steel');
      item(-.21,.96,1.435,.053,.17,.045,'edge');
      item(-.21,1.104,1.42,.41,.275,.065,'dark');
      if(!low||active)item(-.21,1.104,1.381,.364,.229,.012,active?'civicMonitor':'coldglass');
      item(.35,.91,1.42,.21,.17,.22,'woodShutter');
      item(.27,.46,1.95,.40,.077,.39,'paint');
      item(.27,.708,2.117,.385,.43,.075,'paint');
      for(const side of [-1,1])item(.27+side*.147,.226,1.95,.041,.43,.33,'edge');
     }else if(cell===1){
      item(.28,.92,1.67,.66,1.84,.37,cave?'woodShutter':'paint');
      item(.28,1.05,1.471,.012,1.54,.013,'edge');
      item(.08,1.11,1.459,.034,.15,.035,'steel');
      item(-.39,.38,1.24,.41,.76,.35,'civicPlaster');
     }else{
      item(0,1.03,1.38,aperture*.76,.072,.36,'steel');
      item(0,1.46,1.38,aperture*.76,.072,.36,'steel');
      for(const side of [-1,1]){
       item(side*aperture*.35,.87,1.37,.047,1.73,.32,'edge');
       item(side*aperture*.20,1.21,1.35,.27,.25,.23,side>0?'woodShutter':'paint');
      }
     }
     if(active||cell===0){
      const yy=Math.min(2.63,hi-lo-.22);
      item(0,yy,1.32,Math.min(aperture*.85,1.45),.09,.24,'dark');
      item(0,yy-.053,1.32,Math.min(aperture*.79,1.25),.018,.16,'civicLamp');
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
