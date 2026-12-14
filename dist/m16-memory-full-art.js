import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {MEMORY_SEATS} from './m16-memory-seats.js';
import {MEMORY_BAYS,MEMORY_CHESTS,MEMORY_CROWN,MEMORY_CONNECTOR,MEMORY_WINDOW_WALLS} from './m16-memory-full-plan.js';

export function memoryFullKit(T,{root,mats,geo,inst,box,beam,light,mesh,sign,compact}){
 const technical=createTechnicalFloorKit(T,root,{low:compact});
 const owned=[],keep=r=>{owned.push(r);return r;};
 const B=(m,x,y,z,w,h,d)=>box(x,y,z,w,h,d,m);
 const pipe=(m,a,b,r)=>beam(a,b,r,m,'cyl');
 const mat=(name,color,roughness,metalness=0,more={})=>mats[name]=keep(new T.MeshStandardMaterial({color,roughness,metalness,...more}));
 const tones=[{id:'gab',name:'GABRIELLE',color:0x79cbff,paint:0x1d5d83,lamp:'memIce',screen:'memGab',screenText:'#d0edff'},
 {id:'car',name:'CARLA',color:0xff83be,paint:0x852b5d,lamp:'memRose',screen:'memCar',screenText:'#ffe1f2'}];
 for(const [name,v] of Object.entries(MEMORY_SEATS)){
  const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(v.p,3));g.setIndex(v.i);g.computeVertexNormals();geo['mem-'+name]=g;
 }
 geo.memDisc=keep(new T.CylinderGeometry(1,1,1,compact?30:42));
 const part=(name,m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>inst('mem-'+name,m,x,y,z,sx,sy,sz,rx,ry,rz);
 mat('memGraphite',0x373f46,.64,.59);
 mat('memRiser',0x626e76,.55,.49);
 mat('memAlu',0x958f91,.44,.54,{emissive:0x403941,emissiveIntensity:.23});
 mat('memSeat',0x929da4,.88,.025);mat('memSeatTrim',0x54616a,.87,.04);
 mat('memLeaf',0x3e5443,.93,0);mat('memLeafPale',0x506048,.93,0);
 mat('memRubber',0x22242a,.91,.05);
 mat('memIce',0xc7efff,.27,.11,{emissive:0x62c5ff,emissiveIntensity:2});
 mat('memRose',0xffceed,.31,.05,{emissive:0xff4aab,emissiveIntensity:1.75});
 mat('memWarm',0xc6b5a6,.51,.10,{emissive:0xffc395,emissiveIntensity:.93});
 mat('memSteelBlue',0x384c58,.57,.45);mat('memSteelPink',0x58384f,.61,.43);
 const pane=keep(new T.PlaneGeometry(1,1));
 const layered=(m,x,y,z,w,h,rx=0,ry=0)=>{
  const o=mesh(pane,m,x,y,z);o.rotation.set(rx,ry,0);o.scale.set(w,h,1);o.receiveShadow=true;return o;
 };
 function ctex(w,h,paint,linear=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);
  const t=keep(new T.CanvasTexture(c));if(!linear)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 }
 function dice(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;};}
 const floor=ctex(768,768,(c,w,h)=>{
  const d=dice(1604),a=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=(y*w+x)*4,v=81+12*Math.sin(x*.021+y*.009)+9*Math.sin(x*.087-y*.071)+16*(d()-.5)+7*Math.cos(y*.037+x*.024);
   a.data[k]=v*.87;a.data[k+1]=v*.96;a.data[k+2]=v*1.04;a.data[k+3]=255;
  }
  c.putImageData(a,0,0);
  for(let i=0;i<8;i++){
   const y=76+i*83+(i%3)*7;c.strokeStyle='#191f28a0';c.lineWidth=1.65;c.beginPath();c.moveTo(0,y);c.lineTo(w,y+9);c.stroke();
   for(let j=0;j<7;j++){
    const x=(j+1)*107-(i%3)*29;
    c.strokeStyle='#28313a78';c.beginPath();c.moveTo(x,y+x/w*9);c.lineTo(x+2,Math.min(h,y+83+x/w*9));c.stroke();
   }
  }
  for(let i=0;i<54;i++){
   const x=d()*w,y=d()*h,r=4+d()*48,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#2626329e');g.addColorStop(1,'#24304700');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
 });
 const rough=ctex(256,256,(c,w,h)=>{
  const d=dice(405);c.fillStyle='#b8b8b8';c.fillRect(0,0,w,h);
  for(let i=0;i<100;i++){
   const x=d()*w,y=d()*h,r=3+d()*29,g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,'#303030c4');g.addColorStop(.4,'#4343438a');g.addColorStop(1,'#4e4e4e00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
 },true);
 const wet=mat('memWet',0xb7c0c5,.72,.24,{map:floor,roughnessMap:rough});
 const tint=keep(new T.MeshPhysicalMaterial({color:0x84b7c8,metalness:.12,roughness:.22,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide}));
 const haze=tones.map((tone,i)=>{
  const tex=ctex(128,256,(g,w,h)=>{
   const d=dice(104+i),r=g.createRadialGradient(w/2,h*.33,3,w/2,h*.42,h*.55);
   r.addColorStop(0,i?'#fe75b136':'#67c7ff40');r.addColorStop(.39,i?'#fc5ba028':'#66c5ff28');r.addColorStop(1,'#06061300');g.fillStyle=r;g.fillRect(0,0,w,h);
   for(let k=0;k<120;k++){
    const x=d()*w,y=d()*h,c=Math.max(0,1-Math.abs(x-w*.5)/(w*.47))*Math.max(0,1-Math.abs(y-h*.42)/(h*.56));
    g.globalAlpha=c*.15;g.fillStyle=i?'#ffa3ce':'#a2e3ff';g.fillRect(x,y,1+d()*8,1+d()*4);
   }
  });
  return keep(new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.84,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2}));
 });
 const brand=ctex(384,384,(g,w,h)=>{
  g.translate(w/2,h/2);g.strokeStyle='#b23c742b';g.lineWidth=14;g.beginPath();g.ellipse(0,0,164,151,0,0,Math.PI*2);g.stroke();
  g.lineWidth=3;g.strokeStyle='#d57ca680';g.beginPath();g.ellipse(0,0,156,144,0,0,Math.PI*2);g.stroke();
  g.fillStyle='#b74b7562';
  for(const s of [-1,1]){
   g.beginPath();g.moveTo(5*s,29);g.lineTo(99*s,-66);g.lineTo(77*s,-15);g.lineTo(10*s,57);g.fill();
   g.beginPath();g.moveTo(8*s,59);g.lineTo(64*s,3);g.lineTo(49*s,41);g.lineTo(14*s,78);g.fill();
  }
  g.font='bold 15px monospace';g.textAlign='center';g.fillText('P I N K  /  M É M O I R E',0,108);
  const d=dice(394);g.globalCompositeOperation='destination-out';
  for(let i=0;i<1000;i++){g.globalAlpha=.13+d()*.57;g.fillRect((d()-.5)*w,(d()-.5)*h,1+d()*5,.5+d()*3);}
 });
 const stamp=keep(new T.MeshStandardMaterial({map:brand,transparent:true,roughness:.89,depthWrite:false}));
 const screens=tones.map((q,i)=>{
  const t=ctex(512,288,(g,w,h)=>{
   const d=dice(460+i),c=g.createLinearGradient(0,0,w,h);c.addColorStop(0,i?'#2a1025':'#0d2130');c.addColorStop(1,'#080e15');g.fillStyle=c;g.fillRect(0,0,w,h);
   g.strokeStyle=i?'#7b365e':'#24648a';g.lineWidth=2;g.strokeRect(7,7,w-14,h-14);g.globalAlpha=.3;
   for(let j=23;j<h;j+=8){g.beginPath();g.moveTo(20,j);g.lineTo(w-20,j);g.stroke();}
   g.globalAlpha=1;
   g.fillStyle=q.screenText;g.font='600 28px sans-serif';g.textAlign='center';g.fillText('MÉMOIRES',w/2,126);
   g.font='700 54px sans-serif';g.fillText(q.name,w/2,185);
   g.font='12px monospace';g.textAlign='left';g.fillText('PINK / ARCHIVE FAMILIALE',23,35);g.textAlign='right';g.fillText('CANAL '+(i+1),w-23,35);
   g.strokeStyle=q.screenText;g.globalAlpha=.58;g.beginPath();
   for(let j=0;j<73;j++){const x=28+j*6.28,y=234+Math.sin(j*.72)*(2+Math.exp(-((j-37)**2)/150)*12)*d();if(j===0)g.moveTo(x,y);else g.lineTo(x,y);}
   g.stroke();g.globalAlpha=1;
  });
  return keep(new T.MeshBasicMaterial({map:t}));
 });
 function cast(x,y,z,color,energy,range,priority=4.2){const l=light(x,y,z,color,energy,range);l.localPriority=priority;}
 function cable(points,matKey,r){
  const path=new T.CatmullRomCurve3(points.map(x=>new T.Vector3(...x)),false,'centripetal');
  const g=keep(new T.TubeGeometry(path,compact?11:20,r,compact?5:7,false));
  const o=mesh(g,mats[matKey],0,0,0);o.receiveShadow=true;return o;
 }
 function track(m,y,x,z,r,thickness,from,to){
  const steps=9;
  for(let j=0;j<steps;j++){
   const a=from+(to-from)*j/steps,b=from+(to-from)*(j+1)/steps;
   pipe(m,[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],thickness);
  }
 }
 function platform(a,theme,index){
  const {x,z,signZ,side}=a,Y=12;
  const L=theme.lamp,color=theme.color,shell=index?'memSteelPink':'memSteelBlue';
  // Wide load-bearing platform, with ramps visually and physically low enough for the walkable deck.
  inst('memDisc','memGraphite',x,Y+.103,z,2.77,.172,2.77);
  inst('memDisc','memAlu',x,Y+.205,z,2.71,.105,2.71);
  inst('memDisc',shell,x,Y+.265,z,2.61,.037,2.61);
  for(const a of [[.22,1.30],[1.84,2.88],[-2.63,-1.92],[-1.28,-.43]])track(L,Y+.198,x,z,2.719,.037,...a);
  for(let j=0;j<8;j++){
   const t=Math.PI*(j+.5)/4,xx=x+2.55*Math.cos(t),zz=z+2.55*Math.sin(t);
   inst('cyl','memGraphite',xx,Y+.300,zz,.049,.015,.049);
  }
  part('base','memGraphite',x,Y+.286,z);
  part('riser','memRiser',x,Y+.486,z+.02);
  part('seatPan','memSeat',x,Y+1.052,z+.232);
  part('leg','memSeat',x,Y+.946,z+.915,1,1,1,.28);
  part('back','memAlu',x,Y+1.527,z-.420,1,1,1,-.43);
  part('backPad','memSeat',x,Y+1.550,z-.343,1,1,1,-.43);
  part('head','memSeatTrim',x,Y+2.131,z-.650,1,1,1,-.43);
  for(const s of [-1,1]){
   const xx=x+s*.58;
   part('arm','memGraphite',xx,Y+1.300,z+.287);
   pipe('memAlu',[xx,Y+1.27,z+.42],[xx,Y+.905,z+.26],.043);
   pipe('memRiser',[xx,Y+.44,z-.36],[xx,Y+.96,z+.108],.038);
  }
  // Instrument pod beside the seat and an umbilical bundle supplying the overhead optics.
  const xx=x+side*1.35;
  part('console','memGraphite',xx,Y+.92,z+.21,1,1.49,1.6,-.19);
  part('console',shell,xx,Y+1.235,z+.394,1,.69,.38,-.55);
  const sm=layered(screens[index],xx,Y+1.381,z+.45,.62,.34,-.53);sm.rotation.y=side*.16;
  for(let j=0;j<3;j++)B(j===0?L:'memAlu',xx-.216+j*.15,Y+1.179,z+.529,.084,.03,.048);
  cable([[xx,Y+.56,z-.07],[xx,Y+.40,z-.20],[x+side*.81,Y+.33,z-.50],[x+side*.54,Y+.48,z-.67]],'memRubber',.038);
  const top=Y+3.45;
  part('visor','memGraphite',x,top,z-.134,1.07,1,1.07);
  part('visor','memAlu',x,top-.116,z-.044,1.03,.30,1);
  for(const j of [-1,0,1])B(L,x+j*.625,top-.189,z+.038,.475,.037,.27);
  const feedX=x+side*1.61,maxY=19.95;
  const footX=x+side*2.15;
  B('memGraphite',footX,12.25,z-.95,.70,.46,.74);
  B('memAlu',footX,12.486,z-.95,.73,.081,.76);
  // A second umbilical rises from its anchored cable foot, around the display edge and into the optics.
  for(const a of [-1,0,1]){
   const u=a*.104;
   cable([[footX+u,12.43,z-.95],[footX+side*.37+u,12.93,z-1.10],[footX+side*.35+u,14.33,z-1.24],[footX+side*.12+u,15.30,z-.83],[x+side*1.05+u,15.54,z-.32],[x+side*.59+u,15.49,z-.25]],a===0?'memAlu':'memRubber',a===0?.080:.067);
  }
  for(const h of [13.35,14.07])B('memGraphite',footX+side*.36,h,z-1.15,.42,.12,.233);
  for(const s of [-1,1])for(const t of [-1,1])inst('cyl','memGraphite',footX+s*.24,12.536,z-.95+t*.257,.04,.021,.04);
  for(const j of [-1,0,1]){
   const shift=j*.245;
   cable([[x+shift,top+.11,z-.26],[x+shift,top+.57,z-.60],[feedX+shift,top+.99,z-.92],[feedX+shift,maxY,z-1.11]],j===0?'memAlu':shell,j===0?.12:.103);
  }
  for(const y of [16.77,17.41,18.3,19.65])B('memGraphite',feedX,y,z-1.08,.88,.133,.28);
  B('memAlu',feedX,19.96,z-1.12,1.05,.34,.64);
  for(const t of [-1,1])pipe('memGraphite',[feedX+t*.335,20.05,z-1.09],[feedX+t*.335,21.98,z-1.09],.092);
  // Fixed display is bolted to a frame, behind the player's approach to the console.
  for(const s of [-1,1]){
   const px=x+s*1.73;
   B('memGraphite',px,Y+1.57,signZ,.18,3.14,.28);
   B('memAlu',px,Y+.123,signZ,.36,.19,.41);
  }
  B('memGraphite',x,Y+2.83,signZ,3.65,2.04,.23);
  B('memAlu',x,Y+2.83,signZ+.125,3.46,1.89,.054);
  layered(screens[index],x,Y+2.83,signZ+.161,3.34,1.77);
  B(L,x,Y+1.868,signZ+.13,3.15,.036,.059);
  // Point lighting follows real lenses. The ground accent is a broken damp sheen, not a second light in mid-air.
  cast(x,Y+3.155,z+.065,color,129,12,16);
  cast(x,Y+.50,z+1.76,color,19,7,5.8);
  layered(haze[index],x,Y+.074,z+1.97,5.68,6.52,-Math.PI/2);
 }
 function amberPractical(x,y,z,side=1,len=2.28){
  B('memGraphite',x,y,z,len+.22,.196,.25);B('memWarm',x,y-.047,z+side*.135,len,.055,.029);
  for(const s of [-1,1])B('memAlu',x+s*(len*.5-.045),y+.039,z+side*.07,.094,.204,.174);
  cast(x,y-.23,z+side*.30,0xffcbab,80,10,1.8);
 }
 function glassBand(x0,x1,y0,y1,z){
  const n=Math.max(2,Math.round((x1-x0)/2.1)),w=(x1-x0)/n,h=y1-y0;
  B('memGraphite',(x0+x1)/2,y0,z,x1-x0+.10,.162,.26);
  B('memGraphite',(x0+x1)/2,y1,z,x1-x0+.10,.166,.26);
  for(let i=0;i<=n;i++)B('memAlu',x0+i*w,(y0+y1)/2,z,i%3===0?.146:.083,h+.10,.18);
  for(let i=0;i<n;i++)layered(tint,x0+(i+.5)*w,(y0+y1)/2,z-.007,w-.081,h-.084);
 }
 function windowWall(p){
  if(!MEMORY_WINDOW_WALLS.includes(p.id))return false;
  const {x,z,w,d,y}=p;
  B('concrete',x,y+.51,z,w,1.02,d);B('concrete',x,y+9.56,z,w,.88,d);
  for(const s of [-1,1])B('concrete',x+s*(w/2-.543),y+5.09,z,1.088,8.15,d);
  const a=x-w/2+1.062,b=x+w/2-1.062;
  glassBand(a,b,13.07,16.36,z+.068);
  B('memGraphite',x,16.54,z,w,.416,.60);
  glassBand(a,b,16.75,21.14,z+.068);
  B('memAlu',x,13.031,z+.30,w-1.62,.092,.331);
  for(const s of [-1,0,1]){
   const u=x+s*(w*.34);
   B('memGraphite',u,17.4,z+.43,.127,1.51,.236);
   pipe('memAlu',[u,16.33,z+.46],[u,16.91,z+.81],.066);
  }
  return true;
 }
 function roofGlass(){
  // Upper panes follow the arch profile; the existing ground-level north access remains open.
  const floorY=22,z=-17.98,points=MEMORY_CROWN;
  const vert=[];
  for(let i=1;i<points.length;i++){
   const [x0,y0]=points[i-1],[x1,y1]=points[i];
   const q=[[x0,floorY,z],[x1,floorY,z],[x1,y1,z],[x0,y0,z]];
   for(const j of [0,1,2,0,2,3])vert.push(...q[j]);
   pipe('memGraphite',[x0,y0,z],[x1,y1,z],.101);
   if(y1>floorY+.04)B('memAlu',x1,(y1+floorY)/2,z,.135,y1-floorY,.17);
  }
  const g=keep(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(vert,3));g.computeVertexNormals();mesh(g,tint,0,0,0);
  glassBand(-49.94,-40.06,16.37,21.93,z);
  for(const y of [16.60,20.36,22.09])B('memGraphite',-45,y,z+.13,42.22,.19,.36);
  // A low beam rests on the original lintel; its edges are above the walking volume.
  B('memAlu',-45,16.45,z+.335,9.91,.123,.23);
  amberPractical(-45,16.53,z+.49,1,3.8);
  cast(-45,18.75,z+.92,0xb4d9e8,142,24,10.5);
  // Ivy sits on the exterior crown and clings to real mullions, leaving the passage clear.
  for(let branch=0;branch<7;branch++){
   const x=-52.6+branch*2.58, zz=z-.26-(branch%3)*.07, high=21.97+(branch%3)*.36, length=1.6+(branch%4)*.69;
   const d=dice(1014+branch*7);
   cable([[x,high+.19,zz],[x+.16,high-.35,zz],[x-.17,high-length*.63,zz],[x+.18,high-length,zz]],'memRubber',.035);
   for(let j=0;j<(compact?15:28);j++){
    const u=d(),v=(d()-.5)*(.31+(1-u)*.74),size=.038+d()*.095;
    inst('leaf',j%3?'memLeaf':'memLeafPale',x+v+.14*Math.sin(u*19+branch),high-u*length,zz-.095-d()*.18,size*1.18,size*.68,size*1.43,d()*2.2,0,d()*4.1);
   }
  }
 }
 function bearing(x){
  const i=Math.max(1,MEMORY_CROWN.findIndex(p=>p[0]>=x)),a=MEMORY_CROWN[i-1],b=MEMORY_CROWN[i];
  return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
 }
 function rearPiers(){
  // Twin elevated load-bearing cable trays share the original vault's structure.
  for(const bay of MEMORY_BAYS){
   const {x,z,side}=bay,cx=x+side*1.61,xx=x+side*4.12;
   B('memGraphite',cx,21.98,z-1.09,2.50,.205,.48);
   const roofY=bearing(cx)-.12;
   pipe('memAlu',[cx,21.965,z-1.09],[cx,roofY,z-1.09],.107);
   B('memGraphite',cx,roofY-.075,z-1.09,.529,.24,.63);
   B('concrete',xx,17.02,-15.92,.605,10.06,.87);
   B('memGraphite',xx,(22+bearing(xx))/2,-15.92,.29,bearing(xx)-22,.38);
   B('memGraphite',xx,12.25,-15.92,.88,.50,1.06);
   B('memGraphite',xx,21.80,-15.92,.95,.50,1.11);
   cable([[cx,22.02,z-1.08],[xx,22.08,z-2.20],[xx,22.09,-13.80],[xx,21.88,-15.82]],'memGraphite',.16);
  }
  for(const x of [-59.34,-51.8,-38.2,-30.66]){
   amberPractical(x,17.08,-17.33,1,2.75);
   for(const q of [-1,1])B('memGraphite',x+q*.69,17.24,-17.55,.09,.38,.48);
  }
 }
 // The low chest against each wall has clasps, split lid, corner guards and a tangible floor contact.
 function chest(x,z){
  B('memGraphite',x,12.244,z,1.54,.46,.86);
  B('memAlu',x,12.481,z,1.58,.135,.89);
  for(const j of [-1,1]){
   B('memAlu',x+j*.68,12.225,z,.16,.46,.902);
   B('memGraphite',x+j*.47,12.426,z+.454,.165,.20,.060);
   B('memRiser',x+j*.47,12.425,z+.494,.108,.142,.024);
  }
 }
 function wholeRoom(){
 technical.add('memory',{x:-45,z:0,w:44,d:36},{y:12.072,details:true,approach:false});
  layered(wet,-45,12.052,0,44,36,-Math.PI/2);
  layered(stamp,-45,12.075,2.55,7.8,7.8,-Math.PI/2);
  MEMORY_BAYS.forEach((v,i)=>platform(v,tones[i],i));
  roofGlass();rearPiers();
  for(const [x,z] of MEMORY_CHESTS)chest(x,z);
 }
 function connector(){
  for(const p of MEMORY_CONNECTOR)B('concrete',p.x,p.y+p.h/2,p.z,p.w,p.h,p.d);
  for(const side of [-1,1]){
   const x=-45+side*4.50;
   B('memGraphite',x,12.319,37,.14,.56,37.7);
   for(const h of [15.39,15.65])pipe('memAlu',[x,h,18.16],[x,h,55.84],.047);
   for(let j=0;j<7;j++){
    const z=20.15+j*5.56;
    B('memGraphite',x,14.18,z,.233,4.24,.281);
    B('memRiser',x,12.21,z,.39,.39,.497);
    if(j%2===0)B('memGraphite',x-side*.135,15.04,z+.91,.26,.56,.52);
   }
  }
  for(let j=0;j<7;j++){
   const z=20.15+j*5.56;
   B('memGraphite',-45,16.29,z,9.24,.30,.242);
   const name=j<2?(j?'memRose':'memIce'):j%2?'memWarm':'memIce';
   const xx=j<2?-45+(j?1.06:-1.06):-45;
   part('visor','memGraphite',xx,16.065,z+.29,.80,.52,.73);
   B(name,xx,15.935,z+.26,1.75,.034,.323);
   for(const p of [-1,1])pipe('memAlu',[xx+p*.67,16.15,z+.20],[xx+p*.67,16.445,z+.20],.04);
   cast(xx,15.76,z+.26,j<2?(j?0xff9bc5:0x9ed6fa):0xd8ddec,j<2?72:68,11,4.7);
  }
 }
 // Signals remain driven by the original recordings. The old holographic effect is replaced
 // by a small, powered confirmation strip inside each real display.
 const active=new Map(tones.map(t=>[t.id,false])),traceLights=[];
 for(const a of MEMORY_BAYS){
  const i=a.id==='gab'?0:1, z=a.signZ+.169;
  const m=keep(new T.MeshBasicMaterial({color:tones[i].color,transparent:true,opacity:.27}));
  const signal=layered(m,a.x,13.91,z,3.05,.021);traceLights.push({m,signal,id:a.id});
 }
 function setDone(id,v){if(active.has(id))active.set(id,!!v);}
 function update(t){for(const o of traceLights)o.m.opacity=active.get(o.id)?.81:.31+.08*Math.sin(t*2.35+(o.id==='gab'?0:.55));}
 return {windowWall,wholeRoom,connector,setDone,update,stats:()=>({screens:2,active:[...active.values()].filter(Boolean).length}),dispose(){technical.dispose();for(const item of owned)item.dispose();}};
}
