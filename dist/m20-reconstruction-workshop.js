// Canonical workshop props on the terrace. Visual details stay in the
// existing STORY_PROPS envelopes; the epilogue cradle and actors are separate.
export const RECONSTRUCTION_IDS=Object.freeze(['story-8-0','story-8-1','story-8-2']);
export function renderReconstructionWorkshop(p,{beam,rounded,cyl,pipe,light,compact}){
 if(p.sector!==8||!RECONSTRUCTION_IDS.includes(p.id))return false;
 const {x,y,z}=p,pt=(a)=>[x+a[0],y+a[1],z+a[2]];
 const B=(u,v,s,w,h,d,m='steel')=>rounded(x+u,y+v,z+s,w,h,d,m);
 const C=(u,v,s,r,h,m='steel')=>cyl(x+u,y+v,z+s,r,h,m);
 const R=(a,b,w,m='steel',g='cyl')=>beam(pt(a),pt(b),w,m,g);
 const hose=(points,r=.034)=>{for(let i=1;i<points.length;i++)pipe(pt(points[i-1]),pt(points[i]),r);};
 if(p.kind==='workbench'){
  for(const s of [-1,1]){
   for(const q of [-1,1]){
    B(s*1.54,.08,q*.97,.34,.16,.34,'rubber');B(s*1.54,.50,q*.97,.14,.95,.16,'steel');
    R([s*1.54,.24,q*.97],[s*.76,.89,q*.97],.06,'dark','chamfer');
   }
   B(s*1.54,.97,0,.17,.19,2.25,'dark');B(s*.98,.22,-.13,1.14,.11,1.55,'steel');
  }
  B(0,1.04,0,3.54,.18,2.18,'dark');B(0,1.16,0,3.55,.09,2.19,'wood');
  B(1.0,1.29,.40,1.02,.16,.83,'steel');B(1.21,1.47,.40,.48,.26,.48,'dark');
  B(.97,1.51,.40,.11,.15,.41,'steel');B(.89,1.47,.40,.045,.086,.36,'rubber');
  R([.68,1.43,.39],[1.27,1.43,.39],.035,'steel');
  for(const q of [-1,1])C(1.36,1.49,.4+q*.17,.052,.09,'steel');
  B(-1.06,1.25,-.23,1.03,.095,.64,'aegis');
  for(let i=0;i<5;i++){
   B(-1.42+i*.18,1.32,-.21,.09,.062,.36,i%2?'dark':'copper');
   B(-1.42+i*.18,1.355,-.33,.13,.06,.12,'steel');
  }
  B(.55,1.38,-.75,1.15,.39,.39,'aegis');B(.55,1.40,-.532,.42,.19,.038,'glass');
  for(let i=0;i<4;i++)B(.22+i*.18,1.44,-.503,.062,.046,.026,i%3?'rubber':'blue');
  const lamp=[-1.42,1.23,-.81],hinge=[-1.42,1.91,-.80],head=[-.91,2.24,-.44];
  C(lamp[0],lamp[1],lamp[2],.145,.066,'dark');R(lamp,hinge,.047,'steel');R(hinge,head,.049,'steel');
  B(head[0],head[1],head[2],.37,.15,.22,'dark');B(head[0],head[1]-.076,head[2],.24,.029,.14,'warm');
  light?.(x+head[0],y+head[1]-.12,z+head[2],0xffca98,30,7.2);
  hose([[.99,1.43,-.78],[1.42,1.37,-.87],[1.69,1.18,-.93],[1.64,.71,-.99],[1.57,.29,-.99]]);
 }else if(p.kind==='robotarm'){
  // Articulated shop arm only: drive bell, forked links, caged cable
  // carrier and padded service gripper, parked with no active emitter.
  B(0,.14,0,2.04,.28,1.92,'concrete');
  C(0,.42,0,.78,.26,'dark');C(0,.59,0,.62,.16,'steel');C(0,.74,0,.56,.14,'aegis');
  for(let i=0;i<8;i++){const a=i*Math.PI/4;C(Math.cos(a)*.70,.57,Math.sin(a)*.70,.067,.10,'steel');}
  // Arm stays inert. A shielded workshop lamp on its plinth illuminates
  // inspection surfaces, using a slot from the existing pooled world lights.
  B(-.91,.54,.79,.25,.54,.18,'steel');
  B(-.91,.79,.80,.36,.19,.28,'dark');
  B(-.91,.89,.76,.24,.046,.15,'warm');
  light?.(x-.88,y+.95,z+.75,0xffcb9e,55,7.4);
  const a=[-.26,.94,-.12],b=[-.93,2.24,-.34],c=[.40,3.46,-.08],d=[1.29,2.60,.20];
  B(a[0],.89,a[2],.91,.54,.91,'dark');
  const segment=(p,q,thick)=>{
   for(const s of [-1,1]){
    const shim=n=>[n[0],n[1],n[2]+s*.25];
    R(shim(p),shim(q),thick,'aegis','chamfer');
    for(const n of [p,q]){
     const [u,v,w]=shim(n);
     const shot=[u,v,w+s*.115];
     R([u,v,w-s*.14],shot,.19,'dark');
     R(shot,[u,v,w+s*.169],.112,'steel');
    }
   }
   R([p[0],p[1]-.16,p[2]],q,.118,'steel');
   R([p[0],p[1]-.16,p[2]],[(p[0]+q[0])*.52,(p[1]+q[1])*.50-.07,(p[2]+q[2])*.50],.159,'dark');
  };
  segment(a,b,.29);segment(b,c,.34);segment(c,d,.20);
  hose([[.20,.69,.36],[-.12,1.23,.52],[-.64,2.10,.44],[-.88,2.41,.29],
   [-.50,2.82,.38],[.13,3.38,.47],[.42,3.55,.38],[.77,3.23,.45],[1.34,2.67,.43]],.065);
  for(let i=0;i<(compact?3:6);i++){
   const t=(i+1)/(compact?4:7);B(-.52+.76*t,2.78+.67*t,.41,.13,.078,.115,'dark');
  }
  B(d[0],2.42,d[2],.42,.34,.39,'dark');
  for(const s of [-1,1]){
   R([1.30,2.29,d[2]+s*.18],[1.33,2.13,d[2]+s*.24],.10,'steel','chamfer');
   B(1.32,2.06,d[2]+s*.20,.22,.115,.15,'rubber');
  }
 }else if(p.kind==='battery'){
  B(0,.15,0,3.28,.30,2.19,'dark');B(0,.34,0,3.21,.10,2.13,'steel');
  for(const s of [-1,1]){
   B(s*.86,.95,0,1.37,1.28,1.59,'aegis');B(s*.86,.96,.815,1.21,1.07,.095,'steel');
   B(s*.86,1.66,0,1.26,.18,1.47,'dark');
   for(let i=0;i<(compact?4:7);i++)B(s*.86,.59+i*.087,.884,1.0,.042,.08,'dark');
   B(s*.86,1.29,.892,.43,.20,.059,'glass');B(s*.86,1.28,.927,.29,.037,.026,'blue');
   hose([[s*.75,1.72,-.63],[s*.38,1.82,-.78],[s*.18,1.48,-.85],[s*.20,.63,-.88]],.039);
  }
  B(0,1.24,-.84,.37,.70,.34,'steel');B(0,1.45,-.631,.208,.16,.079,'dark');
  for(const s of [-1,1])B(s*1.53,.28,0,.20,.14,2.04,'steel');
 }else return false;
 return true;
}
