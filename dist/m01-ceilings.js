import {addM01CoreRoomFittings} from './m01-core-room-fittings.js';
import {Assembly,bevelBox,matrix} from './geo.js';
import {addM01ServiceRoofs} from './m01-service-roofs.js';
import {M01_ROOF_PATCHES,M01_CEILING_ROOMS} from './m01-ceiling-layout.js';

export function createCampaignCeilings(T,parent,maps,{quality='auto'}={}){
 const root=new T.Group();root.name='VESPER / toitures et réseaux suspendus';parent.add(root);
 const a=new Assembly();let tiles=0,pipes=0,beams=0,fixtures=0;
 const box=(m,w,h,d,x,y,z,r=0)=>a.add(r?bevelBox(w,h,d,r,1):new T.BoxGeometry(w,h,d),m,matrix([x,y,z]));
 const rod=(m,p,q,r=.03)=>a.limb(m,p,q,r,r,8);
 for(const p of M01_ROOF_PATCHES)box(maps[p.material],p.w,p.h,p.d,p.x,p.y,p.z,.035);
 const serviceRoofs=addM01ServiceRoofs(T,a,{roof:maps.steel,seam:maps.dark,gable:maps.concrete});
 const workLight=new T.MeshStandardMaterial({color:0xc2b59b,emissive:0xc39357,emissiveIntensity:.46,roughness:.43});
 const cleanLight=new T.MeshStandardMaterial({color:0xd9e6df,emissive:0xb1ddd1,emissiveIntensity:.42,roughness:.43});
 const labEnamel=maps.steel.clone();
 labEnamel.color.setHex(0x637d83);labEnamel.metalness=.22;labEnamel.roughness=.74;
 let laboratoryPanels=0,laboratoryOutlets=0;
 for(const room of M01_CEILING_ROOMS){
  const {x,z,w,d,y,roofY}=room,nx=Math.ceil(w/2.4),nz=Math.ceil(d/2.4),sx=w/nx,sz=d/nz;
  if(room.id==='workshop'){
   // The repair hall is not an office: keep the structure open and run wiring on it.
   for(const xx of [x-w*.37,x,x+w*.37]){
    box(maps.steel,.28,.18,d,xx,roofY-.16,z,.016);
    for(let k=1;k<d;k+=5.4){
     const zz=z-d/2+k;
     box(maps.dark,.26,.117,2.1,xx,y-.04,zz,.022);
     box(workLight,.15,.043,1.79,xx,y-.116,zz,.013);
     for(const q of [-1,1])box(maps.steel,.24,.055,.11,xx,y-.139,zz+q*.69);
     rod(maps.steel,[xx,y-.01,zz-.81],[xx,roofY-.19,zz-.81],.014);
     rod(maps.steel,[xx,y-.01,zz+.81],[xx,roofY-.19,zz+.81],.014);
     fixtures++;
    }
   }
   for(let j=1;j<d;j+=3.8){box(maps.rust,w,.048,.29,x,roofY-.074,z-d/2+j);beams++;}
   continue;
  }
  // Suspended T grid. Missing panels reveal ducts; the structural roof stays closed.
  for(let i=0;i<=nx;i++)box(maps.steel,.035,.06,d,x-w/2+i*sx,y,z);
  for(let j=0;j<=nz;j++)box(maps.steel,w,.06,.035,x,y,z-d/2+j*sz);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   // A continuous service strip exposes the real pipe run and ductwork.
   if(Math.abs(-w/2+(i+.5)*sx)<1.55||(i*7+j*3+nx)%11===0)continue;
   box(maps.plaster,sx-.055,.035,sz-.055,x-w/2+(i+.5)*sx,y+.045,z-d/2+(j+.5)*sz);tiles++;
  }
  for(let j=0;j<=Math.floor(d/5);j++){
   const zz=z-d/2+.25+j*5;
   // I beams with web and two flanges, seated on walls rather than floating.
   box(maps.rust,w,.045,.23,x,roofY-.04,zz);box(maps.steel,w,.045,.23,x,roofY-.21,zz);box(maps.steel,w,.15,.045,x,roofY-.125,zz);beams++;
   for(const xx of [x-w*.32,x+w*.32])rod(maps.steel,[xx,y,zz],[xx,roofY-.21,zz],.012);
  }
  // Coupled service pipes and a rectangular ventilation trunk above the grid.
  for(const offset of [-.65,.65]){
   const xx=x+offset,yy=y+.16;
   rod(maps.steel,[xx,yy,z-d/2],[xx,yy,z+d/2],.065);pipes++;
   for(let j=0;j<d;j+=3.6){
    const zz=z-d/2+j;
    rod(maps.rust,[xx,yy,zz-.045],[xx,yy,zz+.045],.087);
    rod(maps.dark,[xx-.13,yy+.06,zz],[xx+.13,yy+.06,zz],.015);
   }
  }
  if(room.id==='triage'||room.id==='connector'){
   for(let k=1.8;k<d;k+=4.2){
    const zz=z-d/2+k;
    box(maps.dark,.37,.09,.96,x,y-.029,zz,.018);
    box(cleanLight,.29,.033,.82,x,y-.086,zz,.01);fixtures++;
   }
  }
  box(maps.steel,.45,.13,d,x+1.25,y+.18,z,.025);
  for(let j=0;j<d;j+=2.4)box(maps.dark,.48,.014,.035,x+1.25,y+.11,z-d/2+j);
 }
 // Laboratory 07: fit the lower envelope to the existing wall planes, not
 // across the 6.6 m south/north openings or the link to triage in the west.
 for(let i=0;i<8;i++){
  const zz=51.44+i*2.445;
  box(labEnamel,.045,1.10,2.38,9.698,.65,zz,.010);
  box(maps.dark,.060,.072,2.39,9.689,.095,zz,.009);
  laboratoryPanels++;
 }
 box(maps.steel,.082,.070,19.5,9.674,1.228,60,.014);
 for(const side of [-1,1]){
  const face=60+side*9.693;
  for(const x of [-7.88,-5.27,5.27,7.88]){
   box(labEnamel,2.53,1.10,.044,x,.65,face,.010);
   box(maps.dark,2.53,.072,.062,x,.095,face-side*.012,.008);
   laboratoryPanels++;
  }
  for(const x of [-6.65,6.65]){
   box(maps.steel,6.56,.092,.088,x,1.225,face-side*.034,.014);
   box(maps.steel,6.57,.108,.13,x,5.05,face-side*.056,.015);
  }
 }
 box(maps.steel,.13,.108,19.44,9.653,5.05,60,.015);
 // Exterior wall has no door: use fixed service outlets to convey its role.
 for(const z of [54.20,59.95,65.72]){
  box(maps.dark,.076,.24,.64,9.64,1.47,z,.022);
  for(const q of [-1,0,1]){
   const zz=z+q*.17;
   rod(q?maps.steel:maps.rust,[9.608,1.47,zz],[9.537,1.47,zz],.048);
   rod(maps.dark,[9.538,1.47,zz],[9.527,1.47,zz],.024);
  }
  laboratoryOutlets++;
 }
 // Existing full-height walls receive finishes on the room-side faces only.
 for(const side of [-1,1]){
  const face=-23.5+side*.203;
  for(let i=0;i<5;i++){
   const zz=55+2*i;
   box(maps.plaster,.026,1.20,1.97,face,.66,zz);
   box(maps.dark,.045,.080,1.97,face+side*.017,.11,zz);
  }
  box(maps.steel,.050,.065,9.98,face+side*.021,1.31,59,.006);
 }
 for(let z=25;z<=33;z+=2){
  box(maps.dark,.029,.80,1.97,-53.83,.48,z);
  box(maps.steel,.049,.091,1.97,-53.805,.92,z,.008);
 }
 const coreRoomFittings=addM01CoreRoomFittings(T,a,{...maps,amber:maps.amber||workLight,white:maps.white||cleanLight},labEnamel);
 a.mount(root);a.setLevel(1);root.traverse(o=>{if(o.isMesh){o.castShadow=quality!=='low';o.receiveShadow=true;}});
 return {root,stats(){let triangles=0,draws=0;root.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return {serviceRoofs,rooms:M01_CEILING_ROOMS.length,roofPatches:M01_ROOF_PATCHES.length,tiles,pipes,beams,fixtures,laboratoryPanels,laboratoryOutlets,coreRoomFittings,triangles,draws};},dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());workLight.dispose();cleanLight.dispose();labEnamel.dispose();}};
}
