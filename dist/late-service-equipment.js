// Scaled equipment geometry for late campaign chapters. Uses the scene's
// existing PBR materials and sector-instancing functions. No new collisions.
export function dressServiceEquipment(p,{box,cyl,beam,compact=false}){
 const {x,y,z,w,d,h,material:kind}=p;
 if(!['cargo','utility'].includes(kind))return false;
 if(![x,y,z,w,d,h].every(Number.isFinite)||Math.min(w,d,h)<=0)return false;
 const B=(u,v,s,ww,hh,dd,m='steel')=>box(x+u*w,y+v*h,z+s*d,ww*w,hh*h,dd*d,m);
 const C=(u,v,s,r,hh,m='steel')=>cyl(x+u*w,y+v*h,z+s*d,r*Math.min(w,d),hh*h,m);
 const R=(a,b,r,m='steel')=>beam([x+a[0]*w,y+a[1]*h,z+a[2]*d],[x+b[0]*w,y+b[1]*h,z+b[2]*d],r*Math.min(w,d),m,'cyl');
 if(kind==='cargo'){
  // Open cage: pallet runners, load-bearing corners, crossbars, distinct containers.
  for(const q of [-1,0,1])B(q*.31,.045,0,.11,.09,.92,'steel');
  for(const q of [-1,1])for(const s of [-1,1]){
   B(q*.43,.42,s*.42,.075,.77,.075,'steel');
   B(q*.43,.10,s*.42,.12,.10,.12,'dark');
  }
  for(const v of [.12,.76]){
   for(const q of [-1,1]){B(0,v,q*.42,.91,.065,.065,'steel');B(q*.43,v,0,.065,.065,.9,'steel');}
  }
  for(const q of [-1,1]){
   B(q*.22,.34,0,.37,.42,.64,'dark');
   B(q*.22,.565,0,.40,.07,.68,'steel');
   for(const u of [-.14,.14]){B(q*.22+u,.36,.32,.055,.36,.045,'steel');B(q*.22+u,.36,-.32,.055,.36,.045,'steel');}
   for(const s of [-1,1]){B(q*.22,.41,s*.35,.12,.075,.045,'yellowPaint');B(q*.22,.31,s*.345,.13,.045,.045,'rubber');}
  }
  for(const s of [-1,1]){
   for(let i=0;i<4;i++)B(-.31+i*.21,.44,s*.44,.025,.61,.045,'steel');
   B(0,.69,s*.455,.82,.045,.035,'yellowPaint');
  }
  R([-.4,.15,-.46],[.4,.74,-.46],.017);R([.4,.15,.46],[-.4,.74,.46],.017);
 }else{
  // Utility cabinet: separate shells, recessed cooling duct, hinged doors.
  B(0,.07,0,.88,.14,.78,'dark');
  for(const q of [-1,1]){B(q*.425,.48,0,.09,.77,.78,'steel');B(q*.37,.12,0,.16,.08,.84,'dark');}
  B(0,.49,-.36,.78,.76,.075,'dark');
  B(0,.84,0,.92,.10,.87,'steel');
  B(0,.91,0,.80,.045,.72,'dark');
  for(const q of [-1,1]){
   B(q*.20,.50,.34,.37,.65,.065,'steel');
   B(q*.20,.42,.378,.28,.33,.025,'dark');
   for(let i=0;i<(compact?5:9);i++)B(q*.20,.28+i*.032*(compact?1.7:1),.403,.25,.014,.045,'steel');
   for(const v of [.29,.69])B(q*.38,v,.40,.05,.10,.05,'dark');
   B(q*.065,.58,.40,.035,.14,.065,'rubber');
   B(q*.20,.73,.39,.15,.065,.025,'dark');
   C(q*.20,.79,-.10,.04,.07,'ceramic');
   R([q*.20,.85,-.10],[q*.32,.93,-.20],.025,'copper');
   R([q*.32,.93,-.20],[q*.32,.22,-.32],.025,'copper');
   B(q*.34,.19,.32,.045,.04,.06,'yellowPaint');
  }
 }
 return true;
}

// Twin equipment racks: four posts, removable server trays, rear cable loops, ventilation.
// All parts are scaled to the authored collider dimensions.
export function dressServerRack(p,{box,cyl,beam,compact=false}){
 const {x,y,z,w,d,h}=p;if(![x,y,z,w,d,h].every(Number.isFinite)||Math.min(w,d,h)<=0)return;
 const B=(u,v,s,ww,hh,dd,m='steel')=>box(x+u*w,y+v*h,z+s*d,ww*w,hh*h,dd*d,m);
 for(const q of [-1,1]){
  const u=q*.24;
  for(const a of [-1,1])for(const b of [-1,1]){
   B(u+a*.19,.5,b*.42,.035,.94,.045,'steel');
   B(u+a*.19,.035,b*.42,.073,.07,.095,'dark');
  }
  for(const v of [.075,.93])B(u,v,0,.42,.055,.88,'steel');
  B(u,.50,-.39,.36,.81,.055,'dark');
  const trays=compact?6:10;
  for(let i=0;i<trays;i++){
   const yy=.14+i*.72/trays,hh=.51/trays;
   B(u,yy,.06,.35,hh,.66,'dark');
   B(u,yy,.397,.35,hh,.028,'steel');
   B(u-.13,yy,.42,.025,hh*.47,.018,i%3?'blue':'green');
   for(let k=0;k<3;k++)B(u+.045+k*.045,yy,.418,.027,hh*.37,.025,'rubber');
   B(u+.154,yy,.421,.018,hh*.7,.035,'steel');
  }
  for(const a of [-1,1]){
   B(u+a*.185,.52,0,.024,.72,.67,'grate');
   const A=[x+(u+a*.12)*w,y+.12*h,z-.38*d],D=[x+(u+a*.12)*w,y+.83*h,z-.38*d];
   beam(A,D,Math.min(w,d)*.018,'copper','cyl');
  }
  for(const a of [-1,1])B(u+a*.18,.5,.445,.025,.81,.035,'steel');
 }
}
