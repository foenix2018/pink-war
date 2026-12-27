import {createJanusLabMetal} from './m08-laboratory-floor.js?v=plaques-2';
import {addCathedralPracticals,addCathedralFloorGlancingLight,DATA_DISPLAY_BAYS,dataDisplayMount} from './m19bis-cathedral-finish.js';
import {staggeredDeckPanels} from './m19bis-deck-layout-art.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {buildArchiveConsole} from './m19bis-data-console.js';
import {buildDataRackServices} from './m19bis-data-service.js';
import {metricUvs} from './m19bis-front-materials.js';
import {createCompanionModel} from './companion-model.js';
import {DATA_Y,DATA_Z,DATA_CORE,DATA_RACKS,DATA_WALLS,DATA_BRIDGE,DATA_CONNECTOR,DATA_FLOOR,DATA_OUT,DATA_CONTROL,DATA_END} from './m19bis-data-plan.js';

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
 const statusRed=new T.MeshBasicMaterial({color:0xe45871,toneMapped:false});
 const statusGold=new T.MeshBasicMaterial({color:0xf0b77b,toneMapped:false});
 const blue=new T.MeshBasicMaterial({color:0x7ad8fc,toneMapped:false});
 const white=new T.MeshBasicMaterial({color:0xffe6fc,toneMapped:false});
 const acoustic=new T.MeshStandardMaterial({color:0x303940,metalness:.27,roughness:.72});
 const labFinish=createJanusLabMetal(T,{low});
 const floorAlloy=labFinish.metal;floorAlloy.envMapIntensity*=.82;
 const accessAlloy=floorAlloy.clone();accessAlloy.color.setHex(0x48525b);
 const fiber=new T.MeshStandardMaterial({color:0xba7745,metalness:.05,roughness:.72});
 const cloth=new T.MeshStandardMaterial({color:0x69334f,roughness:.81,side:T.DoubleSide});
 const thresholdSteel=new T.MeshStandardMaterial({color:0x657279,metalness:.49,roughness:.51});
 const lens=new T.MeshBasicMaterial({color:0xd7f2ff,toneMapped:false});
 const mats={...M,thresholdSteel,lens,statusRed,statusGold,acoustic,steel:surfaces.plate,coal:surfaces.burnt,concrete:surfaces.bunker,rose,blue,white,floorAlloy,accessAlloy,tread:surfaces.treads.interior,fiber,cloth};
 const scales={steel:3.74,coal:3.13,concrete:5.7,floorAlloy:1.55,accessAlloy:1.55,tread:1.02};
 let batch=new Assembly();
 const add=(g,key,t)=>{if(scales[key]){const u=metricUvs(g,t,scales[key]);batch.add(u,mats[key],null,false);u.dispose();}else batch.add(g,mats[key],t,false);g.dispose();};
 const box=(key,p,dim,r=0,c=.08)=>add(Math.min(...dim)<.12?new T.BoxGeometry(...dim):bevelBox(...dim,c,1),key,matrix(p,[0,r,0]));
 const rod=(key,a,b,r,r2=r)=>add(limb(a,b,r,r2,low?6:9),key);
 const ring=(key,r,t,x,y,z,rot=[-Math.PI/2,0,0])=>add(new T.TorusGeometry(r,t,low?5:7,low?30:44),key,matrix([x,y,z],rot));
 const y=DATA_Y,z=DATA_Z,cx=DATA_CORE.x;
 // Finish only the uncovered length of the catwalk. Separate tread surfaces
 // along x avoid two nearly coplanar sets of panels over either seam.
 const {start,end,westPortal,wallPortal,railHalf}=DATA_CONNECTOR;
 box('coal',[(start+end)/2,y-.215,z],[end-start,.42,DATA_BRIDGE.hz*2-.09],0,.092);
 const treadCount=Math.ceil((end-start)/.75),tile=(end-start)/treadCount;
 for(let i=0;i<treadCount;i++){
  const x=start+(i+.5)*tile;
  box('steel',[x,y-.015,z],[tile-.036,.053,5.25],0,0);
  if(i%3===0)for(const d of [-1,1])box('blue',[x,y+.019,z+d*2.39],[.24,.021,.070],0,0);
 }
 for(const x of [start,end]){
  box('thresholdSteel',[x,y+.022,z],[.30,.025,5.20],0,0);
  for(const zz of [-2.42,-1.22,1.22,2.42])for(const side of [-1,1])
   box('dark',[x+side*.10,y+.038,z+zz],[.037,.011,.049],0,0);
 }
 for(const s of [-1,1]){
  const rz=z+s*railHalf;
  for(const h of [.51,1.17])rod('thresholdSteel',[65.65,y+h,rz],[74.92,y+h,rz],h>1?.048:.036);
  box('thresholdSteel',[70.25,y+.14,rz],[9.22,.22,.075],0,0);
  for(let n=0;n<6;n++){
   const x=65.65+n*1.85;
   rod('iron',[x,y+.023,rz],[x,y+1.19,rz],.044);
   box('thresholdSteel',[x,y+.047,rz],[.19,.068,.17],0,0);
  }
  // Tie the visible bridge edge into the solid nave endwall, not empty air.
  box('thresholdSteel',[72.98,y-.4,rz],[3.74,.26,.24],0,.055);
  rod('steel',[71.67,y-.37,rz],[74.94,y-1.56,z+s*3.6],.141);
  box('coal',[75.02,y-1.55,z+s*3.64],[.25,.65,.74],0,.069);
  // Entry portal outside usable width; the leaves sit open in wall pockets.
  const w=z+s*3.08;
  box('coal',[wallPortal,y+2.66,w],[.65,5.32,.36],0,.095);
  box('thresholdSteel',[wallPortal-.37,y+2.56,w],[.16,4.89,.25],0,.047);
  box('dark',[wallPortal+.15,y+2.53,z+s*4.96],[.28,5.07,3.48],0,.085);
  box('steel',[wallPortal-.052,y+2.36,z+s*4.54],[.27,4.54,2.66],0,.09);
  box('thresholdSteel',[wallPortal-.226,y+1.28,z+s*3.57],[.093,.80,.11],0,0);
  for(const h of [1.14,3.95]){
   box('coal',[wallPortal-.215,y+h,z+s*4.74],[.13,.14,2.29],0,.026);
  }
  box('coal',[westPortal,y+2.58,z+s*2.69],[.48,5.16,.25],0,.074);
  box('thresholdSteel',[westPortal,y+.18,z+s*2.69],[.69,.36,.36],0,.049);
  box('thresholdSteel',[(westPortal+wallPortal-.20)/2,y+4.62,z+s*2.21],
   [wallPortal-.20-westPortal,.13,.295],0,.052);
  rod('iron',[westPortal,y+4.75,z+s*2.21],[wallPortal-.20,y+4.75,z+s*2.21],.071);
  for(let i=0;i<5;i++){
   const x=westPortal+i*1.86;
   box('dark',[x,y+4.77,z+s*2.21],[.14,.19,.30],0,0);
  }
  rod('iron',[wallPortal-.20,y+4.75,z+s*2.21],[wallPortal-.20,y+4.75,z+s*3.41],.071);
 }
 for(const x of [westPortal,wallPortal]){
  // A housing above the moving-door clearance, with the light bonded beneath.
  box('coal',[x,y+5.15,z],[.48,.48,6.39],0,.089);
  box('thresholdSteel',[x-.04,y+4.92,z],[.51,.19,4.46],0,.058);
  box('lens',[x-.08,y+4.80,z],[.28,.037,4.07],0,0);
 }
 const header=document.createElement('canvas');header.width=512;header.height=96;
 const hc=header.getContext('2d');hc.fillStyle='#121d24';hc.fillRect(0,0,512,96);
 hc.strokeStyle='#426273';hc.strokeRect(5,5,502,86);
 hc.fillStyle='#c9eff6';hc.font='bold 35px monospace';hc.fillText('08  ARCHIVES D’ORDRE',26,61);
 const headerTex=new T.CanvasTexture(header);headerTex.colorSpace=T.SRGBColorSpace;
 const tag=new T.Mesh(new T.PlaneGeometry(2.35,.44),new T.MeshBasicMaterial({map:headerTex,toneMapped:false}));
 tag.position.set(wallPortal-.29,y+5.16,z);tag.rotation.y=-Math.PI/2;group.add(tag);
 const floor=DATA_FLOOR;
 box('coal',[floor.x,y-.20,z],[floor.hx*2,.40,floor.hz*2],0,.19);
 const fields=staggeredDeckPanels(floor.hz*2-.036,floor.hx*2-.04,{laneWidth:2.22,span:3.55,phase:21});
 for(const q of fields)box('floorAlloy',[floor.x+q.z,y-.015,z+q.x],[q.d-.022,.043,q.w-.018],0,0);
 for(const side of [-1,1]){
  for(let i=0;i<16;i++){
   const x=76.7+i*3.52,zz=z+side*4.85;
   box('tread',[x,y+.015,zz],[3.17,.029,.81],0,0);
   box(i>=8&&i%2?'rose':'blue',[x,y+.032,zz+side*.30],[.68,.016,.075],0,0);
   for(const end of [-1,1])box('thresholdSteel',[x+end*1.43,y+.037,zz],[.064,.013,.26],0,0);
  }
  rod('steel',[76.1,y-.30,z+side*9.56],[133.6,y-.30,z+side*9.56],.16);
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
   rod('thresholdSteel',a,b,j%2?.23:.33);
   rod('acoustic',[a[0]+.37,a[1]+.59,a[2]],[b[0]+.37,b[1]+.59,b[2]],.27);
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
 const portalX=DATA_OUT.naveEdge-.13;
 for(const side of [-1,1]){
  const rz=z+side*2.85;
  box('coal',[portalX,y+2.53,rz],[.51,5.06,.40],0,.078);
  box('thresholdSteel',[portalX-.295,y+2.54,rz],[.13,4.92,.31],0,.065);
  box('dark',[portalX,y+2.48,z+side*4.52],[.35,4.86,3.00],0,.078);
  box('steel',[portalX-.20,y+2.31,z+side*4.23],[.21,4.36,2.29],0,.083);
  box('thresholdSteel',[portalX-.336,y+1.23,z+side*3.48],[.09,.72,.10],0,0);
  const a=DATA_OUT.railStart,b=DATA_OUT.railEnd,rr=z+side*DATA_OUT.railHalf;
  for(const h of [.48,1.12])rod('thresholdSteel',[a,y+h,rr],[b,y+h,rr],h>.7?.053:.039);
  box('thresholdSteel',[(a+b)/2,y+.14,rr],[b-a,.23,.070],0,0);
  for(const x of [a,(a+b)/2,b]){
   rod('iron',[x,y+.034,rr],[x,y+1.14,rr],.048);
   box('thresholdSteel',[x,y+.05,rr],[.18,.08,.17],0,0);
  }
  rod('iron',[portalX-.13,y+4.96,z+side*2.59],[DATA_OUT.factoryFace,y+4.96,z+side*2.59],.069);
 }
 box('coal',[portalX,y+5.20,z],[.76,.56,6.21],0,.10);
 box('lens',[portalX-.40,y+5.09,z],[.08,.087,3.55],0,0);
 box('thresholdSteel',[DATA_OUT.naveEdge,y+.025,z],[.34,.031,5.18],0,0);
 // One shared optical and cooling backbone per side, now feeding all 14 bays.
 const serviced=DATA_RACKS;
 const fixtures=addCathedralPracticals(T,{add,box,rod,z,y,low});
 addCathedralFloorGlancingLight(T,group,serviced,y,low);
 const fanRing=(key,r,t,x,v,zz)=>add(new T.TorusGeometry(r,t,low?3:5,low?8:15),key,matrix([x,v,zz],[0,0,0]));
 buildDataRackServices(serviced,y,{box,rod,ring:fanRing,low});
 // The central octagonal plinth and doubled magenta ring suspend the main data crystal.
 const coreStages=[[y+.43,5.08],[y+1.12,4.52],[y+1.94,4.39],[y+2.82,4.28],[y+3.46,4.10]];
 for(const [i,[cy,r]] of coreStages.entries()){
  rod(i%2?'thresholdSteel':'coal',[cx,cy-.46,z],[cx,cy+.43,z],r,r*.94);
 }
 for(let i=0;i<10;i++){
  const a=i/10*tau,c=Math.cos(a),q=Math.sin(a),rot=Math.PI/2-a;
  const at=(d,h)=>[cx+d*c,y+h,z+d*q];
  box('thresholdSteel',at(4.44,.19),[.96,.28,.97],rot,.067);
  box('dark',at(4.11,1.33),[.88,.96,.43],rot,.065);
  for(let j=0;j<4;j++)box('iron',at(4.345,1.04+j*.14),[.66,.047,.048],rot,0);
  box(i%2?'blue':'rose',at(4.36,1.797),[.45,.058,.035],rot,0);
  for(const s of [-1,1]){
   const off=.13*s;
   const q0=[cx+(4.63+off)*c,y+.14,z+(4.63+off)*q];
   const q1=[cx+(4.63+off)*c,y+.59,z+(4.63+off)*q];
   const q2=[cx+(4.22+off)*c,y+.94,z+(4.22+off)*q];
   rod('iron',q0,q1,.059);rod('iron',q1,q2,.059);
  }
  rod('steel',at(4.03,2.52),at(3.48,7.22),.293,.198);
  rod(i%2?'rose':'blue',at(4.11,3.21),at(3.59,7.08),.049);
  box('thresholdSteel',at(4.02,2.73),[.73,.34,.47],rot,.044);
 }
 for(const [j,[cy,r]] of [[y+9.09,4.38],[y+18.28,7.36],[y+19.10,7.54]].entries()){
  ring('steel',r,.25,cx,cy,z);ring('rose',r-.12,.093,cx,cy-.12,z);ring('iron',r+.46,.12,cx,cy+.43,z);
  for(let n=0;n<12;n++){
   const a=n/12*tau,c=Math.cos(a),s=Math.sin(a);
   rod('steel',[cx+c*(r+.37),cy-.26,z+s*(r+.37)],[cx+c*(r-.41),cy+.77,z+s*(r-.41)],.094);
   if(j===1&&n%3===0)rod('coal',[cx+c*r,cy+.14,z+s*r],[cx+c*(r+1.67),y+22.1,z+s*(r+1.67)],.244);
  }
 }
 const yFrame=y+14.28;
 ring('thresholdSteel',4.38,.173,cx,yFrame,z);
 ring('rose',4.28,.031,cx,yFrame-.117,z);
 for(let i=0;i<8;i++){
  const a=(i+.5)*tau/8,at=(r,h)=>[cx+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  rod('thresholdSteel',at(4.34,9.12),at(4.37,18.33),.094);
  rod('thresholdSteel',at(4.37,18.33),at(7.14,18.33),.107);
  rod('iron',at(4.38,14.18),at(4.38,14.49),.158);
  if(i%2===0)rod('statusRed',at(4.25,14.58),at(4.25,15.92),.033);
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
 // Routine displays are bolted to rack faces, not projected over the public floor.
 // The floating monoliths and GAB-1 / CAR-14 remain unchanged narrative elements.
 const displays=[];
 for(const [i,[title,pink]] of [
  ['CARTE / FLUX HELIX',true],['ORDRE / NŒUDS ACTIFS',true],
  ['AEGIS / JOURNAL TECHNIQUE',false],['ARCHIVES / ACCÈS LOCAL',false],
  ['CONVERGENCE / TÉLÉMÉTRIE',true],['ATELIER / LIAISON',false]
 ].entries()){
  const rack=DATA_RACKS[DATA_DISPLAY_BAYS[i]],p=dataDisplayMount(rack,y);
  box('thresholdSteel',[p.x,p.h,p.z+rack.side*.027],[p.w,1.66,.114],0,.043);
  box('dark',[p.x,p.h,p.z-rack.side*.039],[p.w-.17,1.53,.036],0,.013);
  const mat=new T.MeshBasicMaterial({map:chart(T,title,pink),side:T.FrontSide,toneMapped:false,color:0xb8c3d0});
  const m=new T.Mesh(new T.PlaneGeometry(p.w-.24,p.d-.14),mat);
  m.position.set(p.x,p.h,p.z-rack.side*.063);m.rotation.y=p.yaw;group.add(m);displays.push(m);
 }
 // The archive console remains at its existing action and collision site.
 const archiveConsole=buildArchiveConsole(T,group,mats,{box,rod});
 const exitZ=z+1.54;
 box('coal',[DATA_END.x,y+.55,exitZ],[.70,1.17,.69],Math.PI*.5,.13);
 box('steel',[DATA_END.x,y+1.15,exitZ],[.98,.27,.68],Math.PI*.5,.08);
 const exitDisplay=new T.Mesh(new T.PlaneGeometry(.74,.37),new T.MeshBasicMaterial({map:chart(T,'ATELIER 09',false),toneMapped:false,side:T.DoubleSide}));
 exitDisplay.position.set(DATA_END.x-.24,y+1.31,exitZ);exitDisplay.rotation.set(0,-Math.PI/2,0);group.add(exitDisplay);
 const count=(batch.build(group),batch.meshes.length);for(const q of batch.items)q.geometry.dispose();batch.items.length=0;
 batch=new Assembly();
 for(let i=0;i<8;i++){
  const x=77.2+i*7.58;
  box('coal',[x,y+23.06,z],[7.53,.61,39.65],0,.20);
  box('acoustic',[x,y+22.61,z],[5.98,.29,39.51],0,.18);
  for(const s of [-1,1])box('thresholdSteel',[x+s*2.83,y+22.447,z],[.14,.033,37.42],0,0);
 }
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
 const light=new T.PointLight(0xf34572,81,27,1.53);light.position.set(cx,y+7.86,z);group.add(light);
 if(!low){const fill=new T.PointLight(0xb7d2ef,53,28,1.60);fill.position.set(cx-7,y+14.58,z+7.49);group.add(fill);}
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 return {stats:()=>({sourceConcept:8,fixtures,servicedRacks:serviced.length,serviceTrays:2,racks:DATA_RACKS.length,monoliths:jewels.length,displays:displays.length,companions:companions.length,archiveSignal:archiveConsole.signal(),batches:count}),update(time,state,{near=true,cutaway=false}={}){
  group.visible=near;roof.visible=!cutaway;if(!near)return;
  const t=reduced?.matches?1:time,p=state.position;
  archiveConsole.update(state);
  beam.material.opacity=.45+.138*Math.sin(t*1.5)+p*.18;
  for(const j of jewels){j.r.rotation.y=t*(.22+j.i*.032);j.r.position.y=j.base+.23*Math.sin(t*.43+j.i);j.inner.rotation.set(t*.29,-t*.47,t*.28);}
  for(const [i,m] of displays.entries())m.material.color.setScalar(.68+.045*Math.sin(t*.61+i*1.45)+.12*p);
  for(const q of companions){
   q.r.visible=state.pweis?(q.i===0?state.active:state.phase!=='gab'):state.active;q.r.position.set(DATA_CONTROL.x+.39+q.i*.73,y+1.90+Math.sin(t*1.70+q.i)*.15,z+(q.i?-.85:2.50));
   q.r.rotation.y=-Math.PI*.5+.15*Math.sin(t*.8);q.m.update(.025,{pulse:state.pweis?(q.i===0?Math.min(1,p*2.45/1.2):Math.max(0,(p*2.45-1.2)/1.25)):p});
  }
  for(const e of fog){const v=.5+.5*Math.sin(t*.39+e.phase);e.s.position.set(e.x+v*1.23,y+.47+v*1.07,e.z+v*1.15);e.s.scale.set(6.6+v*3.5,2.8+v*1.5,1);e.s.material.opacity=.46*v;}
 }};
}
