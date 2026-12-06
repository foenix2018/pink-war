import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {metricUvs} from './m19bis-front-materials.js';
import {createCompanionModel} from './companion-model.js';
import {DATA_Y,DATA_Z,DATA_CORE,DATA_RACKS,DATA_WALLS,DATA_BRIDGE,DATA_FLOOR,DATA_CONTROL,DATA_END} from './m19bis-data-plan.js';

const tau=Math.PI*2;
const rand=i=>{const n=Math.sin(282.19+i*70.87)*62791.88;return n-Math.floor(n);};
function chart(T,kind,pink=true){
 const cv=document.createElement('canvas');cv.width=512;cv.height=256;
 const c=cv.getContext('2d');c.fillStyle=pink?'rgba(26,11,45,.69)':'rgba(15,35,52,.84)';c.fillRect(0,0,512,256);
 c.strokeStyle=pink?'#ad76bf':'#42a8d1';c.lineWidth=1.5;
 c.beginPath();c.moveTo(10,8);c.lineTo(495,8);c.lineTo(504,19);c.lineTo(504,233);c.lineTo(488,247);c.lineTo(10,247);c.closePath();c.stroke();
 c.fillStyle=pink?'#f0a9d8':'#a1ebff';c.font='bold 23px monospace';c.fillText(kind,24,46);
 c.font='13px monospace';c.fillText('PINK WARS / ORDRE • SUBSTRAT DE DONNÉES',25,71);
 c.strokeStyle=pink?'rgba(237,124,206,.46)':'rgba(163,218,250,.48)';
 for(let i=0;i<6;i++){c.beginPath();c.moveTo(29,102+i*21);c.lineTo(481,102+i*21);c.stroke();}
 for(let i=0;i<22;i++){
  const h=12+rand(i*3+13)*100,x=33+20.4*i;
  const g=c.createLinearGradient(0,226,0,226-h);g.addColorStop(0,'rgba(239,82,190,.11)');g.addColorStop(1,pink?'rgba(246,149,224,.78)':'rgba(114,221,255,.82)');
  c.fillStyle=g;c.fillRect(x,226-h,13,h);
 }
 c.strokeStyle=pink?'#ffc9f0':'#bdeeff';c.beginPath();
 for(let i=0;i<28;i++){const x=28+i*16.5,y=169+Math.sin(.44*i+rand(i)*2.1)*34+(rand(i*7)-.5)*25;if(i)c.lineTo(x,y);else c.moveTo(x,y);}
 c.stroke();
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t;
}
function hazeMap(T){
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const c=cv.getContext('2d');c.globalCompositeOperation='lighter';
 for(let i=0;i<27;i++){
  const x=27+rand(i*4)*74,y=34+rand(i*4+1)*62,r=8+rand(i*4+3)*21,g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,255,255,.082)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 return new T.CanvasTexture(cv);
}
export function buildDataCathedral(T,scene,M,surfaces,{low=false}={}){
 const group=new T.Group();group.name='19 bis / 08 La Cathédrale numérique';group.visible=false;scene.add(group);
 const roof=new T.Group();roof.name='08 / toiture pour coupe';group.add(roof);
 const rose=new T.MeshBasicMaterial({color:0xf461bc,toneMapped:false});
 const blue=new T.MeshBasicMaterial({color:0x7ad8fc,toneMapped:false});
 const white=new T.MeshBasicMaterial({color:0xffe6fc,toneMapped:false});
 const wet=new T.MeshPhysicalMaterial({color:0x3d4154,metalness:.43,roughness:.36,clearcoat:.77,clearcoatRoughness:.29});
 const cloth=new T.MeshStandardMaterial({color:0x69334f,roughness:.81,side:T.DoubleSide});
 const mats={...M,steel:surfaces.plate,coal:surfaces.burnt,concrete:surfaces.bunker,rose,blue,white,wet,cloth};
 const scales={steel:3.74,coal:3.13,concrete:5.7};
 let batch=new Assembly();
 const add=(g,key,t)=>{if(scales[key]){const u=metricUvs(g,t,scales[key]);batch.add(u,mats[key],null,false);u.dispose();}else batch.add(g,mats[key],t,false);g.dispose();};
 const box=(key,p,dim,r=0,c=.08)=>add(Math.min(...dim)<.12?new T.BoxGeometry(...dim):bevelBox(...dim,c,1),key,matrix(p,[0,r,0]));
 const rod=(key,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?6:9),key);
 const ring=(key,r,t,x,y,z,rot=[-Math.PI/2,0,0])=>add(new T.TorusGeometry(r,t,low?5:7,low?30:44),key,matrix([x,y,z],rot));
 const y=DATA_Y,z=DATA_Z,cx=DATA_CORE.x;
 // Passerelle at the exact elevation of the high lift landing.
 box('coal',[DATA_BRIDGE.x,y-.21,z],[DATA_BRIDGE.hx*2-.06,.42,DATA_BRIDGE.hz*2-.09],0,.092);
 for(let i=0;i<12;i++){
  const x=DATA_BRIDGE.x+(i-5.50)*.828;
  box('steel',[x,y-.015,z],[.79,.059,5.25],0,0);
  if(i%3===0)for(const d of [-1,1])box('blue',[x,y+.016,z+d*2.39],[.26,.021,.073],0,0);
 }
 for(const s of [-1,1]){
  const rz=z+s*2.67;
  for(const h of [.46,1.08])rod('steel',[65.65,y+h,rz],[75.25,y+h,rz],h>1?.049:.036);
  for(let n=0;n<6;n++)rod('iron',[65.65+n*1.90,y+.03,rz],[65.65+n*1.90,y+1.12,rz],.047);
 }
 const floor=DATA_FLOOR;
 box('coal',[floor.x,y-.20,z],[floor.hx*2,.40,floor.hz*2],0,.19);
 for(let j=0;j<20;j++)for(let i=0;i<13;i++){
  const x=floor.x-floor.hx+1.54+j*3.026,zz=z-floor.hz+1.50+i*3.014;
  box((i+j)%5?'steel':'wet',[x,y-.014,zz],[2.98,.045,2.964],0,0);
 }
 for(const s of [-1,1]){
  for(let i=0;i<16;i++){
   const x=76.7+i*3.52;
   box('coal',[x,y+.015,z+s*4.85],[3.17,.029,.81],0,0);
   box(i%2?'rose':'blue',[x,y+.036,z+s*5.16],[1.22,.024,.115],0,0);
  }
  rod('steel',[76.1,y-.30,z+s*9.56],[133.6,y-.30,z+s*9.56],.16);
 }
 // Faceted nave and side catwalks. Recessed walls alternate in depth.
 for(const p of DATA_WALLS)box('concrete',[p.x,y+p.h*.5,p.z],[p.w,p.h,p.d],0,.23);
 for(const q of [-1,1]){
  for(let i=0;i<8;i++){
   const x=77.0+i*8.01,zz=z+q*18.62;
   box('coal',[x,y+11.8,zz],[1.64,23.2,2.25],0,.19);
   rod('steel',[x,y+.33,zz-q*.22],[x-.34,y+19.89,zz-q*.71],.29,.21);
   rod('blue',[x-.27,y+13.3,zz-q*1.23],[x-.28,y+19.35,zz-q*1.23],.080);
   if(i%2===0)rod('rose',[x+.26,y+1.18,zz-q*1.19],[x+.26,y+8.21,zz-q*1.23],.075);
   if(i<7){
    const c=x+4,center=z+q*17.98;
    box('coal',[c,y+11.42,center],[7.41,.63,2.76],0,.14);
    rod('steel',[x+.29,y+12.61,center-q*1.39],[x+7.82,y+12.61,center-q*1.39],.051);
    for(let n=0;n<4;n++)rod('iron',[x+.41+n*2.39,y+11.58,center-q*1.39],[x+.41+n*2.39,y+12.64,center-q*1.39],.047);
   }
  }
 }
 const arched=[[-17.85,13.7],[-14.28,19.1],[-8.9,22.0],[8.9,22.0],[14.28,19.1],[17.85,13.7]];
 for(const [j,x] of [74.6,81.4,90.2,99.9,110.5,121.2,131.7].entries()){
  for(let i=1;i<arched.length;i++){
   const a=[x,y+arched[i-1][1],z+arched[i-1][0]],b=[x,y+arched[i][1],z+arched[i][0]];
   rod('steel',a,b,j%2?.23:.33);
   rod('coal',[a[0]+.37,a[1]+.59,a[2]],[b[0]+.37,b[1]+.59,b[2]],.27);
   if(i===2||i===4)rod(j%2?'blue':'rose',[a[0]-.08,a[1]-.12,a[2]],[b[0]-.08,b[1]-.12,b[2]],.051);
  }
 }
 // The back wall is a layered technical elevation rather than a blank box.
 for(let i=0;i<11;i++){
  if(i===5)continue;
  const zz=z+(i-5)*3.49,x=134.62,top=y+18.19+Math.sin(i*.72)*1.45;
  box('coal',[x,(y+top)*.5,zz],[1.14,top-y,2.77],0,.21);
  rod('steel',[x-1.11,y+.52,zz-1.19],[x-.63,top,zz-1.16],.19,.13);
  rod('steel',[x-1.13,y+.48,zz+1.18],[x-.65,top-.11,zz+1.17],.19,.13);
  for(let n=0;n<5;n++){
   const h=y+4.4+n*2.88;
   box('steel',[x-.65,h,zz],[.22,.31,2.70],0,.04);
   if((n+i)%3!==0)box(i%2?'rose':'blue',[x-.79,h-.29,zz],[.025,.082,1.34+.42*rand(n+i*17)],0,0);
  }
  rod(i%3?'blue':'rose',[x-.81,y+3.26,zz+.63],[x-.79,top-1.70,zz+.61],.04);
 }
 box('steel',[135.5,y+5.25,z],[1.30,.64,5.63],0,.09);
 box('blue',[134.8,y+5.14,z],[.08,.087,3.55],0,0);
 // Tiered server rows with vent recesses, cable loops and paired cold indicators.
 for(const [i,p] of DATA_RACKS.entries()){
  const {x,z:zz,w,d,h,side}=p,fac=zz-side*d*.51;
  box('coal',[x,y+h*.49,zz],[w,h,d],0,.23);
  box('steel',[x,y+h-.29,zz],[w+.28,.62,d+.23],0,.18);
  const bayW=(w-.45)/2;
  for(const q of [-1,1]){
   const xx=x+q*bayW*.50;
   box('dark',[xx,y+h*.43,fac],[bayW-.18,h*.79,.28],0,.105);
   for(let j=0;j<12;j++){
    const yy=y+.48+j*(h-.93)/12;
    box(j%4?'steel':'iron',[xx,yy,fac-side*.21],[bayW-.25,.26,.125],0,.04);
    box((j+i)%7?'blue':'rose',[xx+q*.18,yy+.065,fac-side*.29],[.43,.055,.049],0,0);
    if(j%3===0)box('blue',[xx-q*.32,yy-.026,fac-side*.29],[.071,.074,.035],0,0);
   }
   rod('iron',[x+q*w*.43,y+.36,fac-side*.28],[x+q*w*.43,y+h-.26,fac-side*.28],.059);
  }
  for(let k=0;k<3;k++){
   const pz=zz+side*(.45+.32*k);
   rod('coal',[x-.70,y+h-.08,pz],[x-.65,y+h+1.22,pz],.074);
   rod('coal',[x-.65,y+h+1.22,pz],[x+2.35,y+h+2.20,pz+side*.73],.074);
  }
 }
 // The central octagonal plinth and doubled magenta ring suspend the main data crystal.
 const coreStages=[[y+.38,5.5],[y+1.08,5.02],[y+1.94,4.59],[y+2.82,4.34],[y+3.46,4.10]];
 for(const [i,[cy,r]] of coreStages.entries()){
  rod(i%2?'steel':'coal',[cx,cy-.46,z],[cx,cy+.43,z],r,r*.94);
  if(i%2===0)ring('rose',r*.92,.094,cx,cy+.20,z);
 }
 for(let i=0;i<10;i++){
  const a=i/10*tau,c=Math.cos(a),q=Math.sin(a);
  rod('steel',[cx+4.03*c,y+2.74,z+4.03*q],[cx+3.48*c,y+7.22,z+3.48*q],.293,.198);
  rod(i%2?'rose':'blue',[cx+4.11*c,y+3.08,z+4.11*q],[cx+3.59*c,y+7.08,z+3.59*q],.071);
 }
 for(const [j,[cy,r]] of [[y+9.09,4.38],[y+18.28,7.36],[y+19.10,7.54]].entries()){
  ring('steel',r,.25,cx,cy,z);ring('rose',r-.12,.093,cx,cy-.12,z);ring('iron',r+.46,.12,cx,cy+.43,z);
  for(let n=0;n<12;n++){
   const a=n/12*tau,c=Math.cos(a),s=Math.sin(a);
   rod('steel',[cx+c*(r+.37),cy-.26,z+s*(r+.37)],[cx+c*(r-.41),cy+.77,z+s*(r-.41)],.094);
   if(j===1&&n%3===0)rod('coal',[cx+c*r,cy+.14,z+s*r],[cx+c*(r+1.67),y+22.1,z+s*(r+1.67)],.244);
  }
 }
 const beam=new T.Mesh(new T.CylinderGeometry(.24,.38,16.0,12,1,true),new T.MeshBasicMaterial({color:0xf589ce,transparent:true,opacity:.57,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false}));
 beam.position.set(cx,y+11.65,z);group.add(beam);
 // Monoliths in different dimensions hang as volumetric geometry, not billboards.
 const jewels=[],profiles=[[cx,y+13.48,z,4.40,6.65,4.22],[cx-4.9,y+13.16,z-5.82,1.10,3.98,1.10],[cx+4.6,y+12.07,z+5.88,1.25,4.54,1.10],[cx+4.34,y+13.65,z-5.82,1.23,4.35,1.09],[cx-4.7,y+11.62,z+6.34,1.22,4.65,1.15]];
 for(const [i,[x,yy,zz,w,h,d]] of profiles.entries()){
  const r=new T.Group();r.position.set(x,yy,zz);group.add(r);
  const g=bevelBox(w,h,d,.16,1),cm=new T.MeshBasicMaterial({color:i%2?0x897ef4:0xee76cb,transparent:true,opacity:.28,depthWrite:false,toneMapped:false,side:T.DoubleSide});
  r.add(new T.Mesh(g,cm));r.add(new T.LineSegments(new T.EdgesGeometry(g,32),new T.LineBasicMaterial({color:i%2?0x9bdcfd:0xffb7e5,transparent:true,opacity:.88,toneMapped:false})));
  const inner=new T.Mesh(new T.OctahedronGeometry((i?1.15:2.33),0),new T.MeshBasicMaterial({color:i%2?0x99a3fd:0xfa9cda,transparent:true,opacity:.56,depthWrite:false,wireframe:true,toneMapped:false}));
  inner.scale.y=i?1.28:1.55;r.add(inner);jewels.push({r,base:yy,i,inner});
 }
 // Screens are real planar displays anchored to their supports in the room.
 const displays=[];
 for(const [i,[x,zz,h,w,dh,title,pink]] of [
  [91.0,z-11.8,y+7.21,7.6,3.68,'CARTE / FLUX HELIX',true],
  [111.7,z+11.8,y+8.70,8.6,4.6,'ORDRE / NŒUDS ACTIFS',true],
  [120.0,z-11.35,y+7.25,8.1,4.12,'AEGIS / JOURNAL TECHNIQUE',false],
  [83.7,z+8.85,y+4.75,5.90,2.50,'ARCHIVES / ACCÈS LOCAL',false],
  [99.2,z+9.70,y+2.50,5.55,2.20,'CONVERGENCE / TÉLÉMÉTRIE',true],
  [124.5,z+8.73,y+3.65,5.65,2.24,'ATELIER / LIAISON',false]
 ].entries()){
  const mat=new T.MeshBasicMaterial({map:chart(T,title,pink),side:T.DoubleSide,transparent:true,opacity:.73,depthWrite:false,toneMapped:false});
  const m=new T.Mesh(new T.PlaneGeometry(w,dh),mat);m.position.set(x,h,zz);m.rotation.y=Math.PI/2+(zz>z?.38:-.38);group.add(m);displays.push(m);
  rod('steel',[x,h-dh*.62,zz-w*.48],[x,h-dh*.62,zz+w*.48],.098);
  rod('iron',[x+.12,h-dh*.64,zz],[x+.36,y+.35,zz+(zz>z?2.36:-2.36)],.126);
 }
 // Terminal faces use world-space planes, with the original companion models
 // approaching the archive only when the physical console is used.
 for(const [i,p] of [DATA_CONTROL,DATA_END].entries()){
  const zz=z+(i?1.54:1.66);
  box('coal',[p.x,y+.55,zz],[.70,1.17,.69],Math.PI*.5,.13);
  box('steel',[p.x,y+1.15,zz],[.98,.27,.68],Math.PI*.5,.08);
  const m=new T.Mesh(new T.PlaneGeometry(.74,.37),new T.MeshBasicMaterial({map:chart(T,i?'ATELIER 09':'ARCHIVES 08',false),toneMapped:false,side:T.DoubleSide}));
  m.position.set(p.x-.24,y+1.31,zz);m.rotation.set(0,-Math.PI/2,0);group.add(m);
 }
 const count=(batch.build(group),batch.meshes.length);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 batch=new Assembly();
 for(let i=0;i<8;i++){const x=77.2+i*7.58;box('coal',[x,y+23.06,z],[7.53,.61,39.65],0,.20);box('steel',[x,y+22.61,z],[5.98,.29,39.51],0,.18);}
 batch.build(roof);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 const companions=[true,false].map((s,i)=>{
  const r=new T.Group();r.name=s?'GAB-1 / accès données':'CAR-14 / accès données';r.scale.setScalar(1.48);group.add(r);
  const m=createCompanionModel(T,r,s);return {r,m,i};
 });
 const haze=hazeMap(T),fog=[];
 for(let i=0;i<(low?9:17);i++){
  const x=90+rand(i*4)*37,zz=z+(rand(i*4+1)-.5)*32;
  const s=new T.Sprite(new T.SpriteMaterial({map:haze,color:i%3===0?0xda95bd:0xafb6cf,transparent:true,opacity:.49,depthWrite:false}));
  group.add(s);fog.push({x,z:zz,s,phase:rand(i)*tau});
 }
 const light=new T.PointLight(0xff478f,61,24,1.53);light.position.set(cx,y+7.86,z);group.add(light);
 if(!low){const fill=new T.PointLight(0x53a7eb,35,20,1.65);fill.position.set(cx+4,y+12,z+8);group.add(fill);}
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {stats:()=>({sourceConcept:8,racks:DATA_RACKS.length,monoliths:jewels.length,displays:displays.length,companions:companions.length,batches:count}),update(time,state,{near=true,cutaway=false}={}){
  group.visible=near;roof.visible=!cutaway;if(!near)return;
  const t=reduced?.matches?1:time,p=state.position;
  beam.material.opacity=.45+.138*Math.sin(t*1.5)+p*.18;
  for(const j of jewels){j.r.rotation.y=t*(.22+j.i*.032);j.r.position.y=j.base+.23*Math.sin(t*.43+j.i);j.inner.rotation.set(t*.29,-t*.47,t*.28);}
  for(const [i,m] of displays.entries())m.material.opacity=.59+.11*Math.sin(t*.61+i*1.45)+.20*p;
  for(const q of companions){
   q.r.visible=state.active;q.r.position.set(DATA_CONTROL.x+.39+q.i*.73,y+1.90+Math.sin(t*1.70+q.i)*.15,z+(q.i?-.85:2.50));
   q.r.rotation.y=-Math.PI*.5+.15*Math.sin(t*.8);q.m.update(.025,{pulse:p});
  }
  for(const e of fog){const v=.5+.5*Math.sin(t*.39+e.phase);e.s.position.set(e.x+v*1.23,y+.47+v*1.07,e.z+v*1.15);e.s.scale.set(6.6+v*3.5,2.8+v*1.5,1);e.s.material.opacity=.46*v;}
 }};
}
