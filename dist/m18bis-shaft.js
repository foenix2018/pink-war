import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {fetchPinkBinary} from './pink-binary-payload.js';
import {ANCHORS as A,SHAFT as S} from './m18bis-layout.js';

export async function buildShaft18Bis(T,root,{compact}){
 const group=new T.Group();group.name='18 bis / Puits énergétique';root.add(group);
 const kit=new Assembly(),tau=Math.PI*2;
 const std=(color,roughness=.72,metalness=.20)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const mats={
  wall:std(0x505c67,.79,.10),panel:std(0x65727a,.75,.22),steel:std(0x36444e,.53,.52),
  dark:std(0x19232b,.73,.39),edge:std(0x566774,.51,.51),deck:std(0x5c6468,.67,.29),
  amber:std(0xbf9645,.69,.27),cobalt:std(0x2d6793,.49,.48),violet:std(0x945f9b,.51,.31),
  ice:new T.MeshStandardMaterial({color:0x90b9cf,emissive:0x72ceff,emissiveIntensity:2.2,roughness:.55}),
  arc:new T.MeshStandardMaterial({color:0x239cf1,emissive:0x159dff,emissiveIntensity:2.8,roughness:.40}),
  plasma:new T.MeshStandardMaterial({color:0xdb62c2,emissive:0xff249e,emissiveIntensity:2.7,roughness:.46}),
  diode:new T.MeshStandardMaterial({color:0xd68138,emissive:0xff7c1d,emissiveIntensity:1.55,roughness:.51}),
  window:new T.MeshStandardMaterial({color:0x577d91,roughness:.27,metalness:.18,transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false}),
 };
 for(const k of ['wall','deck','panel'])mats[k].side=T.DoubleSide;
 const put=(mat,g,at=null)=>{
  const uv=mat==='deck'?metricUvs(g,at,2.1):null;
  kit.add(uv??g,mats[mat],uv?null:at,false);uv?.dispose();g.dispose();
 };
 const grit=new T.TextureLoader().loadAsync('./assets/urban/concrete-neutral.webp').then(src=>{
  const c=document.createElement('canvas');c.width=c.height=256;
  const ctx=c.getContext('2d');ctx.fillStyle='#dedede';ctx.fillRect(0,0,256,256);
  ctx.globalAlpha=.38;ctx.drawImage(src.image,0,0,256,256);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  mats.deck.map=t;mats.deck.needsUpdate=true;src.dispose();
 }).catch(()=>{});

 // Damp floor finish: only roughness varies. Albedo and guide markings stay intact.
 const roughCanvas=document.createElement('canvas');roughCanvas.width=roughCanvas.height=128;
 const rc=roughCanvas.getContext('2d');rc.fillStyle='#dedede';rc.fillRect(0,0,128,128);
 let seed=90317;const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 for(let k=0;k<37;k++){
  const x=rand()*128,y=rand()*128,r=5+rand()*19;
  for(const dx of [-128,0,128])for(const dy of [-128,0,128]){
   const g=rc.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);
   g.addColorStop(0,'rgba(76,76,76,.33)');g.addColorStop(1,'rgba(76,76,76,0)');
   rc.fillStyle=g;rc.fillRect(x+dx-r,y+dy-r,r*2,r*2);
  }
 }
 const rough=new T.CanvasTexture(roughCanvas);rough.wrapS=rough.wrapT=T.RepeatWrapping;
 mats.deck.roughnessMap=rough;mats.deck.roughness=.84;mats.deck.metalness=.19;


 const b=(m,x,y,z,w,h,d,r=0,rx=0,ry=0)=>put(m,r&&!compact?bevelBox(w,h,d,Math.min(w,h,d,r*3)/3,1):new T.BoxGeometry(w,h,d),matrix([x,y,z],[rx,ry,0]));
 const beam=(k,a,c,r,r2=r,n=8)=>put(k,limb(a,c,r,r2,n));
 const at=(angle,r,y)=>[S.x+Math.sin(angle)*r,y,S.z+Math.cos(angle)*r];
 const circle=(mat,y,r,t=.045)=>put(mat,new T.TorusGeometry(r,t,compact?5:7,compact?48:72),matrix([S.x,y,S.z],[Math.PI/2,0,0]));
 const ring=(mat,y,inner,outer)=>put(mat,new T.RingGeometry(inner,outer,72,1),matrix([S.x,y,S.z],[-Math.PI/2,0,0]));
 const c=S.corridor,cl=c.zFront-c.zBack,cz=(c.zFront+c.zBack)/2;
 b('deck',c.x,-.075,cz,c.w+.21,.15,cl+.22);
 b('wall',c.x,c.h+.085,cz,c.w+.77,.17,cl+.19);
 for(const side of [-1,1]){
  const x=c.x+side*(c.w/2+.116);
  b('wall',x,c.h*.5,cz,.232,c.h,cl,.018);
  b('steel',x-side*.094,.14,cz,.096,.28,cl-.035,.013);
  for(const yy of [2.41,2.62])beam('edge',[x-side*.106,yy,c.zFront-.20],[x-side*.106,yy,c.zBack+.20],.035);
 }
 for(let i=0;i<4;i++){
  const z=c.zFront-.39-i*1.12;
  b('edge',c.x,c.h-.088,z,c.w+.20,.176,.16,.020);
  b('panel',c.x,c.h-.195,z-.098,c.w*.56,.065,.185,.011);
  b('dark',c.x,.003,z,c.w-.25,.005,.041);
 }
 // Outer shell leaves a real entry wedge. The panels hang off vertical ribs,
 // making wall pipes, roof and upper galleries read as separate structures.
 const gap=.112,N=60,st=(tau-2*gap)/N;
 const rearGap=Math.asin(A.link.w/(2*S.r))+.004;
 const backing=(mat,r,lo,hi)=>{
  const wedge=(l,h,start,len)=>put(mat,new T.CylinderGeometry(r,r,h-l,72,1,true,start,len),matrix([S.x,(l+h)*.5,S.z]));
  const doorTop=A.link.h+.035;
  if(lo<doorTop&&hi>.03){
   if(lo<.03)wedge(lo,.03,gap,tau-2*gap);
   const l=Math.max(lo,.03),h=Math.min(hi,doorTop);
   wedge(l,h,gap,Math.PI-rearGap-gap);
   wedge(l,h,Math.PI+rearGap,Math.PI-rearGap-gap);
   if(hi>doorTop)wedge(doorTop,hi,gap,tau-2*gap);
  }else wedge(lo,hi,gap,tau-2*gap);
 };
 const bands=S.levels.map(y=>({lo:y+.09,hi:y+2.38}));
 let y0=S.bottom;
 for(const {lo,hi} of bands){
  backing('wall',S.r+.02,y0,lo);
  backing('dark',S.r+.78,lo,hi);
  y0=hi;
 }
 backing('wall',S.r+.02,y0,S.ceiling);
 for(let i=0;i<N;i++){
  const a=gap+(i+.50)*st,[xx,,zz]=at(a,S.r-.061,0),ww=2*(S.r-.061)*Math.sin(st/2);
  const rear=Math.abs(a-Math.PI)<rearGap+st*.40;
  b(i%7===1?'panel':'wall',xx,-2.85,zz,ww-.032,4.27,0.146,0,0,a);
  if(!rear)b(i%7===1?'panel':'wall',xx,2.13,zz,ww-.032,3.54,.146,0,0,a);
  else b('wall',xx,3.575,zz,ww-.032,.65,.146,0,0,a);
  const trims=[[4.24,5.63],[8.00,10.55],[12.89,14.68]];
  for(const [lo,hi] of trims)b(i%7===1?'panel':'wall',xx,(lo+hi)/2,zz,ww-.032,hi-lo,.146,0,0,a);
  for(const [j,{lo,hi}] of bands.entries()){
   const cell=(i+2*j)%5,mid=(lo+hi)*.5;
   if(cell<2){
    b('wall',xx,mid,zz,ww-.035,hi-lo,.146,0,0,a);
    continue;
   }
   const polarBox=(m,r,y,w,h,d)=>{const [x,,z]=at(a,r,0);b(m,x,y,z,w,h,d,0,0,a);};
   polarBox('panel',S.r+.685,mid,ww,hi-lo,.076);
   polarBox('edge',S.r+.289,lo+.050,ww,.102,.76);
   polarBox('steel',S.r+.292,hi-.11,ww,.225,.77);
   if(cell===2||cell===4){
    const t=a+(cell===2?-1:1)*st*.455,[x,,z]=at(t,S.r+.307,0);
    b('steel',x,mid,z,.105,hi-lo,.758,0,0,t);
   }
   // Panels, duct grilles and backed equipment, rather than black open holes.
   if(cell===3){
    polarBox('steel',S.r+.577,mid-.21,.69,1.30,.175);
    for(let k=0;k<5;k++)polarBox('dark',S.r+.477,mid-.55+k*.103,.48,.039,.037);
    polarBox('arc',S.r+.48,mid+.21,.121,.043,.030);
   }else if(cell===4){
    for(const t of [a-.017,a+.017])beam('edge',at(t,S.r+.527,lo+.06),at(t,S.r+.527,hi-.12),.046,.046,6);
    polarBox('steel',S.r+.535,mid+.13,.67,.209,.266);
   }
  }
  if(i%3===0){
   const pa=gap+i*st, a1=at(pa,S.r-.206,Math.abs(pa-Math.PI)<rearGap?A.link.h:S.bottom+.14),a2=at(pa,S.r-.206,S.ceiling-.12);
   beam('steel',a1,a2,.091,.115,7);
   for(const y of (Math.abs(pa-Math.PI)<rearGap?[4.17,8.86,14.2]:[.23,4.17,8.86,14.2])){
    const [x,,z]=at(pa,S.r-.20,y);
    b('edge',x,y,z,.291,.187,.251,0,0,pa);
   }
  }
 }
 // Heavy pilasters read against the light sheet-metal infill at human height.
 for(let i=2;i<N;i+=5){
  const a=gap+(i+.50)*st,[x,,z]=at(a,S.r-.24,0);
  for(const [y,h] of (Math.abs(a-Math.PI)<rearGap+st*.25?[[3.74,1.02],[7.95,4.41],[12.72,4.80]]:[[2.17,4.30],[7.95,4.41],[12.72,4.80]])){
   b('dark',x,y,z,.36,h,.24,0,0,a);
   const [u,,v]=at(a,S.r-.372,y);
   b('steel',u,y,v,.19,h-.14,.065,0,0,a);
  }
  for(const y of (Math.abs(a-Math.PI)<rearGap+st*.25?[4.28,5.38,9.55,10.36,14.63]:[.23,4.28,5.38,9.55,10.36,14.63])){
   const [x,,z]=at(a,S.r-.255,0);
   b('edge',x,y,z,.52,.20,.25,0,0,a);
  }
 }
 for(const y of [-6.18,-.21,4.52,9.34,14.65])circle('steel',y,S.r-.17,.078);
 // Deck over real negative space, two inspection walkways and the main approach.
 ring('deck',.002,S.inner,S.r-.10);
 ring('edge',-.21,S.inner-.077,S.inner+.11);
 ring('dark',S.bottom,S.coreRadius,S.r);
 for(const y of S.levels){
  ring('deck',y,S.r-1.67,S.r-.10);
  // The deep fascia reads as a structural deck in silhouette below the guardrails.
  put('steel',new T.CylinderGeometry(S.r-1.666,S.r-1.666,.226,compact?48:72,1,true),matrix([S.x,y-.112,S.z]));
  for(let i=0;i<24;i++){
   const a=(i+.5)*tau/24,[x,,z]=at(a,S.r-1.691,0);
   b(i%3===0?'amber':'edge',x,y-.109,z,.49,.126,.069,0,0,a);
  }
  circle('edge',y-.142,S.r-1.69,.097);
  circle('amber',y+1.00,S.r-1.75,.039);
  circle('steel',y+.57,S.r-1.75,.027);
  for(let i=0;i<44;i++){
   const a=i/44*tau;
   beam('steel',at(a,S.r-1.75,y),at(a,S.r-1.75,y+1.0),.032,.032,7);
   if(i%4===0)beam('edge',at(a,S.r-.24,y-1.14),at(a,S.r-1.57,y-.085),.073,.063,8);
  }
 }
 const sp=S.pier,pl=sp.zFront-sp.zBack,pz=(sp.zBack+sp.zFront)/2;
 b('deck',S.x,-.073,pz,sp.w,.15,pl,.015);
 b('steel',S.x,-.247,pz,sp.w+.055,.262,pl-.045,.021);
 const rail=(a,b0)=>{for(const y of [.60,1.04])beam(y===1.04?'amber':'steel',[a[0],y,a[1]],[b0[0],y,b0[1]],.040,.038,7);};
 for(const side of [-1,1]){
  const x=S.x+side*(sp.w/2-.080);
  const a=[x,sp.zBack+.125],bb=[x,S.z+S.inner-.27];rail(a,bb);
  for(const z of [a[1],bb[1]])beam('steel',[x,.025,z],[x,1.039,z],.043,.044,8);
 }
 // Foreground safety panels with physical collision. Both ends are open access points.
 for(const p of S.apronRails){
  const z0=p.z+p.d*.5,z1=p.z-p.d*.5;
  rail([p.x,z0],[p.x,z1]);
  b('edge',p.x,.104,p.z,.115,.167,p.d-.044,.014);
  for(const z of [z0,p.z,z1]){
   beam('steel',[p.x,.025,z],[p.x,1.047,z],.052,.049,8);
   b('steel',p.x,.027,z,.152,.051,.172,.013);
   for(const sg of [-1,1])b('edge',p.x+sg*.047,.059,z,.024,.016,.029,.005);
  }
 }
 // Maintenance deck is a set of installed plates, not an uninterrupted slab.
 for(let j=0;j<8;j++){
  const zz=-149.42-j*.65;
  for(const dx of [-1.47,1.47]){
   b('deck',S.x+dx,.004,zz,2.38,.009,.606);
   for(const side of [-1,1]){
    b('dark',S.x+dx+side*1.164,.011,zz,.025,.006,.56);
   }
  }
  if(j%2===0)b('amber',S.x,.010,zz,.071,.006,.47);
 }
 // Flush drainage grilles left and right of the maintenance approach.
 for(const x of [S.x-2.55,S.x+2.55]){
  b('steel',x,.006,-151.06,.228,.011,1.42);
  for(let i=0;i<13;i++)b('dark',x,.014,-151.70+i*.106,.166,.007,.034);
 }
 // The pier meets the base; there is no horizontal guardrail across its approach.
 for(let i=0;i<60;i++){
  const a=i/60*tau,bb=(i+1)/60*tau,m=(a+bb)/2;
  if(Math.abs(Math.sin(m)*S.inner)<2.78&&Math.cos(m)>0)continue;
  const [x,,z]=at(a,S.inner+.074,0),[x2,,z2]=at(bb,S.inner+.074,0);
  rail([x,z],[x2,z2]);
  if(i%2===0)beam('steel',[x,.026,z],[x,1.04,z],.044,.045,7);
  const [mx,,mz]=at(m,S.inner+.094,0);
  b(i%2===0?'amber':'dark',mx,.009,mz,.49,.010,.159,0,0,m);
 }
 // Roof ribs bear on a crown collar, not on the cable bundles.
 put('dark',new T.CircleGeometry(S.r+.022,72),matrix([S.x,S.ceiling,S.z],[Math.PI/2,0,0]));
 circle('steel',S.ceiling-.18,3.54,.18);
 circle('edge',S.ceiling-.212,7.88,.11);
 for(let i=0;i<16;i++){
  const a=i/16*tau;
  beam('steel',at(a,3.54,S.ceiling-.28),at(a,S.r-.14,S.ceiling-.28),.129,.098,8);
  beam('edge',at(a,7.91,S.ceiling-.48),at(a,S.r-.21,S.ceiling-1.07),.064,.074,8);
 }
 // Flush side switchbanks. Their skins stay outside the measured playable radius.
 for(const a of [-.50,-.76,1.10,1.38]){
  const [x,,z]=at(a,S.r-.165,0);
  b('edge',x,1.57,z,1.23,3.14,.20,.02,0,a);
  for(const yy of [.82,2.14]){
   const [x,,z]=at(a,S.r-.286,0);
   b('steel',x,yy,z,1.08,1.07,.071,.011,0,a);
   for(let j=0;j<4;j++)b('dark',x,yy-.141+j*.091,z,.71,.027,.093,0,0,a);
  }
  const [x2,,z2]=at(a,S.r-.304,0);
  b('amber',x2,1.55,z2,.33,.079,.077,0,0,a);
  beam('steel',at(a,S.r-.18,3.04),at(a,S.r-.16,5.17),.041);
 }
 // Wall-mounted service bays sit behind the playable loop, not in the route.
 for(const a of [-.70,-1.16,-1.65,-2.14,1.31,1.81,2.29]){
  const panel=(m,y,d,w,h,depth)=>{const [x,,z]=at(a,S.r-d,0);b(m,x,y,z,w,h,depth,0,0,a);};
  panel('dark',1.45,.175,1.07,2.55,.18);
  panel('steel',1.09,.275,.93,1.36,.096);
  panel('panel',2.30,.250,.92,.35,.12);
  for(let j=0;j<5;j++)panel('dark',.70+j*.077,.328,.67,.029,.030);
  const a2=a+.020,a3=a-.021;
  for(const [t,h] of [[a2,4.76],[a3,4.86]]){
   beam('edge',at(t,S.r-.16,2.50),at(t,S.r-.16,h),.032,.032,6);
   beam('dark',at(t,S.r-.16,h),at(t,S.r-.47,h+.18),.033,.037,6);
  }
  for(const y of [2.67,3.55,4.42])panel('edge',y,.153,.65,.079,.095);
 }
 // Freestanding service rack appears on the left of the approach in the reference.
 // Its physical footprint is included in shaftSurfaceAt.
 for(const p of S.consoles){
  const front=p.z+p.d*.5,count=3,w=p.w/count;
  b('steel',p.x,p.h*.5,p.z,p.w,p.h,p.d,.034);
  b('dark',p.x,.122,p.z,p.w+.004,.197,p.d+.027,.014);
  for(let i=0;i<count;i++){
   const x=p.x+(i-1)*w;
   b('edge',x,p.h*.52,front+.011,w-.043,p.h-.28,.054,.013);
   b('dark',x,2.13,front+.047,w-.12,.984,.039,.010);
   b('panel',x,1.14,front+.049,w-.13,.672,.040,.011);
   for(let j=0;j<7;j++)b('dark',x,.889+j*.071,front+.073,w-.232,.025,.026);
   for(const [j,color] of [[0,'cobalt'],[1,'amber'],[2,'dark']])b(color,x+(j-1)*.067,1.627,front+.077,.034,.033,.014,.004);
   b('steel',x-w*.25,1.448,front+.073,.053,.19,.037,.008);
   for(const side of [-1,1])b('steel',x+side*w*.44,2.73,front+.053,.040,.092,.032,.006);
   const pz=p.z-.22;beam('dark',[x,p.h,pz],[x,4.23,pz-.26],.047,.044,8);
  }
  b('edge',p.x,4.19,p.z-.30,p.w+.06,.106,.23,.012);
  beam('dark',[p.x-.85,4.19,p.z-.30],[p.x-1.42,5.51,p.z-1.18],.064,.066,8);
 }
 // Separate the upper decking from the service bundles hanging below it.
 const braceYaw=(a,r,y)=>{const [x,,z]=at(a,r,y);b('steel',x,y,z,.139,.174,.307,.014,0,a);};
 for(const level of S.levels){
  for(const [dy,r,t] of [[-.61,S.r-.44,.043],[-.74,S.r-.62,.048],[-.87,S.r-.83,.051]]){
   circle(dy===-.74?'cobalt':'dark',level+dy,r,t);
  }
  for(let i=0;i<20;i++){
   const a=i/20*tau;
   braceYaw(a,S.r-.61,level-.74);
   beam('edge',at(a,S.r-.18,level-.22),at(a,S.r-1.42,level-.25),.061,.061,7);
   beam('steel',at(a,S.r-.56,level-.94),at(a,S.r-.46,level-.21),.024,.028,7);
  }
 }
 for(const a of [-.89,-1.34,.81,1.28]){
  for(let j=0;j<3;j++){
   const t=a+j*.025;
   const knots=[at(t,S.r-.23,1.31),at(t,S.r-.28,3.55),at(t,S.r-.54,4.90),
    at(t+.086,S.r-.82,7.63),at(t+.086,S.r-.72,9.78)].map(p=>new T.Vector3(...p));
   put(j===2?'edge':(j===1?'cobalt':'dark'),new T.TubeGeometry(new T.CatmullRomCurve3(knots),compact?13:19,.054+j*.009,6,false));
  }
  for(const y of [2.26,4.12,8.40])braceYaw(a+.029,S.r-.22,y);
 }
 // Structural lower pit wakes; none reaches the surface or obstructs the rail.
 for(let i=0;i<14;i++){
  const a=i/14*tau;
  beam('edge',at(a,S.inner+.24,-.26),at(a,S.r-.18,-3.94),.087,.082,8);
  beam('dark',at(a,S.r-.17,-6.84),at(a,S.r-.17,-.41),.077,.079,8);
 }
 // Tapered supports and six curved collars define the fictional central assembly.
 const cyl=(mat,y,r1,r2,h,n=56)=>put(mat,new T.CylinderGeometry(r1,r2,h,n),matrix([S.x,y,S.z]));
 for(const [y,r1,r2,h] of [[-5.62,2.79,3.04,2.28],[-2.81,3.04,3.10,3.38],[-.765,3.29,3.26,1.54]]){
  cyl('steel',y,r1,r2,h);
 }
 circle('edge',-.27,3.27,.079);
 // The guards remain where the real deck breaks. Surface seams stay flush.
 for(const [dx,zz] of [[-1.12,-153.04],[1.12,-153.04],[-1.88,-151.06],[1.88,-151.06]]){
  b('edge',S.x+dx,.003,zz,.029,.005,1.58);
  for(const end of [-.70,.70])b('dark',S.x+dx,.006,zz+end,.078,.007,.084);
 }
 for(const x of [S.x-2.30,S.x+2.30]){
  b('amber',x,.005,-153.88,.085,.008,1.18);
  for(let i=0;i<3;i++)b('edge',x,.008,-152.18-i*.16,.178,.009,.065);
 }
 const liftTop=12.32,liftBottom=2.27,tubeR=2.16;
 put('window',new T.CylinderGeometry(tubeR,tubeR,liftTop-liftBottom,56,1,true),matrix([S.x,(liftTop+liftBottom)/2,S.z]));
 // The visible ribs are structured ring assemblies, not pipe-shaped hoops.
 const lathe=(mat,y,profile)=>put(mat,new T.LatheGeometry(
  profile.map(([r,h])=>new T.Vector2(r,h)),compact?40:64
 ),matrix([S.x,y,S.z]));
 const collar=(y,r,h,accent)=>{
  lathe('steel',y,[[r-.16,-h*.5],[r+.04,-h*.5],[r+.18,-h*.32],
   [r+.21,h*.24],[r+.11,h*.5],[r-.17,h*.5],[r-.16,-h*.5]]);
  lathe(accent,y,[[r+.174,-h*.25],[r+.186,-h*.20],[r+.193,-h*.02],[r+.185,0]]);
  for(let i=0;i<12;i++){
   const a=(i+.5)/12*tau,[x,,z]=at(a,r+.207,y);
   b('edge',x,y,z,.112,h*.70,.102,.016,0,a);
   for(const dy of [-.22,.19])b('dark',x,y+h*dy,z,.062,.047,.118,0,0,a);
   if(i%3===0){
    const [u,,v]=at(a,r+.23,y);
    b('dark',u,y+h*.13,v,.43,h*.39,.112,.017,0,a);
   }
  }
 };
 for(const [y,r,h,k] of [[2.28,2.25,.25,'violet'],[3.61,2.20,.32,'violet'],
  [5.24,2.32,.52,'cobalt'],[6.20,2.39,.38,'cobalt'],[7.94,2.30,.29,'cobalt'],
  [10.23,2.29,.29,'cobalt'],[12.34,2.41,.38,'cobalt'],[13.17,2.83,.56,'cobalt']])collar(y,r,h,k);
 // Lower collector: suspended from the dark bands and linked to wall-mounted junctions.
 for(const a of [-1.40,1.30]){
  const sign=Math.sign(a);
  for(let j=0;j<4;j++){
   const t=a+sign*j*.021,dy=j*.112;
   const knots=[at(t,2.53,5.59+dy),at(t,3.54,5.22+dy),at(t+sign*.09,5.04,4.90+dy),
    at(t+sign*.16,7.36,5.16+dy),at(t+sign*.18,9.91,6.12+dy)].map(k=>new T.Vector3(...k));
   put(j===2?'edge':'dark',new T.TubeGeometry(new T.CatmullRomCurve3(knots),compact?13:19,.079-j*.010,6,false));
  }
  const angle=a+sign*.21,[x,,z]=at(angle,9.94,0);
  b('edge',x,6.24,z,.79,.69,.27,.030,0,angle);
  const [u,,v]=at(a,2.60,0);
  b('edge',u,5.68,v,.41,.42,.26,.025,0,a);
  for(const [da,r,y] of [[.06,5.4,5.12],[.16,7.61,5.49]]){
   const t=a+sign*da,[cx,,cz]=at(t,r,y);
   b('edge',cx,y,cz,.27,.55,.18,.012,0,t);
  }
 }
 // The broad crown carries the eight uprights into the existing ceiling structure.
 lathe('dark',14.15,[[2.71,-.86],[2.99,-.75],[3.57,.10],[3.80,.36],[3.81,.57],[3.46,.65],[2.71,.65],[2.71,-.86]]);
 for(let i=0;i<8;i++){
  const a=i/8*tau,[x,,z]=at(a,3.63,0);
  b('edge',x,14.67,z,.50,.30,.71,.025,0,a);
  beam('steel',at(a,3.70,14.59),at(a,5.93,14.83),.124,.095);
 }
 for(let i=0;i<8;i++){
  const a=i/8*tau;
  beam('steel',at(a,2.28,2.02),at(a,2.42,12.76),.112,.135,9);
  beam('edge',at(a,2.43,12.72),at(a,3.61,14.92),.133,.118,8);
  if(i!==0){
   const path=new T.CatmullRomCurve3([at(a,2.36,2.16),at(a,2.85,1.40),at(a,3.21,.56),at(a,3.52,-.30)].map(p=>new T.Vector3(...p)));
   put(i%2?'violet':'dark',new T.TubeGeometry(path,15,.082,7,false));
  }
  for(const y of [2.68,5.51,7.82,10.26,12.30]){
   const [x,,z]=at(a,2.28,y);
   b('dark',x,y,z,.235,.282,.237,.013,0,a);
  }
 }
 const spine=[{h:2.55,r:.74},{h:4.8,r:.36},{h:7.60,r:.57},{h:9.66,r:.46},{h:12.06,r:.81}];
 cyl('dark',7.29,.43,.43,9.38,32);
 for(let i=0;i<10;i++){
  const a=i/10*tau,ang=(a,v)=>a+v*.49;
  const path=new T.CatmullRomCurve3(spine.map(({h,r})=>new T.Vector3(...at(ang(a,h),r,h))));
  put(i%3===0?'cobalt':'violet',new T.TubeGeometry(path,compact?20:32,.047,6,false));
 }
 for(const y of [2.63,3.26,5.68,8.46,10.83,11.74])circle(y<5?'violet':'cobalt',y,y<5?.98:1.04,.055);
 // Overhead cable loops land on real brackets at the shell or at the tower.
 for(let i=0;i<8;i++){
  const a=i/8*tau+.20;
  for(let j=0;j<3;j++){
   const path=new T.CatmullRomCurve3([
    at(a-j*.034,2.69,13.13),at(a-j*.038,4.42,11.91),at(a-j*.044,6.70,11.52),at(a-j*.050,8.77,12.94),at(a-j*.058,9.96,14.77)
   ].map(p=>new T.Vector3(...p)));
   put(j===2?'edge':'dark',new T.TubeGeometry(path,compact?16:24,.069+j*.014,6,false));
  }
  const [x,,z]=at(a,2.83,13.03);b('steel',x,13.03,z,.381,.46,.32,.022,0,a);
 }
 // Pairs of independent recessed tubes follow the gallery arc. The housings
 // mount against the wall; only the narrow diffusers are emissive.
 for(const level of S.levels){
  for(const a of [-2.49,-1.89,-1.22,-.57,.53,1.14,1.81,2.52,3.10]){
   const [x,,z]=at(a,S.r-.19,0),[u,,v]=at(a,S.r-.335,0);
   b('steel',x,level+2.06,z,.89,.23,.26,.018,0,a);
   b('edge',x,level+2.293,z,.31,.32,.16,.012,0,a);
   b('ice',u,level+2.058,v,.744,.075,.05,.009,0,a);
   for(const da of [-.043,.043]){
    const [x,,z]=at(a+da,S.r-.25,0);
    b('dark',x,level+2.06,z,.077,.14,.15,0,0,a);
   }
  }
 }
 for(const y of [5.06,5.98,7.77,10.05,12.11]){
  for(let i=0;i<8;i++){
   const a=(i+.5)*tau/8;
   beam('arc',at(a-.22,2.09,y),at(a+.22,2.09,y),.057,.057,6);
  }
 }
 for(let i=0;i<12;i++){
  const a=i/12*tau;
  const [x,,z]=at(a,2.22,0);
  b(i%3===0?'plasma':'arc',x,2.47,z,.114,.064,.175,.010,0,a);
  const [u,,v]=at(a,3.08,0);
  b('plasma',u,.40,v,.13,.076,.035,.008,0,a);
 }
 for(const p of S.consoles){
  for(let j=0;j<3;j++)b('diode',p.x+(j-1)*p.w/3,1.63,p.z+p.d*.5+.09,.07,.040,.021,.005);
 }
 // Short, static light reach. The little practicals above have no per-fixture light.
 const lights=[];
 const local=(color,y,power,range)=>{
  const o=new T.PointLight(color,power,range,2);o.position.set(S.x,y,S.z);
  group.add(o);lights.push(o);
 };
 local(0xff3ab7,2.87,compact?62:86,7.1);
 if(!compact)local(0x43b5ff,5.74,155,13.4);
 // A procedural radial halo reads through the glass without fullscreen bloom.
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;
 const glowCtx=glowCanvas.getContext('2d'),g=glowCtx.createRadialGradient(32,32,1,32,32,31);
 g.addColorStop(0,'rgba(255,255,255,.92)');g.addColorStop(.24,'rgba(255,255,255,.62)');
 g.addColorStop(.58,'rgba(255,255,255,.15)');g.addColorStop(1,'rgba(255,255,255,0)');
 glowCtx.fillStyle=g;glowCtx.fillRect(0,0,64,64);
 const glowMap=new T.CanvasTexture(glowCanvas);
 const glow=(color,y,w,h,opacity)=>{
  const material=new T.SpriteMaterial({map:glowMap,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const p=new T.Sprite(material);p.scale.set(w,h,1);p.position.set(S.x,y,S.z);group.add(p);
 };
 glow(0xff35ae,2.97,4.7,2.18,.82);
 glow(0xffa0e8,2.93,2.23,1.45,.75);
 glow(0x0f9bff,5.75,4.65,2.44,.44);
 // The fixed core and fixture colors are simulated in a local broken sheen.
 // No extra render pass, scene mirror or collision mesh.
 const damp=document.createElement('canvas');damp.width=128;damp.height=256;
 const dc=damp.getContext('2d');
 const streak=(x,y,w,h,near,far)=>{
  dc.save();dc.translate(x,y);dc.scale(w,h);
  const g=dc.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,near);g.addColorStop(.52,far);g.addColorStop(1,'rgba(0,0,0,0)');
  dc.fillStyle=g;dc.fillRect(-1,-1,2,2);dc.restore();
 };
 streak(63,80,40,75,'rgba(246,55,167,.57)','rgba(219,41,169,.25)');
 streak(59,89,13,64,'rgba(255,178,225,.63)','rgba(232,63,183,.22)');
 streak(93,56,13,47,'rgba(110,154,255,.32)','rgba(72,113,178,.18)');
 for(let i=0;i<30;i++){
  const y=25+rand()*130,w=4+rand()*12,x=32+48*rand();
  streak(x,y,w,1.1+rand()*1.7,'rgba(255,146,224,.25)','rgba(91,98,165,.10)');
 }
 dc.globalCompositeOperation='destination-out';
 for(let i=0;i<37;i++){
  dc.fillStyle='rgba(0,0,0,'+(.14+rand()*.32)+')';
  dc.fillRect(8+rand()*105,rand()*250,5+rand()*23,1+rand()*3);
 }
 const sheen=new T.CanvasTexture(damp);sheen.colorSpace=T.SRGBColorSpace;
 const wetPatch=new T.Mesh(new T.PlaneGeometry(3.90,5.7),new T.MeshBasicMaterial({
  map:sheen,transparent:true,opacity:compact?.53:.66,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
 }));
 wetPatch.name='Reflets précalculés / approche du puits';
 wetPatch.rotation.x=-Math.PI*.5;wetPatch.position.set(S.x,.015,-151.82);group.add(wetPatch);
 // Two freestanding future-front panels are high wall fittings, not blocking cover.
 const e=S.serviceExit;
 b('dark',e.x,3.34,e.z,e.w,.29,.27,.030);
 for(const side of [-1,1])b('edge',e.x+side*e.w/2,1.49,e.z+.12,.215,2.98,.37,.036);
 b('steel',e.x,3.13,e.z+.14,e.w+.42,.178,.41,.026);
 const matsUsed=kit.build(group);for(const q of kit.items)q.geometry.dispose();kit.items.length=0;
 const modelUrl=new URL('./assets/m18bis/puits-socle.glb.gz',import.meta.url);
 const [{GLTFLoader},bytes]=await Promise.all([import('./vendor/s19-gltf-loader.js'),fetchPinkBinary(modelUrl,{expectedBytes:414764,valid:b=>String.fromCharCode(...b.slice(0,4))==='glTF'}),grit]);
 const {scene:model}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
 model.name='18 bis / socle Blender';model.position.set(S.x,0,S.z);group.add(model);
 return {updateLights(p){const on=p.z<c.zFront+2 && Math.hypot(p.x-S.x,p.z-S.z)<17;for(const light of lights)light.visible=on;},shell:1,walkways:3,core:1,reserveConnected:1,blender:1,racks:3,lights:lights.length,batches:matsUsed.length,ceiling:S.ceiling,bottom:S.bottom};
}
