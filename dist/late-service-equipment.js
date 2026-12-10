// Scaled equipment geometry for late campaign chapters. Uses the scene's
// existing PBR materials and sector-instancing functions. No new collisions.
export function dressServiceEquipment(p,{box,cyl,beam,compact=false}){
 const {x,y,z,w,d,h}=p,kind=({cabinet:'utility',electric:'utility',bench:'workstation',desk:'workstation',console:'workstation',med:'treatment'})[p.material]||p.material;
 if(!['cargo','utility','pump','cart','workstation','treatment'].includes(kind))return false;
 if(![x,y,z,w,d,h].every(Number.isFinite)||Math.min(w,d,h)<=0)return false;
 const B=(u,v,s,ww,hh,dd,m='steel')=>box(x+u*w,y+v*h,z+s*d,ww*w,hh*h,dd*d,m);
 const C=(u,v,s,r,hh,m='steel')=>cyl(x+u*w,y+v*h,z+s*d,r*Math.min(w,d),hh*h,m);
 const R=(a,b,r,m='steel')=>beam([x+a[0]*w,y+a[1]*h,z+a[2]*d],[x+b[0]*w,y+b[1]*h,z+b[2]*d],r*Math.min(w,d),m,'cyl');
 if(kind==='pump'){
  // Vertical process pump with a real drive, volute, flanges and return line.
  for(const q of [-1,1])B(q*.32,.045,0,.15,.09,.91,'steel');
  C(-.08,.24,0,.30,.27,'dark');C(-.08,.38,0,.33,.06,'steel');
  C(-.08,.62,0,.23,.39,'steel');
  for(let i=0;i<(compact?5:9);i++){
   const a=i*Math.PI*2/(compact?5:9);
   B(-.08+Math.cos(a)*.24,.62,Math.sin(a)*.24,.042,.32,.045,'dark');
  }
  C(-.08,.83,0,.24,.055,'steel');C(-.08,.89,0,.15,.075,'dark');
  R([.15,.22,0],[.37,.22,0],.115,'steel');R([.37,.22,0],[.37,.72,0],.075,'copper');
  R([.37,.72,0],[.13,.72,0],.075,'copper');
  for(const v of [.25,.68])C(.37,v,0,.105,.045,'steel');
  B(0,.52,.33,.38,.20,.095,'dark');B(0,.54,.39,.27,.12,.02,'blue');
  for(const q of [-1,1])B(q*.11,.45,.39,.06,.035,.02,q===1?'green':'warm');
  for(const q of [-1,1])for(const a of [-1,1])C(q*.32,.11,a*.33,.035,.035,'steel');
 }else if(kind==='cart'){
  // Mobile instrument cart: three open trays, raised edges, casters and push handle.
  for(const q of [-1,1])for(const a of [-1,1]){
   const u=q*.38,v=a*.36;
   R([u,.12,v],[u,.84,v],.031,'steel');
   R([u-.045,.06,v],[u+.045,.06,v],.045,'rubber');
   C(u,.115,v,.033,.055,'steel');
  }
  for(const y0 of [.23,.49,.77]){
   B(0,y0,0,.88,.045,.85,'steel');
   for(const q of [-1,1]){B(0,y0+.035,q*.40,.88,.07,.045,'steel');B(q*.42,y0+.035,0,.045,.07,.78,'steel');}
  }
  for(const q of [-1,1])R([-.40,.82,q*.34],[-.40,.93,q*.34],.025);
  R([-.40,.93,-.34],[-.40,.93,.34],.035,'rubber');
  B(.13,.825,-.10,.32,.065,.30,'polymer');
  for(const q of [-1,1])B(.13+q*.10,.865,-.10,.045,.025,.27,'steel');
  for(let i=0;i<3;i++)C(-.12+i*.10,.84,.18,.035,.085,'ceramic');
 }else if(kind==='workstation'){
  // Work surface at usable height, exposed underframe, monitor, keyboard and drawers.
  for(const q of [-1,1])for(const a of [-1,1]){
   R([q*.39,.04,a*.34],[q*.39,.70,a*.34],.030,'steel');
   B(q*.39,.035,a*.34,.11,.07,.10,'rubber');
  }
  for(const q of [-1,1])R([q*.39,.18,-.34],[q*.39,.65,.34],.018,'steel');
  R([-.39,.22,-.34],[.39,.22,-.34],.025,'steel');
  B(0,.71,0,.96,.08,.91,'steel');B(0,.759,0,.91,.018,.85,'polymer');
  B(-.31,.51,-.08,.25,.32,.58,'dark');
  for(let i=0;i<3;i++){B(-.31,.40+i*.10,.23,.22,.077,.025,'steel');B(-.31,.41+i*.10,.25,.10,.018,.025,'rubber');}
  if(p.material!=='bench'){
   R([.12,.76,-.22],[.12,.91,-.22],.027,'steel');
   B(.12,.89,-.27,.53,.20,.08,'dark');B(.12,.89,-.222,.47,.16,.012,'polymer');
   B(.12,.942,-.211,.44,.017,.007,'blue');
   for(let j=0;j<3;j++)B(.105-j*.024,.908-j*.031,-.211,.34-j*.048,.013,.008,'paint');
   for(const a of [-1,1]){
    const z0=-.32+a*.037,x0=.29+a*.049;
    B(x0,.85,z0,.063,.050,.056,'steel');
    R([x0,.85,z0],[x0,.77,z0],.014,'rubber');R([x0,.77,z0],[.38,.73,z0],.014,'rubber');
    R([.38,.73,z0],[.39,.23,z0],.012,'rubber');
    B(.39,.24,z0,.066,.059,.089,'steel');
   }
   for(let i=0;i<(compact?5:8);i++)for(let j=0;j<3;j++)B(-.16+i*.08,.78,.02+j*.065,.052,.025,.04,'rubber');
  }else{
   B(-.09,.79,-.19,.44,.035,.25,'dark');for(let i=0;i<5;i++)C(-.27+i*.09,.84,-.19,.025,.12,'ceramic');
   B(.30,.81,.07,.23,.08,.28,'polymer');
  }
 }else if(kind==='treatment'){
  // Segmented medical couch, open lifting linkage, mattress, protective side rails.
  for(const q of [-1,1])for(const a of [-1,1]){
   R([q*.34-.04,.075,a*.33],[q*.34+.04,.075,a*.33],.055,'rubber');
   B(q*.34,.13,a*.33,.11,.09,.11,'steel');
  }
  for(const q of [-1,1]){
   B(0,.18,q*.30,.80,.08,.09,'steel');
   R([-.31,.22,q*.27],[.23,.64,q*.27],.034,'steel');
   R([.31,.22,q*.27],[-.23,.64,q*.27],.034,'steel');
   R([-.30,.80,q*.41],[.30,.80,q*.41],.027,'steel');
   for(const a of [-1,1])R([a*.30,.68,q*.41],[a*.30,.80,q*.41],.022,'steel');
  }
  B(0,.66,0,.94,.085,.82,'steel');B(.14,.735,0,.61,.08,.75,'ceramic');B(-.31,.765,0,.25,.12,.75,'ceramic');
  B(-.35,.845,0,.14,.045,.53,'polymer');
  R([.36,.63,-.31],[.36,.90,-.31],.026,'steel');B(.36,.90,-.31,.18,.18,.12,'dark');B(.36,.91,-.235,.14,.12,.02,'blue');
 }else if(kind==='cargo'){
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
   for(const a of [-1,1])B(q*.20+a*.037,.73,.408,.029,.026,.012,a<0?'green':'warm');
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
 const narrow=w<1.6,modules=narrow?[0]:[-1,1],factor=narrow?1.95:1;
 const B=(u,v,s,ww,hh,dd,m='steel')=>box(x+u*w*factor,y+v*h,z+s*d,ww*w*factor,hh*h,dd*d,m);
 for(const q of modules){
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
   // Recessed pull handles and individually terminated network ports.
   B(u-.16,yy,.442,.018,hh*.55,.034,'steel');
   if(!compact)for(let k=0;k<4;k++)B(u-.085+k*.045,yy-hh*.23,.438,.026,hh*.21,.014,'dark');
  }
  for(const a of [-1,1]){
   B(u+a*.185,.52,0,.024,.72,.67,'grate');
   const A=[x+(u+a*.12)*w*factor,y+.12*h,z-.38*d],D=[x+(u+a*.12)*w*factor,y+.83*h,z-.38*d];
   beam(A,D,Math.min(w,d)*.018,a<0?'copper':'rubber','cyl');
   for(const v of [.12,.83]){
    B(u+a*.12,v,-.393,.063,.050,.120,'steel');
    B(u+a*.12,v+(v<.5?.036:-.036),-.38,.044,.035,.068,a<0?'yellowPaint':'dark');
   }
   for(const v of [.32,.58])B(u+a*.12,v,-.38,.053,.021,.065,'dark');
  }
  for(const a of [-1,1])B(u+a*.18,.5,.445,.025,.81,.035,'steel');
 }
}
