import {ARCHIVE_DESK,attachArchiveFurniture,archiveDiagnosticFace,makeArchiveSchematic} from './m21-archive-decor.js?v=1';
import {SPIRAL,M21_TOP_DOOR,m21SpiralHeights,m21SpiralFloor,m21SpiralRoof,nearSpiralDeck,renderM21Spiral} from './m21-spiral.js?v=platelage-1';
/** M21 Secteur Zéro V2: industrial core, walkable iron ring, side rooms. +Z progression. */
export const M21_HUB_STATIONS=Object.freeze({
 power:Object.freeze({x:-20.15,z:43}), relay:Object.freeze({x:20.15,z:49}), archive:Object.freeze({x:0,z:68})
});
export const M21_HUB_DOORS=Object.freeze({
 energy:Object.freeze({x:-14,z:43,side:'x',width:3.72,height:3.32}),
 sync:Object.freeze({x:14,z:49,side:'x',width:3.72,height:3.32}),
 archive:Object.freeze({x:0,z:61,side:'z',width:4.04,height:3.50}),
 service:Object.freeze({x:-11,z:35.42,side:'z',width:2.16,height:2.31,style:'gate'}),
 egress:M21_TOP_DOOR
});
export const M21_HUB_BOUNDS=Object.freeze({minX:-23,maxX:23,minZ:32,maxZ:72});
const DY=2.05, ZA=41, ZB=51.15, L=4.25;
export const M21_SERVICE_DECK=Object.freeze({
 x1:-12.25,x2:-9.75,z1:35.3,z2:51.1,level:3.65,viewX:-6.95,viewZ:55.8,
});
export const M21_HUB_PLATFORMS=Object.freeze([
 {x1:-6.55,x2:-3.35,z1:ZA,z2:ZB}, {x1:3.35,x2:6.55,z1:ZA,z2:ZB},
 {x1:-3.35,x2:3.35,z1:ZA,z2:42.85}, {x1:-3.35,x2:3.35,z1:49.30,z2:ZB},
 ...[-1,1].flatMap(s=>[
  {x1:s*4.95-1.22,x2:s*4.95+1.22,z1:ZA-L,z2:ZA,ramp:'south'},
  {x1:s*4.95-1.22,x2:s*4.95+1.22,z1:ZB,z2:ZB+L,ramp:'north'}]),
 {x1:M21_SERVICE_DECK.x1,x2:M21_SERVICE_DECK.x2,z1:M21_SERVICE_DECK.z1,z2:M21_SERVICE_DECK.z2,ramp:'service',level:M21_SERVICE_DECK.level},
 {x1:M21_SERVICE_DECK.x1,x2:M21_SERVICE_DECK.viewX,z1:M21_SERVICE_DECK.z2,z2:M21_SERVICE_DECK.viewZ,level:M21_SERVICE_DECK.level},
].map(Object.freeze));
const inside=(d,x,z)=>x>=d.x1&&x<=d.x2&&z>=d.z1&&z<=d.z2;
const plane=(d,z)=>d.ramp==='service'?d.level*(z-d.z1)/(d.z2-d.z1):d.ramp==='south'?DY*(z-d.z1)/L:d.ramp==='north'?DY*(d.z2-z)/L:d.level??DY;
export function m21HubFloor(x,z,ground=0,elevation=0){
 let y=ground;
 for(const d of M21_HUB_PLATFORMS)if(inside(d,x,z)){
  const top=plane(d,z);if(elevation>=top-.53)y=Math.max(y,top);
 }
 return Math.max(y,m21SpiralFloor(x,z,elevation));
}
export function m21HubHeights(x,z){
 return [...new Set([...M21_HUB_PLATFORMS.filter(d=>inside(d,x,z)).map(d=>plane(d,z)),...m21SpiralHeights(x,z)])].sort((a,b)=>a-b);
}
/** Level-local guard for ordinary footsteps on the balcony and wall deck. */
export function m21HubCanWalk(x,z,p,caveFloor){
 if(!p?.grounded||p.elevation<3.22||p.z<34.9||p.z>61.24||Math.abs(p.x)>14)return true;
 const reachable=y=>y>=p.elevation-.29&&y<=p.elevation+.42;
 if(m21HubHeights(x,z).some(reachable))return true;
 const cave=caveFloor?.(x,z);return cave!=null&&reachable(cave);
}
export function m21HubRoof(x,z,elevation=0,otherwise=SPIRAL.roof){
 let ceiling=otherwise;
 for(const d of M21_HUB_PLATFORMS)if(inside(d,x,z)){
  const underside=plane(d,z)-.23;
  // Absolute height of slab underside; ignore if the current feet are on it.
  if(underside>=elevation+.70)ceiling=Math.min(ceiling,underside);
 }
 return m21SpiralRoof(x,z,elevation,ceiling);
}
export const M21_SERVICE_SENSOR=Object.freeze({
 x1:-12.25,x2:-9.75,z1:51.16,z2:53.4,y:3.65,
});
export const upperServiceDetected=(p,open)=>Boolean(open&&p&&(p.elevation??0)>=M21_SERVICE_SENSOR.y-.18&&(p.elevation??0)<=M21_SERVICE_SENSOR.y+1.1&&inside(M21_SERVICE_SENSOR,p.x,p.z));
export const serviceAmbushCanWalk=(x,z)=>!(z>=34.98&&z<=51.15&&x>=-12.5&&x<=-9.49);
const P=Math.PI;
function prng(i){let x=(i|0)^0x4abce124;x=Math.imul(x^(x>>>16),73244475);return ((x^(x>>>13))>>>0)/4294967296;}
function noiseMap(T,kind){
 const n=128,a=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,p=i*4;
  const halo=Math.sin(x*.073+y*.091+Math.sin(y*.048)*2.1)*.52+Math.sin(x*.161-y*.123)*.31;
  const line=kind==='alloy'?prng(y*8031)*18:kind==='concrete'?prng((x>>2)+31*(y>>2))*11:prng(y*2951)*9;
  const scrub=(x+y*17)%47===0?22:0;
  let l=204+line+17*halo+25*(prng(i*1933)-.47)-scrub;
  if(kind==='tread')l+=((x+y)%23<4&&((x-y+256)%43<18))?24:-11;
  a[p]=l;a[p+1]=l;a[p+2]=l;a[p+3]=255;
 }
 const m=new T.DataTexture(a,n,n);
 m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.LinearFilter;
 m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;
 return m;
}
function makePanels(T,data){
 if(typeof document==='undefined')return null;
 const n=1024,c=document.createElement('canvas');c.width=n;c.height=n;const ctx=c.getContext('2d');
 for(const [i,l] of data.entries()){
  const X=(i%2)*512,Y=(i>>1)*128;
  ctx.fillStyle=l.hot?'#1c1c1c':'#181818';ctx.fillRect(X+3,Y+3,506,122);
  ctx.strokeStyle=l.hot?'#919191':'#7b7b7b';ctx.lineWidth=2;ctx.strokeRect(X+12,Y+12,488,104);
  ctx.fillStyle=l.hot?'#e2e2e2':'#c4c4c4';ctx.font='bold 30px monospace';ctx.fillText(l.title,X+28,Y+56,453);
  ctx.fillStyle=l.hot?'#eeeeee':'#a0a0a0';ctx.font='17px monospace';ctx.fillText(l.caption,X+28,Y+89,452);
  ctx.fillStyle=l.hot?'#b7b7b7':'#777777';ctx.fillRect(X+29,Y+101,75,3);
  for(let k=0;k<11;k++){
   const h=7+22*prng(k*5571+i*271);
   ctx.fillRect(X+379+8*k,Y+95-h,3,h);
  }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 function geo(list){
  if(!list.length)return null;
  const pos=[],uv=[],idx=[];
  for(const {i,x,y,z,w,h,ang} of list){
   const f=pos.length/3,co=Math.cos(ang),si=Math.sin(ang);
   for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])pos.push(x+a*w*co,y+b*h,z-a*w*si);
   const xl=(i%2)*.5+.003,xr=xl+.494,yt=1-(i>>1)*.125-.004,yb=yt-.117;
   uv.push(xl,yb,xr,yb,xr,yt,xl,yt);idx.push(f,f+1,f+2,f,f+2,f+3);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const passive=new T.MeshStandardMaterial({map,roughness:.79,metalness:.1});
 const active=new T.MeshBasicMaterial({map,side:T.FrontSide,color:0xffffff});
 return {geo,passive,active};
}
// `decor:false` : portes, planchers, obstacles et poste d'archives seulement ; le décor visible vient alors de Blender (m21-decor.js).
export function buildSablesHub(T,scene,{low=false,decor=true}={}){
 const group=new T.Group();group.name='M21 · Salle du cœur industriel';scene.add(group);
 const [groundMap,alloyMap,rockMap]=['tread','alloy','concrete'].map(k=>decor?noiseMap(T,k):null);
 const std=(name,c,r=.76,m=.1,map=alloyMap)=>new T.MeshStandardMaterial({name,color:c,roughness:r,metalness:m,map});
 const rusty=std('Garde-corps chrome brossé',0x797979,.58,.61),steel=std('Acier gris chrome',0xa0a0a0,.50,.66),frame=std('Fer gris grenaillé',0x747474,.61,.52),dark=std('Profilés acier noir',0x282828,.67,.40);
 const joint=std('Joints / creux',0x252525,.94,.18),grate=std('Acier strié des passerelles',0x575757,.81,.44,groundMap);
 const floor=std('Sol composite usé',0x7d7d7d,.78,.26,groundMap),base=std('Béton coffré graphite',0x555555,.92,.035,rockMap);
 const bulk=std('Panneaux composite graphite',0x474747,.81,.24),tan=std('Inserts acier chrome',0x8e8e8e,.49,.59);
 const copper=std('Tubes chrome gris brossé',0x919191,.48,.67),steelDark=std('Acier gris de cuve',0x595959,.58,.55);
 const black=std('Baffles et conduits',0x212121,.8,.24),meshScreen=std('Verre fumé de cuve',0x353535,.39,.45);
 const makeGlow=(name,color)=>new T.MeshBasicMaterial({name,color});
 const ember=makeGlow('Repère LED blanc feutré',0xa6a6a6),cold=makeGlow('Témoin LED blanc',0xd1d1d1),pink=makeGlow('Anneau néon blanc',0xeeeeee),plasma=makeGlow('Arc blanc feutré',0xb6b6b6), alarmLED=makeGlow('Alarme de palier',0xff503e);
 const Q=new T.BoxGeometry(1,1,1),Cy=new T.CylinderGeometry(1,1,1,low?10:17),
       Ring=new T.TorusGeometry(1,.048,low?5:7,low?24:42);
 const Diagnostics=archiveDiagnosticFace(T);
 const gtypes=[Q,Cy,Ring,Diagnostics], mt=[steel,frame,dark,joint,grate,floor,base,bulk,tan,copper,steelDark,black,meshScreen,ember,cold,pink,rusty,plasma,alarmLED];
 const batches=new Map(),switched={power:[],relay:[],archive:[],broadcast:[],alarm:[]},solids=[],labels=[[],[],[],[]],doorState={};
 const temp=new T.Object3D(),yn=new T.Vector3(0,1,0),shift=new T.Vector3(),a0=new T.Vector3(),b0=new T.Vector3(), color=new T.Color();
 let serviceBatch=false;
 function zone(x,z){if(serviceBatch)return '05 / Galerie technique haute';return x<-13?'02 / Énergie':x>13?'03 / Radio':z>61?'04 / Archives':'01 / Salle du cœur';}
 function push(m,g,x,y,z,w,h,d,rx=0,ry=0,rz=0,tone=0,gate=''){
  if(!decor)return;
  const where=zone(x,z),key=[where,mt.indexOf(m),gtypes.indexOf(g),gate].join(':');
  if(!batches.has(key))batches.set(key,{m,g,gate,where,entries:[]});
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix();
  batches.get(key).entries.push([temp.matrix.clone(),tone]);
 }
 function solid(x,z,w,d,height,baseY=0){solids.push({x,z,hx:w*.5,hz:d*.5,baseY,height});}
 function box(m,x,y,z,w,h,d,{tone=0,rx=0,ry=0,rz=0,gate='',wall=false}={}){
  push(m,Q,x,y,z,w,h,d,rx,ry,rz,tone,gate);
  if(wall)solid(x,z,w,d,h,Math.max(0,y-h*.5));
 }
 function tube(m,a,b,r,gate=''){
  a0.set(...a);b0.set(...b);shift.subVectors(b0,a0);
  const mid=a0.clone().lerp(b0,.5),len=shift.length();if(len<.001)return;
  temp.quaternion.setFromUnitVectors(yn,shift.normalize());
  push(m,Cy,mid.x,mid.y,mid.z,r,len,r,temp.rotation.x,temp.rotation.y,temp.rotation.z,0,gate);
 }
 function torus(m,x,y,z,r,gate=''){push(m,Ring,x,y,z,r,r,r,P*.5,0,0,0,gate);}
 function sign(i,x,y,z,w,h,ang=P,gate=''){
  labels[gate==='power'?1:gate==='relay'?2:gate==='archive'?3:0].push({i,x,y,z,w,h,ang});
 }
 function paved(x1,x2,z1,z2,H){
  const w=x2-x1,d=z2-z1;
  box(black,(x1+x2)*.5,-.17,(z1+z2)*.5,w,.23,d);
  box(base,(x1+x2)*.5,H+.19,(z1+z2)*.5,w,.38,d);
  const nx=Math.ceil(w/1.82),nz=Math.ceil(d/1.92),dx=w/nx,dz=d/nz;
  for(let i=0;i<nz;i++)for(let j=0;j<nx;j++)
   box(floor,x1+(j+.5)*dx,-.048,z1+(i+.5)*dz,dx-.023,.095,dz-.023,{tone:(prng(i*457+j*7961+x1*221)-.5)*.34});
 }
 function xWall(x,z1,z2,H,metal=true){
  if(z2-z1<.02)return;
  const mid=(z1+z2)*.5;
  box(base,x,H*.5,mid,.40,H,z2-z1,{wall:true});
  if(metal)for(let i=0,n=Math.ceil((z2-z1)/2.10);i<n;i++){
   const d=(z2-z1)/n,z=z1+(i+.5)*d;
   box(bulk,x,2.25,z,.46,3.98,d-.09,{tone:(prng(901+i*183+z1*15)-.5)*.29});
   box(dark,x,.35,z,.54,.67,d-.08);
   if(i%2===0)box(frame,x,H*.48,z,.62,H*.94,.22);
  }
 }
 function zWall(z,x1,x2,H,metal=true){
  if(x2-x1<.02)return;
  const mid=(x1+x2)*.5;
  box(base,mid,H*.5,z,x2-x1,H,.40,{wall:true});
  if(metal)for(let i=0,n=Math.ceil((x2-x1)/2.10);i<n;i++){
   const w=(x2-x1)/n,x=x1+(i+.5)*w;
   box(bulk,x,2.25,z,w-.08,3.98,.46,{tone:(prng(912+i*190+x1*15)-.5)*.25});
   box(dark,x,.35,z,w-.07,.67,.53);
   if(i%2===0)box(frame,x,H*.48,z,.23,H*.94,.62);
  }
 }
 const H=SPIRAL.roof;
 paved(-14,14,32,61,H);paved(-23,-14,38,48,5.25);
 paved(14,23,44,54,5.25);paved(-9,9,61,72,5.25);
 // Z32 has the entry opening, aligned with the door of the preceding mine gallery.
 zWall(32,-14,-2.36,H);zWall(32,2.36,14,H);
 box(base,0,(H+4.25)/2,32,4.76,H-4.25,.45,{wall:true});
 function wallAtDoor(id,from,to,H){
  const {x,z,side,width,height}=M21_HUB_DOORS[id],c=side==='x'?z:x,half=width*.5;
  if(side==='x'){
   xWall(x,from,c-half,H);xWall(x,c+half,to,H);
   box(base,x,(H+height)*.5,z,.46,H-height,width+.06);
  }else{
   zWall(z,from,c-half,H);zWall(z,c+half,to,H);
   box(base,x,(H+height)*.5,z,width+.06,H-height,.46);
  }
 }
 wallAtDoor('energy',32,61,H);wallAtDoor('sync',32,61,H);
 // One façade, two real openings, separated in height.
 const exit=M21_HUB_DOORS.egress,archiveDoor=M21_HUB_DOORS.archive;
 const sideA=archiveDoor.width/2,sideB=exit.width/2;
 zWall(61,-14,-sideA,H);zWall(61,sideA,14,H);
 box(base,0,(archiveDoor.height+exit.baseY)/2,61,archiveDoor.width,exit.baseY-archiveDoor.height,.45,{wall:true});
 box(base,0,(exit.baseY+exit.height+H)/2,61,archiveDoor.width,H-exit.baseY-exit.height,.45,{wall:true});
 for(const s of [-1,1])box(base,s*(sideA+sideB)/2,exit.baseY+exit.height/2,61,sideA-sideB,exit.height,.45,{wall:true});
 for(const s of [-1,1])for(const y of [5.65,9.30,12.95,16.60]){
  const slots=[35.6,41.0,46.6,52.1,57.7];
  for(let i=0;i<slots.length;i++){
   const z=slots[i];
   box(i%2?bulk:steelDark,s*13.76,y+.91,z,.084,2.68,5.23,{tone:(i%4-1.5)*.11});
   box(frame,s*13.64,y-.37,z,.13,.115,5.20);
   box(joint,s*13.66,y+.90,z-2.56,.082,2.55,.085);
   if(y>7)box(cold,s*13.56,y-.28,z,.055,.092,2.23,{gate:'power'});
  }
 }
 xWall(-23,38,48,5.25);zWall(38,-23,-14,5.25);zWall(48,-23,-14,5.25);
 xWall(23,44,54,5.25);zWall(44,14,23,5.25);zWall(54,14,23,5.25);
 xWall(-9,61,72,5.25);xWall(9,61,72,5.25);zWall(72,-9,9,5.25);
 // Cable trays are visibly anchored to brackets and follow both sides to their destinations.
 for(const s of [-1,1]){
  const branch=s===-1?43:49;
  for(let j=0;j<5;j++){
   const x=s*(13.54-j*.14),y=17.33+(j%2)*.19,mat=j===1||j===3?copper:j===4?steelDark:black;
   tube(mat,[s*1.72,17.60+(j%2)*.19,32.20],[x,y,34.60+j*.14],.065+j*.012);
   tube(mat,[x,y,34.6+j*.14],[x,y,59.15-j*.14],.065+j*.012);
   tube(mat,[x,y,59.15-j*.14],[s*(7.75+j*.13),17.59+j*.075,61.14],.065+j*.012);
   tube(mat,[x,y,branch-.50+j*.23],[s*13.72,y,branch-.44+j*.23],.065+j*.012);
   tube(mat,[s*13.72,y,branch-.44+j*.23],[s*13.72,4.82+j*.11,branch-.44+j*.23],.065+j*.012);
   tube(mat,[s*13.72,4.82+j*.11,branch-.44+j*.23],[s*20.55,4.22+j*.11,branch-.39+j*.23],.064+j*.012);
  }
  for(let z=35.1;z<60;z+=2.76){
   box(frame,s*13.17,17.13,z,1.24,.114,.21);
   box(frame,s*13.71,17.57,z,.12,.87,.17);
   tube(steel,[s*13.71,17.52,z],[s*13.71,18.99,z],.05);
   box(bulk,s*13.39,3.85,z,.65,.42,.55);
  }
  for(let z=35.85;z<=59;z+=5.82){
   box(dark,s*11.83,18.21,z,3.83,.43,.38);
   box(frame,s*13.4,6.48,z,.41,3.35,.49);
   tube(frame,[s*12.65,7.94,z],[s*13.51,6.35,z],.097);
   box(dark,s*9.68,7.74,z,2.43,.30,.43);
   box(ember,s*9.68,7.56,z,1.78,.023,.14,{gate:'power'});
  }
  // Trunking and vent plates beside the rails, never across a doorway or ramp.
  for(let j=0;j<14;j++){
   const z=34.55+j*1.78,x=s*8.15;
   box(dark,x,.007,z,.31,.031,1.75);
   for(let p=0;p<(low?3:6);p++)box(joint,x,.027,z+(p-(low?1:2.5))*.20,.263,.011,.078);
   if(j%4===0)box(ember,x,.032,z-.65,.072,.020,.105,{gate:'power'});
  }
 }
 // Four access ramps feed a continuous usable iron catwalk; clear opening at each ramp.
 for(const d of M21_HUB_PLATFORMS){
  if(d.level)continue;
  const w=d.x2-d.x1,D=d.z2-d.z1,cx=(d.x1+d.x2)*.5,cz=(d.z1+d.z2)*.5;
  const rx=d.ramp==='south'?-Math.atan2(DY,L):d.ramp==='north'?Math.atan2(DY,L):0;
  const span=d.ramp?Math.hypot(DY,L):D;
  box(dark,cx,plane(d,cz)-.16,cz,w+.115,.21,span,{rx});
  const nx=Math.ceil(w/1.53),nz=Math.ceil(D/1.04);
  for(let i=0;i<nz;i++)for(let j=0;j<nx;j++){
   const x=d.x1+(j+.5)*w/nx,z=d.z1+(i+.5)*D/nz;
   box(grate,x,plane(d,z)-.024,z,w/nx-.022,.061,span/nz-.027,{tone:(prng(i*393+j*473+cx*137)-.5)*.24,rx});
   if(d.ramp)box(frame,x,plane(d,z)+.017,z,w/nx-.06,.032,.069,{rx});
  }
  if(d.ramp)for(const e of [d.x1-.046,d.x2+.046]){
   const yA=plane(d,d.z1),yB=plane(d,d.z2);
   for(const hh of [.46,1.05])tube(rusty,[e,hh+yA,d.z1],[e,hh+yB,d.z2],hh>1?.045:.033);
   for(let j=0;j<6;j++){
    const z=d.z1+.09+j*(D-.18)/5,y=plane(d,z);
    box(rusty,e,y+.53,z,.078,1.07,.075);
    solid(e,z,.085,.091,1.02,y);
   }
   for(let j=0;j<9;j++){
    const z=d.z1+(j+.5)*D/9,y=plane(d,z);
    solid(e,z,.081,D/9+.012,.51,y+.42);
   }
  }
 }
 function flatRail(x1,z1,x2,z2){
  const distance=Math.hypot(x2-x1,z2-z1);if(distance<.08)return;
  tube(rusty,[x1,DY+1.05,z1],[x2,DY+1.05,z2],.046);
  tube(rusty,[x1,DY+.50,z1],[x2,DY+.50,z2],.035);
  const n=Math.ceil(distance/1.15);
  for(let i=0;i<=n;i++){
   const q=i/n,x=x1+(x2-x1)*q,z=z1+(z2-z1)*q;
   box(rusty,x,DY+.54,z,.081,1.08,.079);box(dark,x,DY+.045,z,.185,.05,.18);
  }
  solid((x1+x2)*.5,(z1+z2)*.5,Math.abs(x2-x1)+.09,Math.abs(z2-z1)+.09,1.08,DY);
 }
 for(const s of [-1,1]){
  flatRail(s*6.53,ZA,s*6.53,ZB);
  flatRail(s*3.35,42.85,s*3.35,49.30);
  for(const z of [ZA,ZB]){
   flatRail(s*6.53,z,s*6.18,z);
   flatRail(s*3.73,z,0,z);
  }
  for(const z of [43.25,48.88]){
   box(frame,s*5.94,.97,z,.234,1.94,.25);
   box(dark,s*5.94,.102,z,.56,.20,.53);
   box(steel,s*5.92,1.84,z,1.46,.17,.28);
   solid(s*5.94,z,.27,.28,1.95);
  }
 }
 for(const z of [42.85,49.30])flatRail(-3.35,z,3.35,z);
 // Separate maintenance gallery: framed lower opening, enclosed incline and upper overlook.
 serviceBatch=true;
 {
  const {x1,x2,z1,z2,level,viewX,viewZ}=M21_SERVICE_DECK,cx=(x1+x2)/2,W=x2-x1;
  const span=z2-z1, yAt=z=>level*(z-z1)/span, angle=-Math.atan2(level,span);
  const mid=(z1+z2)/2, slope=Math.hypot(level,span), n=low?10:15;
  box(dark,cx,level/2-.155,mid,W+.12,.23,slope,{rx:angle});
  box(dark,(x1+viewX)/2,level-.143,(z2+viewZ)/2,viewX-x1,.235,viewZ-z2);
  for(let i=0;i<n;i++){
   const h=slope/n, z=z1+(i+.5)*span/n,y=yAt(z);
   box(grate,cx,y-.022,z,W-.036,.056,h-.026,{rx:angle,tone:(prng(i*1629)-.5)*.24});
   box(frame,cx,y+.016,z,W-.17,.032,.066,{rx:angle});
  }
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const w=(viewX-x1)/4,d=(viewZ-z2)/5;
   box(grate,x1+(j+.5)*w,level-.028,z2+(i+.5)*d,w-.022,.061,d-.024,{tone:(prng(i*915+j*799)-.5)*.22});
  }
  for(const x of [x1,x2]){
   box(dark,x,1.25,z1+.12,.25,2.50,.34,{wall:true});
   const A=z1+.24,B=z2-.18,D=B-A,M=(A+B)*.5;
   box(bulk,x,yAt(M)+1.16,M,.16,2.28,Math.hypot(D,yAt(B)-yAt(A)),{rx:angle});
   for(let i=0;i<10;i++){
    const z=A+(i+.5)*D/10,y=yAt(z);
    solid(x,z,.16,D/10+.018,2.35,Math.max(0,y-.12));
    if(i%2===0)box(frame,x,y+1.16,z,.255,2.35,.155);
   }
   for(let i=0;i<3;i++){
    const a=z1+.4,b=z2-.2;
    tube(i===1?steel:dark,[x+(x===x1?.19:-.19),yAt(a)+1.70+i*.16,a],[x+(x===x1?.19:-.19),yAt(b)+1.70+i*.16,b],.043+i*.009);
   }
  }
  box(frame,cx,2.48,z1+.12,W+.28,.24,.34,{wall:true});
  // Two real pockets for the side-sliding panels, outside the usable opening.
  const gate=M21_HUB_DOORS.service;
  for(const s of [-1,1]){
   const x=cx+s*(gate.width*.5+.56);
   box(dark,x,1.15,gate.z+.235,1.13,2.30,.46,{wall:true});
   box(frame,x,1.24,gate.z-.235,1.13,2.48,.21,{wall:true});
   box(bulk,x,1.32,gate.z-.357,.98,1.83,.071);
   box(tan,x,2.13,gate.z-.405,.91,.098,.033);
   box(frame,x,.17,gate.z-.392,.99,.14,.054);
   const inner=cx+s*(W*.5-.088);
   box(dark,inner,level+1.08,z2+.27,.16,2.16,.19);
   box(frame,inner,level+1.47,z2+.18,.245,.37,.17);
   box(alarmLED,inner,level+1.51,z2+.087,.136,.096,.018,{gate:'alarm'});
  }
  box(dark,cx,level-.012,z2+.27,W-.19,.041,.33);
  for(let i=0;i<8;i++)box(frame,cx+(i-3.5)*.24,level+.012,z2+.27,.143,.014,.225);
  box(frame,cx,level+2.17,z2+.27,W-.145,.14,.19);
  box(joint,cx,level+2.26,z2+.137,1.58,.26,.073);
  sign(9,cx,level+2.26,z2+.091,1.48,.228,P);
  const a=z1+.30,b=z2-.11;
  box(bulk,cx,yAt((a+b)/2)+2.58,(a+b)/2,W+.14,.20,Math.hypot(b-a,yAt(b)-yAt(a)),{rx:angle});
  for(let i=0;i<5;i++){
   const z=z1+.70+i*3.06,y=yAt(z);
   box(dark,cx,y+2.42,z,W-.12,.15,.25,{rx:angle});
   box(cold,cx,y+2.33,z,.91,.028,.095,{rx:angle,gate:'power'});
  }
  function guard(xa,za,xb,zb){
   const d=Math.hypot(xb-xa,zb-za),nx=Math.ceil(d/1.35);
   for(const h of [.46,1.05])tube(rusty,[xa,level+h,za],[xb,level+h,zb],h>.9?.041:.029);
   for(let i=0;i<=nx;i++){
    const t=i/nx,x=xa+(xb-xa)*t,z=za+(zb-za)*t;
    box(frame,x,level+.54,z,.087,1.08,.087);box(dark,x,level+.032,z,.18,.061,.18);
   }
   const alongX=Math.abs(xb-xa)>Math.abs(zb-za),x=(xa+xb)/2,z=(za+zb)/2;
   const parts=[];
   for(const [h,r] of [[.46,.029],[1.05,.041]])parts.push({x,z,y:level+h-r,hx:Math.abs(xb-xa)/2+(alongX?0:r),hz:Math.abs(zb-za)/2+(alongX?r:0),height:2*r,surface:'metal'});
   for(let i=0;i<=nx;i++){
    const t=i/nx,px=xa+(xb-xa)*t,pz=za+(zb-za)*t;
    parts.push({x:px,z:pz,y:level,hx:.0435,hz:.0435,height:1.08,surface:'metal'});
   }
   const hx=(Math.abs(xb-xa)+.095)/2,hz=(Math.abs(zb-za)+.095)/2;
   solids.push({kind:'m21-balcony-rail',x,z,hx,hz,baseY:level,height:1.09,surface:'metal',shotParts:parts,shotBounds:{x,z,y:level,hx,hz,height:1.10}});
  }
  guard(x1,z2,x1,52.07);guard(viewX,z2,viewX,viewZ);
  guard(-10.82,viewZ,viewX,viewZ);guard(x2,z2,viewX,z2);
  for(const x of [x1+.31,viewX-.27])for(const z of [z2+.5,viewZ-.48]){
   box(dark,x,level/2,z,.24,level,.24,{wall:true});
   box(frame,x,.085,z,.45,.17,.48);
  }
  const rackX=x1+1.15,rackZ=viewZ-.68;
  box(dark,rackX,level+.50,rackZ,.74,1.0,1.04,{wall:true});
  for(let i=0;i<5;i++){
   box(steel,rackX+.39,level+.17+i*.15,rackZ,.064,.110,.89);
   box(cold,rackX+.434,level+.17+i*.15,rackZ+.27,.018,.036,.13,{gate:'power'});
  }
  for(const z of [z2+.35,viewZ-.28]){
   box(black,viewX-.27,level+.08,z,.40,.16,.29);
   box(cold,viewX-.27,level+.169,z,.27,.026,.092,{gate:'power'});
  }
  tube(copper,[x1+.34,level+.039,z2+.25],[x1+.34,level+.039,rackZ],.040);
 }
 serviceBatch=false;
 // Main central machine: stacked cast-iron flange bodies, restrained inspection-ring lights.
 const cz=46.02;
 box(dark,0,.24,cz,5.87,.48,5.83);
 box(frame,0,.56,cz,5.35,.20,5.35);
 // Émetteur central : contour à huit pans, comme le modèle, sans coins invisibles.
 for(const [w,d] of [[5.85,2.6],[2.6,5.83],[4.75,4.75]])solid(0,cz,w,d,6.45);
 solid(-12.25,46.6,.20,.20,4.9);
 tube(steelDark,[0,.64,cz],[0,1.27,cz],2.65);
 tube(dark,[0,1.24,cz],[0,5.91,cz],1.85);
 tube(steelDark,[0,1.46,cz],[0,5.78,cz],2.017);
 tube(meshScreen,[0,3.10,cz],[0,4.76,cz],2.065);
 tube(frame,[0,5.55,cz],[0,6.42,cz],2.33);
 tube(joint,[0,6.41,cz],[0,6.55,cz],1.72);
 for(const [y,r] of [[.68,2.52],[1.38,2.18],[1.74,2.025],[2.46,2.08],[2.96,2.09],[4.89,2.085],[5.33,2.1],[5.76,2.15],[6.40,2.25]])
  torus(frame,0,y,cz,r);
 for(const y of [2.91,4.93])torus(pink,0,y,cz,2.11,'broadcast');
 // Visible dark-plum internal channels between the uprights.
 for(let k=0;k<8;k++){
  const theta=(k+.5)*P*.25;
  let prior=null;const N=low?8:12;
  for(let j=0;j<=N;j++){
   const t=j/N,a=theta+t*.57+.063*Math.sin(t*P*5+k);
   const p=[Math.sin(a)*2.074,3.14+t*1.50,cz+Math.cos(a)*2.074];
   if(prior)tube(k%4===0?pink:plasma,prior,p,k%4===0?.025:.017,'broadcast');
   prior=p;
  }
 }
 // Armored service bays tied to the lower core flanges; status strips only light when powered.
 for(const side of [-1,1])for(const x of [-1.76,1.76]){
  const z=cz+side*2.88;
  box(steelDark,x,.82,z,.63,.54,.11);
  box(dark,x,.85,z+side*.067,.53,.42,.09);
  for(let i=0;i<4;i++)box(joint,x,.738+i*.060,z+side*.121,.408,.023,.022,{tone:(i-1.5)*.045});
  box(steel,x,1.095,z+side*.052,.70,.077,.15);
  box(cold,x,1.013,z+side*.117,.27,.030,.023,{gate:'power'});
  for(const off of [-.244,.244])box(tan,x+off,1.017,z+side*.123,.045,.045,.029);
  tube(copper,[x,.61,z+side*.054],[x,.32,z+side*.123],.047);
 }
 // The rounded suspended collar catches inspection light; overhead circular cable rail.
 tube(dark,[0,7.97,cz],[0,8.48,cz],4.03);
 tube(steelDark,[0,7.88,cz],[0,8.00,cz],3.89);
 torus(frame,0,7.91,cz,4.07);torus(rusty,0,7.67,cz,3.51);
 for(let i=0;i<20;i++){
  const a=i/20*2*P,s=Math.sin(a),c=Math.cos(a);
  box(frame,s*3.71,7.79,cz+c*3.71,.19,.28,.18,{ry:a});
  if(i%5===0)box(ember,s*3.70,7.63,cz+c*3.70,.30,.027,.090,{ry:a,gate:'power'});
 }
 // An upper faceted ring reads circular independently of the rectangular access aisles.
 for(let i=0;i<14;i++){
   const R=10.14,a=i/14*2*P,b=(i+1)/14*2*P;
   const A=[Math.sin(a)*R,6.12,46.6+Math.cos(a)*R],B=[Math.sin(b)*R,6.12,46.6+Math.cos(b)*R];
   tube(dark,A,B,.19);tube(frame,[A[0],6.35,A[2]],[B[0],6.35,B[2]],.075);
   tube(copper,[A[0],5.91,A[2]],[B[0],5.91,B[2]],.062);
   box(dark,A[0],6.70,A[2],.18,1.31,.16);
 }
 for(let i=0;i<16;i++){
  const a=i/16*2*P,s=Math.sin(a),c=Math.cos(a),r=2.22, x=s*r,z=cz+c*r;
  box(i%2===0?frame:dark,x,3.58,z,.21,4.24,.30,{ry:a,tone:(prng(i*930)-.5)*.22});
  if(i%2===0){
   tube(copper,[s*2.35,.79,cz+c*2.35],[s*2.35,2.79,cz+c*2.35],.167);
   tube(copper,[s*2.35,4.94,cz+c*2.35],[s*1.50,6.72,cz+c*1.50],.167);
   tube(steelDark,[s*1.50,6.72,cz+c*1.50],[s*1.50,7.92,cz+c*1.50],.175);
   tube(steelDark,[s*1.50,7.92,cz+c*1.50],[s*1.82,8.52,cz+c*1.82],.175);
  }
  if(i%4===0){
   const z2=cz+c*2.29,x2=s*2.29;
   box(black,x2,3.71,z2,.51,.73,.11,{ry:a});
   box(cold,x2+s*.071,3.82,z2+c*.07,.286,.043,.039,{ry:a,gate:'relay'});
   box(ember,x2+s*.071,3.64,z2+c*.07,.288,.046,.039,{ry:a,gate:'power'});
  }
 }
 box(dark,0,8.29,cz,9.12,.46,3.45);box(frame,0,8.49,cz,11.50,.24,3.62);
 for(let i=0;i<13;i++)box(joint,(i-6)*.82,8.05,cz,.49,.032,2.21);
 // The upper core is an actual continuation of the lower machine, anchored to the raised roof.
 tube(dark,[0,8.45,cz],[0,H-.23,cz],1.47);
 for(const [i,y] of [9.18,12.58,15.92,18.42].entries()){
  tube(steelDark,[0,y-.31,cz],[0,y+.34,cz],2.20-i*.07);
  torus(frame,0,y+.35,cz,2.24-i*.07);
  torus(pink,0,y+.40,cz,2.15-i*.07,'power');
  for(let q=0;q<8;q++){
   const a=q*P*.25,x=Math.sin(a),z=Math.cos(a);
   box(frame,x*1.67,y+1.02,cz+z*1.67,.17,1.52,.23,{ry:a});
   if(i<3)tube(q%2?steel:dark,[x*1.64,y+.44,cz+z*1.64],[x*1.58,y+2.86,cz+z*1.58],.065);
  }
 }
 for(const s of [-1,1]){
  box(frame,0,H-.28,cz+s*3.48,10.72,.41,.38);
  tube(frame,[s*1.6,16.9,cz],[s*4.68,H-.34,cz+s*1.14],.133);
 }
 // Powered white wayfinding, mounted to the north enclosure at each occupied elevation.
 for(let i=0;i<5;i++){
  const y=i*SPIRAL.step+1.93;
  const x=-9.65,z=60.66;
  box(dark,x,y,z,1.96,.57,.17);
  box(frame,x,y+.29,z,2.01,.058,.23);
  box(cold,x,y-.31,z-.024,1.56,.038,.06,{gate:'power'});
  sign(11+i,x,y,z-.095,1.79,.47,P,'power');
 }
 box(dark,0,M21_TOP_DOOR.baseY+3.33,59.15,2.56,.15,.43);
 box(cold,0,M21_TOP_DOOR.baseY+3.245,59.15,2.18,.024,.25,{gate:'power'});
 let spiral;
 serviceBatch=true;
 spiral=renderM21Spiral(T,group,{dark,frame,grate,steel,glow:cold,pushLight:o=>switched.power.push(o),
  solid:o=>solids.push(o),box,tube,sign,low,decor});
 serviceBatch=false;
 // Functional powered side doors with leaves separate from static collider list.
 function leafMesh(parent,g,m,x,y,z,w,h,d){
  if(!decor)return;
  if(!parent.userData.panels)parent.userData.panels=new Map();
  if(!parent.userData.panels.has(m))parent.userData.panels.set(m,[]);
  temp.position.set(x,y,z);temp.rotation.set(0,0,0);temp.scale.set(w,h,d);temp.updateMatrix();
  parent.userData.panels.get(m).push(temp.matrix.clone());
 }
 function finishLeaf(parent){
  if(!parent.userData.panels)return;
  for(const [mat,matrices] of parent.userData.panels){
   const o=new T.InstancedMesh(Q,mat,matrices.length);
   for(let i=0;i<matrices.length;i++)o.setMatrixAt(i,matrices[i]);
   o.computeBoundingSphere();parent.add(o);
  }
  delete parent.userData.panels;
 }
 for(const [id,d] of Object.entries(M21_HUB_DOORS)){
  const {x,z,side,width,height}=d,baseY=d.baseY??0,normal=side==='x'?(x<0?1:-1):-1;
  const X=(n,t=0)=>side==='x'?x+n:x+t,Z=(n,t=0)=>side==='x'?z+t:z+n;
  const along=(m,n,y,t,w,h,depth,args={})=>box(m,X(n,t),baseY+y,Z(n,t),side==='x'?depth:w,h,side==='x'?w:depth,args);
  if(id==='service'||id==='egress')serviceBatch=true;
  for(const s of [-1,1]){
   along(frame,0,height*.55,s*(width*.5+.072),.28,height*1.10,.81);
   along(joint,normal*.427,height*.53,s*(width*.5+.073),.143,height*.94,.055);
   along(tan,normal*.461,1.15,s*(width*.5+.074),.088,.72,.027);
   along(ember,normal*.461,height-.22,s*(width*.5+.068),.081,.059,.034,{gate:'power'});
   along(dark,-normal*.16,height*.53,s*(width*.5+.33),.33,height*1.04,.45);
  }
  along(dark,0,height+.18,0,width+.44,.39,.83);
  along(frame,normal*.421,height+.18,0,width+.38,.25,.055);
  along(grate,normal*.09,.011,0,width,.030,.62);
  const angle=side==='z'?P:normal>0?P*.5:-P*.5;
  along(joint,normal*.444,height+.52,0,width*.83,.42,.058);
  sign(id==='energy'?1:id==='sync'?2:id==='service'?8:id==='egress'?10:3,X(normal*.48),baseY+height+.52,Z(normal*.48),width*.77,.37,angle);
  const leaves=[];
  for(const s of [-1,1]){
   const n=.035*normal,t=s*width*.25;
   const a=new T.Group();a.position.set(X(n,t),baseY,Z(n,t));a.rotation.y=angle;group.add(a);
   leafMesh(a,Q,steelDark,0,height*.485,0,width*.496,height*.967,.237);
   leafMesh(a,Q,bulk,0,height*.49,.133,width*.455,height*.79,.058);
   leafMesh(a,Q,tan,s*.18,height*.71,.173,width*.381,.109,.024);
   leafMesh(a,Q,frame,0,height*.31,.178,width*.39,.108,.053);
   for(let j=0;j<6;j++)leafMesh(a,Q,joint,0,height*.50+j*.044,.173,width*.34,.021,.022);
   finishLeaf(a);a.name='Vantail '+id+' / '+(s<0?'A':'B');leaves.push({s,node:a,t});
  }
  doorState[id]={d,leaves,p:0,target:0,cx:x,cz:z,X,Z};
  serviceBatch=false;
 }
 // Service offices and stations. Every console is anchored clear of its gameplay touch point.
 function consoleAt(x,z,angle,index,gate){
  const co=Math.cos(angle),si=Math.sin(angle);
  const local=(u,n)=>[x+co*u+si*n,z-si*u+co*n];
  function b(m,u,y,n,w,h,d){
   const [X,Z]=local(u,n);box(m,X,y,Z,w,h,d,{ry:angle,gate:m===cold||m===ember?gate:''});
  }
  b(dark,0,.49,0,1.22,.96,.79);
  solid(x,z,Math.abs(co)*1.22+Math.abs(si)*.79,Math.abs(si)*1.22+Math.abs(co)*.79,1.13);
  b(steel,0,1.02,0,1.39,.14,.95);
  b(tan,0,.48,.41,.98,.050,.045);
  b(bulk,0,1.46,-.135,1.11,.63,.24);
  b(black,0,1.46,-.005,1.01,.54,.049);
  const [X,Z]=local(0,.026);
  sign(index,X,1.46,Z,.91,.35,angle,gate);
  for(let i=0;i<5;i++)b(dark,(i-2)*.128,1.116,.245,.074,.035,.086);
  b(ember,.41,1.126,.21,.115,.033,.077);
 }
 consoleAt(-21.29,43,P*.5,4,'power');
 consoleAt(21.28,49,-P*.5,5,'relay');
 // The archive uses a real workstation, separate from the NOX display by the east door.
 // Clear approach from the passage; monitors and keyboard stay within the desk collider.
 const archiveModels=attachArchiveFurniture(T,group,{bulk,dark,steel,frame,black,tan});
 solid(ARCHIVE_DESK.x,ARCHIVE_DESK.z,ARCHIVE_DESK.w,ARCHIVE_DESK.d,1.20);
 for(const side of [-1,1]){
  const x=side*.97;
  box(steelDark,x,.53,69.34,.40,.91,.94);
  box(frame,x,.45,68.85,.45,.44,.080);
  box(dark,x,.45,68.798,.38,.35,.035);
  for(let n=0;n<4;n++)box(tan,x,.328+n*.078,68.775,.29,.022,.026);
  box(bulk,x,.79,68.816,.44,.225,.083);
  tube(dark,[x-.12,.806,68.76],[x+.12,.806,68.76],.023);
 }
 box(bulk,0,1.041,69.34,2.51,.155,1.31);
 box(steel,0,1.105,68.703,2.54,.056,.046);
 // Four grouped key rows and a distinct physical record reader.
 for(let row=0;row<4;row++)for(let i=0;i<(row===0?10:12);i++){
  const z=68.76+row*.072,x=-.615+(i+.5)*(row===0?.098:.082);
  box(i===9&&row===0?tan:frame,x,1.175+row*.011,z,.067,.017,.05,{rx:.14});
 }
 box(steel,-.004,1.153,68.719,.41,.026,.046,{rx:.14});
 box(black,.83,1.205,68.896,.218,.019,.082,{rx:.16});
 box(cold,.83,1.221,68.915,.135,.021,.014,{gate:'relay',rx:.16});
 box(ember,.64,1.315,68.759,.037,.026,.014,{gate:'relay'});
 // Cable drops have glands, clamps, and a route back into the floor.
 for(const side of [-1,1]){
  const x=side*.59;
  tube(black,[side*.27,1.61,69.233],[x,1.11,69.66],.05);
  tube(copper,[x,.97,69.66],[x,.20,69.66],.055);
  tube(copper,[x,.20,69.66],[x,.075,69.88],.055);
  for(const y of [.27,.63,.94])box(frame,x,y,69.657,.16,.069,.147);
  box(dark,x,.055,69.876,.24,.082,.22);
 }
 // Recessed aisle markers/numbered banks; these lie below the usable floor.
 for(const x of [-4.18,4.18])for(const z of [62.95,64.64,66.45,68.12]){
  box(joint,x,.011,z,.64,.024,.094);box(ember,x,.027,z,.43,.013,.043,{gate:'relay'});
 }

 // Distinct energy switchgear and transformer cooling (amber only).
 for(const sz of [-1,1]){
  const z=43+sz*3.1;
  box(steelDark,-19.75,1.16,z,4.35,2.29,1.15,{wall:true});
  box(joint,-19.75,.34,z,4.38,.22,1.20);
  box(steel,-19.75,2.34,z,4.44,.15,1.21);
  for(let i=0;i<4;i++){
   const x=-21.31+i*1.04;
   box(frame,x,1.24,z-sz*.57,.99,1.83,.12);
   box(joint,x,1.49,z-sz*.65,.75,.49,.11);
   box(ember,x-.25,1.42,z-sz*.715,.11,.041,.04,{gate:'power'});
   box(dark,x,1.09,z-sz*.67,.38,.064,.06);
   tube(copper,[x,2.43,z],[x,3.98,z],.081);
   tube(copper,[x,3.98,z],[x-sz*.28,4.33,43+sz*1.01],.079);
  }
  tube(frame,[-22.4,4.18,43+sz*.97],[-15.1,4.18,43+sz*.97],.10);
 }
 // Synchronization hardware in white ceramic and coax cable bundles.
 for(const sz of [-1,1]){
  for(let k=0;k<4;k++){
   const x=16.09+k*1.53,z=49+sz*3.14;
   box(steelDark,x,1.52,z,1.28,3.02,1.12,{wall:true});
   box(frame,x,1.54,z-sz*.565,1.33,2.69,.13);
   for(let j=0;j<7;j++){
    const y=.44+j*.34;
    box(joint,x,y,z-sz*.647,1.09,.235,.047);
    box(steel,x,y-.062,z-sz*.678,.72,.035,.035);
    box(j%4===0?pink:cold,x-.41,y,z-sz*.687,.072,.036,.027,{gate:'relay'});
    box(cold,x-.289,y,z-sz*.687,.048,.036,.027,{gate:'relay'});
   }
   for(let j=0;j<2;j++){
    const x2=x+(j-.5)*.24;
    tube(copper,[x2,3.05,z],[x2,4.16,z],.059);
    tube(j?frame:black,[x2,4.16,z],[x2,4.61,49+sz*.67],.057);
   }
  }
  box(dark,19.37,4.69,49+sz*.75,7.23,.15,.65);
  box(frame,19.37,4.77,49+sz*.75,7.30,.05,.67);
 }
 // Archive hardware and dim CRT diagnostics, powered separately from emergency lighting.
 for(const sx of [-1,1]){
  for(let i=0;i<4;i++){
   const x=sx*(2.76+i*1.63);
   box(dark,x,1.25,71.17,1.36,2.48,1.12,{wall:true});
   box(frame,x,1.28,70.59,1.37,2.35,.105);
   box(black,x,1.75,70.515,1.19,.71,.084);
   for(let j=0;j<6;j++){
    const h=.14+.36*prng(i*3154+j*177+sx*27);
    push(j===2?pink:cold,Diagnostics,x+(j-2.5)*.138,1.45+h*.5,70.453,.080,h,1,0,0,0,0,'archive');
   }
   box(joint,x,.95,70.488,1.18,.16,.045);
   box(ember,x-.43,.94,70.453,.066,.037,.021,{gate:'power'});
  }
  for(const z of [64.3,67.1]){
   box(bulk,sx*7.72,.59,z,1.70,1.16,1.29,{wall:true});
   box(steel,sx*7.72,1.19,z,1.81,.11,1.39);
   box(dark,sx*7.72,1.25,z-.30,1.50,.048,.43);
  }
 }
 box(joint,0,4.39,71.56,8.84,.53,.26);sign(7,0,4.39,71.404,8.31,.44,P,'relay');
 // The copied register reveals a projected map of this relay and its rooms.
 box(frame,0,2.273,69.05,.34,.11,.21);
 box(cold,0,2.331,69.05,.17,.019,.082,{gate:'archive'});
 const holo=makeArchiveSchematic(T);holo.position.set(0,2.77,70.40);if(decor){group.add(holo);switched.archive.push(holo);}else holo.visible=false;
 // Upper entry board and equipment-labelled room doors.
 box(joint,0,5.55,32.36,8.6,.64,.18);
 sign(0,0,5.55,32.46,8.2,.56,0);
 const panels=decor&&makePanels(T,[
  {title:'SECTEUR ZÉRO',caption:'ORDRE // RELAIS RADIO DISSIMULÉ'},
  {title:'01  |  ÉNERGIE',caption:'TRANSFORMATEURS · RÉARMEMENT LOCAL'},
  {title:'02  |  SALLE RADIO',caption:'ÉCOUTE // DIFFUSION AUX UNITÉS'},
  {title:'03  |  DOSSIERS D’UNITÉS',caption:'PLANS ORIGINAUX // ACCÈS RESTREINT'},
  {title:'ALIMENTATION LOCALE',caption:'CIRCUIT ISOLÉ',hot:1},
  {title:'TRAFFIC UNITÉS',caption:'COUPLAGE RADIO // ÉCOUTE',hot:1},
  {title:'ARCHIVE ZÉRO',caption:'FICHES DE CHÂSSIS // LECTURE LOCALE',hot:1},
  {title:'REGISTRE ORDRE',caption:'ROUTAGE DU TRAFIC // ANNEAU LOGISTIQUE',hot:1},
  {title:'02  |  GALERIE TECHNIQUE',caption:'ACCÈS AU BELVÉDÈRE DU NOYAU'},
  {title:'DÉTECTION DE PALIER',caption:'SECTEUR SOUS SURVEILLANCE'},
  {title:'05  |  SORTIE HAUTE',caption:'GALERIE NATURELLE // ACCÈS SURFACE'},
  {title:'01  |  NOYAU',caption:'REZ-DE-CHAUSSÉE',hot:1},
  {title:'02  |  GALERIE',caption:'ACCÈS TECHNIQUE',hot:1},
  {title:'03  |  ANNEAU',caption:'DISTRIBUTION AUXILIAIRE',hot:1},
  {title:'04  |  ANNEAU',caption:'MAINTENANCE HAUTE',hot:1},
  {title:'05  |  SORTIE',caption:'PORTE VERS LA SURFACE',hot:1},
 ]);
 if(panels)for(let k=0;k<labels.length;k++){
  const g=panels.geo(labels[k]);if(!g)continue;
  const m=new T.Mesh(g,k?panels.active:panels.passive);m.name=k?'Signalétique active':'Signalétique gravée';group.add(m);
  if(k)switched[['','power','relay','archive'][k]].push(m);
 }
 // Low intensity and localized pool lights; zero flare/light until the player's next step.
 const hemi=new T.HemisphereLight(0xc3c3c3,0x505050,0);if(decor)group.add(hemi);
 const lights=[];
 function lamp(x,y,z,c,p,dist,mode){
  if(!decor)return;
  const light=new T.PointLight(c,0,dist,1.65);light.position.set(x,y,z);group.add(light);lights.push({light,p,mode});
 }
 lamp(0,6.8,37.4,0xefefef,33,23,'power');
 lamp(0,6.58,46.20,0xd5d5d5,48,20,'power');
 lamp(-18.75,3.76,43,0xefefef,35,10.5,'power');
 lamp(18.9,3.72,49,0xd9d9d9,28,10.0,'relay');
 lamp(0,3.72,68.3,0xdfdfdf,37,11.3,'relay');
 lamp(-4.81,12.75,50.4,0xe3e8ec,31,10,'power');
 lamp(.42,17.60,58.74,0xeaedf2,26,8.6,'power');
 if(!low)lamp(6.08,16.8,46.8,0xe3e8ec,42,11,'power');
 if(!low)lamp(-10.95,4.35,44.5,0xeaeaea,11.5,7.7,'power');
 if(!low)lamp(5.25,4.58,53.42,0xe0e0e0,19,10.0,'relay');
 for(const [x,z,c,key] of [[0,37.44,ember,'power'],[-18.6,43,ember,'power'],[18.4,49,cold,'relay'],[0,66.1,cold,'archive']]){
  const y=Math.abs(x)>14||z>61?4.59:7.09;
  box(dark,x,y,z,1.71,.155,.33);
  box(c,x,y-.085,z,1.36,.018,.112,{gate:key});
 }
 const groups={};let batchesN=0,instances=0,triangles=0;
 for(const {m,g,gate,where,entries} of batches.values()){
  if(!groups[where]){const k=new T.Group();k.name=where;group.add(k);groups[where]=k;}
  const mesh=new T.InstancedMesh(g,m,entries.length);mesh.name=(gate?gate+' · ':'')+m.name;
  for(let i=0;i<entries.length;i++){
   const [matrix,tone]=entries[i];mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.setRGB(1+tone,1+tone,1+tone));
  }
  mesh.computeBoundingSphere();mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  groups[where].add(mesh);if(gate)switched[gate].push(mesh);instances+=entries.length;
  triangles+=entries.length*(g.index?.count??g.attributes.position.count)/3;batchesN++;
 }
 let enabled=false,relay=false,archive=false,transmitter=true,alarm=false,lastTime,powerWarmth=0;
 function apply(){
  const flags={power:enabled,relay:enabled&&relay,archive:enabled&&relay&&archive,broadcast:enabled&&transmitter,alarm};
  for(const [k,list] of Object.entries(switched))for(const o of list)o.visible=flags[k];
  hemi.intensity=flags.power?.34*powerWarmth:.0;
  for(const k of lights)k.light.intensity=flags[k.mode]?k.p*(k.mode==='alarm'?1:powerWarmth):0;
 }
 function positionDoors(){
  for(const q of Object.values(doorState))for(const l of q.leaves){
   const p=q.p*q.p*(3-2*q.p), offset=l.t+l.s*q.d.width*.56*p,n=q.d.side==='x'?(q.d.x<0?.035:-.035):-.035;
   l.node.position.x=q.X(n,offset);l.node.position.z=q.Z(n,offset);
  }
 }
 function setDoor(id,open,instant=false){
  const q=doorState[id];if(!q)return false;
  q.target=open?1:0;if(instant){q.p=q.target;positionDoors();}
  return true;
 }
 function doorColliders(){
  const result=[];
  for(const [id,q] of Object.entries(doorState)){
   if(q.p>=.985)continue;
   const {x,z,width,height,side}=q.d;
   result.push({doorID:id,x,z,height:height*.97,baseY:q.d.baseY??0,
    hx:side==='x'?.15:width*.50,hz:side==='x'?width*.50:.15});
  }
  return result;
 }
 function animate(t){
  const dt=lastTime===undefined?1/60:Math.min(.075,Math.max(0, t-lastTime));lastTime=t;
  let moving=false;
  for(const q of Object.values(doorState)){
   const d=q.target-q.p,k=dt*1.65;
   if(d){moving=true;q.p+=Math.sign(d)*Math.min(Math.abs(d),k);}
  }
  if(moving)positionDoors();
  if(enabled&&powerWarmth<1){powerWarmth=Math.min(1,powerWarmth+dt*.72);apply();}
  if(holo.visible)holo.rotation.y=Math.sin(t*.38)*.17;
 }
 positionDoors();apply();
 return {group,solids,solid:solids,blocks:solids,platforms:M21_HUB_PLATFORMS,doors:M21_HUB_DOORS,
  stations:M21_HUB_STATIONS,bounds:M21_HUB_BOUNDS,setPower(on){enabled=Boolean(on);if(!enabled)powerWarmth=0;apply();},setRelay(on){relay=Boolean(on);apply();},
  setArchive(on){archive=Boolean(on);apply();},setBroadcast(on){transmitter=Boolean(on);apply();},setAlarm(on){alarm=Boolean(on);apply();},setDoor,isDoorOpen:id=>doorState[id]?.target===1,doorColliders,animate,floorAt:m21HubFloor,heights:m21HubHeights,roofAt:m21HubRoof,onSpiral:nearSpiralDeck,canWalk:m21HubCanWalk,
  read:()=>({power:enabled,powerWarmth,alarm,relay:enabled&&relay,archive:enabled&&relay&&archive,broadcast:transmitter,doors:Object.fromEntries(Object.entries(doorState).map(([k,q])=>[k,q.p]))}),
  serviceDetected:p=>upperServiceDetected(p,doorState.service.p>=.985),
  stats:{batches:batchesN+archiveModels.batches,instances,triangles:triangles+archiveModels.triangles,archive:{batches:archiveModels.batches,deskTriangles:archiveModels.triangles,diagnosticMarks:48,diagnosticTriangles:96,previousDiagnosticTriangles:576,hologramLines:holo.geometry.attributes.position.count/2},spiral,textures:panels?4:3,lights:lights.length}};
}
