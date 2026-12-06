/**
 * CONVERGENCE: dressing for the separation gallery and emergency relay.
 * Neither objective stations nor collision records are authored here.
 * Each floor-standing asset uses only its existing collision envelope.
 */
const WEATHERED_FACE='paint';
const STORY=new Set(['spool','pump','breaker','turbine','battery','archive']);
const SERVICE=new Set(['generator','coolant','utility','transformer','cargo']);
export const isM20PowerProp=p=>(p.sector===1||p.sector===2)&&STORY.has(p.kind)
 || /^detail-[12]-[0-5]$/.test(p.id??'')&&SERVICE.has(p.material);

export function dressM20PowerProp(p,draw){
 if(!isM20PowerProp(p))return false;
 const {x,y,z,w,d,h}=p,k=p.kind??p.material;
 const {box,beam,light,compact=false}=draw;
 const abs=(i,j,l)=>[x+i,y+j,z+l];
 const b=(i,j,l,a,c,e,m)=>box(x+i,y+j,z+l,a,c,e,m);
 const L=(a,b,r,m='steel')=>beam(abs(...a),abs(...b),r,m,'cyl');
 const slab=(ww=w*.94,dd=d*.91)=>b(0,.14,0,ww,.28,dd,'concrete');
 const strut=(a,b,r=.062,m='steel')=>L(a,b,r,m);
 const screws=(i,j,l,face='z',r=.038)=> {
  const offset=face==='x'?[.025,0,0]:[0,0,.025];
  L([i-offset[0],j,l-offset[2]],[i+offset[0],j,l+offset[2]],r,'dark');
 };
 const xdisk=(i,j,l,len,r,m)=>L([i-len/2,j,l],[i+len/2,j,l],r,m);
 const gasket=(i,j,l)=>xdisk(i,j,l,.045,.58,'rubber');
 const led=(i,j,l,m='warm')=>b(i,j,l,.10,.045,.033,m);
 const taskLamp=(i,j,l,color=0xe6f1ff,power=38)=>{
  // Down-facing lens under a steel hood, with the pooled light outside the hood.
  b(i,j,l,.44,.121,.254,'dark');
  b(i,j-.068,l+.015,.358,.038,.181,'white');
  light?.(x+i,y+j-.117,z+l+.073,color,power,9);
 };
 const bent=(points,r,m='steel')=> {
  for(let i=1;i<points.length;i++){
   L(points[i-1],points[i],r,m);
   if(i<points.length-1){
    const [u,v,s]=points[i],next=points[i+1],dir=next.map((q,j)=>q-points[i][j]),len=Math.hypot(...dir);
    L(points[i],points[i].map((q,j)=>q+dir[j]/len*.085),r+.028,'dark');
   }
  }
 };
 function panel(i,j,l,ww,hh,{color=WEATHERED_FACE,vent=false,selector=false}={}){
  b(i,j,l,ww,hh,.070,'dark');b(i,j,l+.043,ww-.045,hh-.040,.041,color);
  for(const s of [-1,1])for(const q of [-1,1])screws(i+s*(ww/2-.078),j+q*(hh/2-.068),l+.068);
  if(vent)for(let k=0;k<(compact?4:7);k++)b(i,j-hh*.35+k*.074,l+.071,ww*.64,.034,.027,'rubber');
  if(selector){
   b(i-ww*.23,j+hh*.24,l+.070,ww*.33,.135,.037,'rubber');
   for(let f=0;f<3;f++)led(i-ww*.33+f*.102,j+hh*.24,l+.098,f===1?'warm':'blue');
   b(i+ww*.22,j-hh*.04,l+.079,.094,.36,.055,'dark');
   bent([[i+ww*.18,j+.10,l+.085],[i+ww*.18,j+.10,l+.15],
        [i+ww*.18,j-.11,l+.15],[i+ww*.18,j-.11,l+.085]],.024);
  }
 }
 function spool(){
  slab(w*.88,d*.90);
  const c=1.28,r=Math.min(d*.402,h*.406);
  for(const q of [-1,1]){
   const a=q*w*.365;
   b(a,.43,0,.16,.29,d*.79,'steel');
   strut([a,.40,-d*.31],[a,c,.0],.066);
   strut([a,.40,d*.31],[a,c,.0],.066);
   xdisk(a,c,0,.12,r,'rust');xdisk(a+q*.079,c,0,.091,r*.91,'dark');
   xdisk(a+q*.146,c,0,.10,r*.29,'steel');
   for(let f=0;f<(compact?6:10);f++){
    const angle=f*Math.PI*2/(compact?6:10),v=c+Math.cos(angle)*r*.60,s=Math.sin(angle)*r*.60;
    xdisk(a+q*.138,v,s,.026,.067,'steel');
   }
  }
  xdisk(0,c,0,w*.71,r*.806,'cable');
  for(let f=0;f<(compact?7:12);f++){
   const n=compact?7:12;xdisk((f-(n-1)/2)*w*.669/n,c,0,.049,r*.823,'rubber');
  }
  bent([[w*.23,c+r*.80,0],[w*.20,c+.50,d*.32],
        [w*.10,.43,d*.38],[w*.35,.27,d*.39]],.045,'cable');
 }
 function rotary(turbine){
  slab();const c=turbine?1.54:1.04,R=Math.min(turbine?1.095:.72,d*.38);
  for(const s of [-1,1]){
   const i=s*w*.247;
   b(i,.363,0,.47,.18,d*.73,'steel');
   const a=(c-(turbine?.32:.21)+.36)/2;
   b(i,a,0,.36,c-(turbine?.32:.21)-.36,d*.49,'dark');
   for(const q of [-1,1])strut([i,.44,q*d*.31],[i,c-R*.47,q*d*.13],.081);
  }
  xdisk(-w*.372,c,0,w*.16,R*.47,'dark');
  xdisk(-w*.297,c,0,w*.18,R*.73,'steel');
  xdisk(-w*.236,c,0,.18,R*.89,'dark');
  xdisk(-w*.126,c,0,w*.24,R,'steel');
  xdisk(-w*.235,c,0,.104,R*1.04,'rust');
  xdisk(w*.043,c,0,.122,R*1.05,'dark');
  xdisk(w*.229,c,0,w*.32,R*.83,'dark');
  xdisk(w*.322,c,0,.18,R*.96,'steel');
  xdisk(w*.440,c,0,.17,R*.58,'steel');
  for(const s of [-1,1]){
   const i=s*w*.225+(s>0?w*.07:0),rr=s<0?R*.99:R*.83;
   for(let n=0;n<(compact?8:12);n++){
    const a=n*Math.PI*2/(compact?8:12);
    screws(i,c+Math.cos(a)*rr,Math.sin(a)*rr,'x',.044);
   }
  }
  for(let j=0;j<(compact?7:12);j++){
   const n=compact?7:12,a=j*Math.PI*2/n,v=c+Math.cos(a)*R*.86,s=Math.sin(a)*R*.86;
   L([w*.076,v,s],[w*.280,v,s],.075,'steel');
   if(turbine&&j%2===1)L([w*.131,v,s],[w*.217,v,s],.038,'bluePanel');
  }
  const inlet=[[-w*.23,c,d*.38],[-w*.23,c+.70,d*.38],[-w*.23,c+(.65*h-c),d*.30],[-w*.42,h*.79,d*.30]];
  bent(inlet,.171);
  for(const a of inlet.slice(1,3))L([a[0],a[1]-.065,a[2]],[a[0],a[1]+.065,a[2]],.217,'rust');
  b(-w*.35,h*.82,d*.30,.22,.11,.37,'dark');
  const relief=[[w*.12,c+R*.55,-d*.29],[w*.17,h*.83,-d*.29],[w*.41,h*.83,-d*.29],[w*.42,.63,-d*.29]];
  bent(relief,.105,'steel');
  b(w*.31,1.58,d*.332,.42,.48,.21,'dark');
  b(w*.31,1.58,d*.387,.36,.39,.052,'paint');
  if(turbine){
   b(w*.31,1.65,d*.403,.25,.079,.031,'blue');
   taskLamp(w*.31,h*.925,d*.409,0x9bd5ff,110);
  }else{
   b(w*.31,1.66,d*.403,.21,.062,.032,'warm');
   taskLamp(w*.31,h*.925,d*.407,0xffdbc1,101);
  }
 }
 function cabinet(battery=false,archive=false){
  slab();let stem=h*(battery?.84:.88);
  for(const s of [-1,1]){
   const i=s*w*.235,ww=w*.446;
   b(i,.24+stem*.48,0,ww,stem*.96,d*.75,'dark');
   b(i,.24+stem*.96,0,ww+.026,.092,d*.77,'steel');
   panel(i,.90+stem*.12,d*.386,ww*.91,1.08,{color:battery?'bluePanel':WEATHERED_FACE,vent:true});
   panel(i,stem*.82,d*.386,ww*.91,.72,{color:battery?'bluePanel':WEATHERED_FACE,selector:true});
   for(const q of [-1,1]){
    b(i+q*ww*.44,stem*.50,d*.418,.035,stem*.76,.027,'steel');
    if(battery||archive) led(i+q*.21,stem*.88,d*.432,q===1?'blue':'warm');
   }
   bent([[i-.25,stem*.97,-d*.18],[i-.26,h*.918,-d*.26],
    [i-.39,h*.920,-d*.38],[i-.40,.35,-d*.38]],.059,'cable');
   if(!battery&&!archive)b(i+ww*.16,stem*.51,d*.469,.21,.080,.067,'redPaint');
   if(s===1)taskLamp(i,h*.938,d*.411,battery||archive?0x9ed4fd:0xffe6ce,58);
  }
 }
 function transformer(){
  slab();b(0,.40,0,w*.80,.30,d*.69,'dark');b(0,.91,0,w*.74,.91,d*.64,'steel');
  b(0,1.49,0,w*.79,.28,d*.67,'dark');
  for(const s of [-1,1])for(let n=0;n<(compact?6:9);n++){
   const N=compact?6:9,i=(n-(N-1)/2)*w*.70/N;
   b(i,.92,s*d*.369,.084,.81,.24,'steel');
   b(i,.92,s*d*.426,.056,.71,.043,'dark');
  }
  for(const i of [-w*.255,0,w*.255]){
   const a=[i,1.55,-.03],q=[i,h*.965,-.03];
   L(a,q,.105,'ceramic');
   for(let j=0;j<(compact?4:6);j++){
    const n=compact?4:6,e=1.66+j*(h-1.76)/n;
    L([i,e,-.03],[i,e+.059,-.03],.181-(j/n)*.04,'ceramic');
   }
   L([i,h*.92,-.03],[i,h*.999,-.03],.071,'copper');
  }
  b(0,1.12,d*.426,.24,.14,.047,'bluePanel');
  led(0,1.12,d*.455,'blue');
  taskLamp(0,1.70,d*.395,0xb7dcff,52);
 }
 function radiator(){
  slab();const i=-w*.15,r=.59*jClamp(d/2.7),v=h*.49;
  L([i,.34,0],[i,h*.78,0],r,'steel');
  for(const a of [.43,h*.76])L([i,a-.047,0],[i,a+.047,0],r+.054,'rust');
  L([i,h*.76,0],[i,h*.92,0],.21,'dark');
  b(w*.260,.83,0,w*.356,.96,d*.67,'dark');
  panel(w*.26,.90,d*.355,w*.29,.58,{color:'paint',vent:true});
  for(const q of [-1,1])b(i,v,q*r,.25,.68,.072,'dark');
  bent([[i,h*.77,d*.07],[i,h*.93,d*.25],[w*.31,h*.93,d*.25],[w*.31,1.25,d*.25]],.114);
  for(const q of [-1,1])b(i,.39,q*d*.32,.4,.19,.3,'steel');
 }
 function generator(){
  slab();b(0,.43,0,w*.89,.21,d*.84,'dark');b(0,1.06,0,w*.82,1.19,d*.75,'aegis');
  b(0,1.74,0,w*.86,.20,d*.77,'dark');
  panel(-w*.19,1.08,d*.385,w*.41,.76,{vent:true});
  panel(w*.20,1.23,d*.385,w*.31,.59,{selector:true});
  for(const s of [-1,1])b(s*w*.34,1.03,-d*.399,.24,.84,.069,'steel');
  bent([[w*.23,1.77,-.32],[w*.23,h*.92,-.32],[w*.40,h*.92,-.32]],.082,'dark');
  b(w*.32,1.84,.22,.18,.069,.20,'rubber');
 }
 function cargo(){
  slab(w*.88,d*.92);
  for(const q of [-1,1]){
   const a=q*w*.23;
   b(a,.94,0,w*.44,1.24,d*.76,'dark');
   b(a,1.50,0,w*.45,.17,d*.80,'paint');
   for(const s of [-1,1]){
    b(a+s*w*.102,1.03,d*.385,.074,1.0,.068,'steel');
    b(a+s*w*.072,.96,d*.426,.095,.15,.043,'yellowPaint');
   }
   b(a,1.18,d*.438,w*.18,.074,.032,'dark');
  }
 }
 if(k==='spool')spool();
 else if(k==='pump'||k==='turbine')rotary(k==='turbine');
 else if(k==='transformer')transformer();
 else if(k==='coolant')radiator();
 else if(k==='generator')generator();
 else if(k==='cargo')cargo();
 else cabinet(k==='battery',k==='archive');
 return true;
}
const jClamp=n=>Math.max(.7,Math.min(1.0,n));

/** Practical high-bay lights secured to the existing north equipment wall.
 * Fixtures remain above the walk volume (4.1 m absolute clearance).
 */
export function dressM20PowerBayLamps({box,beam,light}){
 for(const [x,z,c] of [[-151.0,17,0xffe6ca],[-129.8,17,0xe3efff],[-71.0,17,0xe5f2ff],[-53.8,17,0xc0e2ff]]){
  const y=16.48;
  box(x,y+.22,z+.344,.42,.71,.12,'steel');
  beam([x,y+.42,z+.42],[x,y+.42,z+3.46],.106,'steel');
  beam([x,y-.16,z+.42],[x,y+.39,z+2.55],.090,'dark');
  box(x,y+.34,z+3.23,1.22,.16,.50,'dark');
  box(x,y+.24,z+3.30,1.02,.049,.35,'white');
  for(const s of [-1,1])box(x+s*.55,y+.31,z+3.24,.104,.146,.43,'steel');
  light(x,y+.10,z+3.34,c,263,16);
 }
}
