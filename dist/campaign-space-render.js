export function renderCampaignSpaces(plan,{box,beam,sign,light,compact=false,floors=[]}){
 for(const p of plan.walls){
  box(p.x,p.y+p.h/2,p.z,p.w,p.h,p.d,p.kind==='ceiling'?'steel':'concrete');
  if(p.kind==='partition'&&p.y===floors.find(f=>f.id===p.room)?.height){
   const along=p.w>p.d;
   for(const q of [-1,1]){box(p.x+(along?0:q*(p.w/2+.025)),p.y+.16,p.z+(along?q*(p.d/2+.025):0),along?p.w:.05,.26,along?.05:p.d,'dark');
    box(p.x+(along?0:q*(p.w/2+.026)),p.y+p.h-.24,p.z+(along?q*(p.d/2+.026):0),along?p.w:.055,.12,along?.055:p.d,'steel');}
  }
 }
 for(const p of plan.doors){
  const {x,z,y,axis,gap,h}=p,along=axis==='x',B=(u,v,n,w,hh,d,m)=>box(x+(along?u:n),y+v,z+(along?n:u),along?w:d,hh,along?d:w,m);
  const w=p.style==='shelter'?Math.min(1.10,gap*.40):gap/2,doorH=h-.16;
  // Visible open sliding leaves recessed beside the clear aperture, rails, handles and access reader.
  for(const q of [-1,1]){
   B(q*(gap/2+.08),h/2,0,.16,h,.30,'steel');
   if(!p.movingLeaves)B(q*(gap/2+w/2+.16),doorH/2,.20,w,doorH,.12,'paint');
   B(q*(gap/2+.26),1.22,.28,.10,.26,.055,'dark');
   B(q*(gap/2+.28),1.46,.29,.10,.12,.04,'green');
   if(!p.movingLeaves)B(q*(gap/2+w/2+.16),.58,.27,w*.8,.11,.025,'yellowPaint');
  }
  B(0,h+.075,0,gap+.35,.15,.38,'dark');
  B(0,h-.065,0,gap,.045,.12,'warm');
  const yaw=along?(p.side>0?0:Math.PI):(p.side>0?Math.PI/2:-Math.PI/2);
  sign?.(p.title,x+(along?0:p.side*.24),y+h+.34,z+(along?p.side*.24:0),Math.min(3.4,gap-.25),.38,'#fff',{yaw,faction:p.room==='evac'?'aegis':'ordre',sub:'ACCÈS / '+(p.style==='main'?'SECTEUR':'SERVICE')});
  if(p.style!=='main')light(x,y+h-.2,z,0xb5dfff,5.5,6);
 }
 for(const p of plan.furniture){
  const {x,y,z,w,d,h,kind}=p,B=(a,b,c,ww,hh,dd,m)=>box(x+a,y+b,z+c,ww,hh,dd,m);
  if(kind==='cover'){
   // Recognizable reinforced firing barrier, concrete core with steel edge guards and anchor feet.
   B(0,.14,0,w,.28,d,'concrete');B(0,.79,0,w-.12,1.02,d-.12,'concrete');
   B(0,1.31,0,w,.08,d,'steel');
   for(const q of [-1,1]){B(q*(w/2-.08),.78,0,.16,1.02,d,'dark');B(q*(w/2-.30),.22,0,.38,.16,d,'steel');}
   B(0,1.14,d*.47,w*.68,.09,.04,'yellowPaint');
  }else if(kind==='server'||kind==='archive'){
   for(const q of [-1,1])B(q*(w/2-.06),h/2,0,.12,h,d,'steel');
   B(0,.1,0,w,.2,d,'dark');B(0,h-.08,0,w,.16,d,'steel');B(0,h/2,-d/2+.05,w-.22,h-.3,.10,'dark');
   for(let j=0;j<(compact?5:8);j++){const v=.33+j*(h-.55)/(compact?5:8);B(0,v,d*.35,w-.25,.17,.14,kind==='server'?'dark':'paint');B(w*.28,v,d*.43,.08,.07,.045,kind==='server'?'blue':'white');B(-w*.1,v,d*.43,.22,.035,.035,'steel');}
  }else if(kind==='medical'){
   for(const q of [-1,1])for(const k of [-1,1])B(q*w*.36,.38,k*d*.36,.14,.76,.14,'steel');
   B(0,.75,0,w,.15,d,'steel');B(0,.88,0,w*.91,.15,d*.92,'fabric');B(0,1.01,-d*.32,w*.7,.12,d*.22,'white');
   for(const q of [-1,1])beam([x+q*w*.49,y+.88,z-d*.38],[x+q*w*.49,y+.88,z+d*.38],.045,'steel','cyl');
  }else{
   for(const q of [-1,1])for(const k of [-1,1])B(q*w*.42,.47,k*d*.39,.10,.94,.10,'steel');
   B(0,.94,0,w,.10,d,'steel');B(-w*.28,.50,0,w*.35,.70,d*.76,'paint');
   for(let j=0;j<3;j++){B(-w*.28,.30+j*.20,d*.40,w*.30,.15,.05,'dark');B(-w*.28,.30+j*.20,d*.44,.19,.035,.035,'steel');}
   B(w*.20,1.14,-d*.27,w*.43,.29,.10,'dark');B(w*.20,1.15,-d*.20,w*.38,.23,.035,kind==='control'?'warm':'blue');
   for(let j=0;j<4;j++)B(w*.08+j*.10,1.005,d*.18,.06,.025,.10,'rubber');
   if(kind==='bench'){
    // Compact optical microscope, specimen rack, instrument stand; assembled from individual functional components.
    B(-w*.1,1.025,-d*.20,.28,.07,.29,'steel');B(-w*.1,1.10,-d*.20,.17,.08,.19,'dark');
    beam([x-w*.1,y+1.08,z-d*.31],[x-w*.1,y+1.23,z-d*.31],.035,'steel','cyl');
    beam([x-w*.1,y+1.23,z-d*.31],[x-w*.1,y+1.18,z-d*.16],.042,'dark','cyl');
    for(let i=0;i<3;i++){const u=-w*.30+i*.11;beam([x+u,y+1.01,z+d*.19],[x+u,y+1.19,z+d*.19],.027,'glass','cyl');}
   }
  }
 }
 for(const p of plan.rooms||[]){
  if(!p.w||!p.d)continue;
  box(p.x,p.y+4.18,p.z,1.05,.14,.30,'dark');box(p.x,p.y+4.08,p.z,.86,.06,.24,'warm');light(p.x,p.y+3.95,p.z,p.kind==='medical'?0xb3deff:0xffe2bf,8,7);
 }
 for(const p of plan.shelters){
  box(p.x,p.y+3.28,p.z,.8,.14,.34,'dark');box(p.x,p.y+3.18,p.z,.67,.06,.25,'warm');
  light(p.x,p.y+3.0,p.z,0xffd5aa,8,7);
 }
}
