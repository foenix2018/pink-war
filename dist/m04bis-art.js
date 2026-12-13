import {porticoLightPlan,PORTICO_ROOF_LIGHT,PORTICO_CUBBIES,PORTICO_LANTERN_TRIMMERS} from './m04-portico-skylight.js';
import {createContactShadows} from './contact-shadows.js';
import {paintRingWorkstations,ringWorkstationLamps,createRingWorkShadows,prioritizeRingLights} from './m04-ring-workstations.js';
import {addNorthGallery} from './m04-north-gallery.js';
import {directionToSun,mountDaylightBays,planNorthlights} from './campaign-aperture-daylight.js';
import {createNeriticSurface} from './neritic-surface.js?v=pw-water-2';
import {buildStationFabric, suspendedSurveyDrone} from './m04-station-fabric.js';
import {Assembly,bevelBox,limb,loft,matrix} from './geo.js';
import {AREAS,DOORS,FLOORS,OBJECTIVE_STATIONS,SEQUENCES,areaAt} from './m04bis-layout.js?v=janus-station-2';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {m04HangarRoofPlan,m04HangarLantern} from './m04-hangar-roof.js';
import {M04_BASE_PANELS} from './m04-floor-finish.js';
import {reserveM04WetPatch} from './m04bis-surface-stability.js';
import {createElectricPortal,PORTAL_CLOSE_SECONDS} from './electric-portal.js';

export function createM04BisArt(T,scene,{quality='normal',compact=false,onPortalClose=()=>{},webgpu=false}={}){
 const low=compact||quality==='low',root=new T.Group();root.name='JANUS / 4 bis / environnement indépendant';scene.add(root);
 scene.background=new T.Color(0x6a747d);scene.fog=new T.FogExp2(0x768089,low?.006:.0047);
 const sun=new T.DirectionalLight(0xf4f3ef,1.48);sun.position.set(-34,62,20);scene.add(sun,sun.target,new T.HemisphereLight(0xd4dae1,0x50545c,1.42));
 const load=new T.TextureLoader(),tasks=[];
 tasks.push(new Promise(resolve=>{load.load('./assets/cc0-m03-env/convoi-overcast.webp',sky=>{
  sky.name='JANUS / ciel couvert CC0';sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace;
  scene.background=sky;scene.backgroundRotation.y=.88;scene.environment=sky;scene.environmentIntensity=.26;scene.backgroundIntensity=1.30;scene.backgroundBlurriness=.012;resolve();
 },undefined,resolve);}));

 function tex(file,srgb=false,folder='cc0'){let t;tasks.push(new Promise(resolve=>{t=load.load('./assets/'+folder+'/'+file,resolve,undefined,()=>resolve(null));}));t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=low?4:8;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;return t;}
 const photo=(prefix,c,m,r,b=.3)=>new T.MeshStandardMaterial({color:c,map:tex(prefix+'_diff_512.jpg',true),normalMap:tex(prefix+'_normal_512.jpg'),normalScale:new T.Vector2(b,b),roughness:r,metalness:m});
 const metal=(c,roughness=.54,metalness=.6)=>new T.MeshStandardMaterial({color:c,roughness,metalness});
 const lit=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const glass=new T.MeshPhysicalMaterial({color:0x788782,metalness:.2,roughness:.36,opacity:.35,transparent:true,depthWrite:false,side:T.DoubleSide});
 const M={
  concrete:photo('concrete_floor',0xb3bdc8,.10,.60),asphalt:photo('asphalt_03',0x929dad,.20,.53,.18),
  roof:photo('corrugated_iron',0x667587,.55,.72,.24),
  iron:metal(0x354151),steel:metal(0x86939b,.39,.62),black:metal(0x18212a,.78,.28),yellow:metal(0xad782c,.58,.41),
  red:metal(0x6d2921,.58,.39),ivory:metal(0xa6a7a0,.67,.23),blue:metal(0x3c596b,.54,.42),rubber:metal(0x1d2123,.89,.02),
  amber:lit(0xffbc79),white:lit(0xdce9fd),cyan:lit(0x589dae),violet:lit(0xed83be),alert:lit(0xb83229),glass
 };
 // Exposed walls and flooring have distinct scans. Keep the albedo, relief and
 // roughness registered to the same physical surface.
 M.concrete.roughnessMap=tex('concrete_floor_rough_512.jpg');
 M.asphalt.roughnessMap=tex('asphalt_03_rough_512.jpg');
 const masonry=new T.MeshStandardMaterial({color:0xb8b3a7,map:tex('concrete_wall_008_diff_1024.jpg',true,'m04'),
  normalMap:tex('concrete_wall_008_nor_1024.jpg',false,'m04'),roughnessMap:tex('concrete_wall_008_rough_512.jpg',false,'m04'),
  normalScale:new T.Vector2(.43,.43),roughness:.89,metalness:.015});
 M.rust=new T.MeshStandardMaterial({color:0x9ca6ad,map:tex('metal_plate_02_diff_1024.jpg',true,'m04'),
  normalMap:tex('metal_plate_02_nor_1024.jpg',false,'m04'),roughnessMap:tex('metal_plate_02_rough_512.jpg',false,'m04'),
  normalScale:new T.Vector2(.27,.27),metalness:.49,roughness:.72});
 const enamel=new T.MeshStandardMaterial({map:tex('station-markings.webp',true,'m04bis'),roughness:.72,metalness:.18});
 const pink=metal(0x9d3e60,.61,.27);
 const archiveDisplay=tex('archive-display.webp',true,'m04bis');
 const runoff=createNeriticSurface(T,{webgpu,low,profile:'runoff',puddle:true,swell:0,color:0x374756,skyColor:0x8f9db6,flow:.34,exposure:.43,opacity:.60,refraction:false});
 const damp=runoff.material;damp.polygonOffset=true;damp.polygonOffsetFactor=-1;damp.polygonOffsetUnits=-1;
 const apron=new T.MeshStandardMaterial({color:0xb1bec6,map:tex('concrete_floor_worn_001_diff_1024.jpg',true,'m04'),
  normalMap:tex('concrete_floor_worn_001_nor_1024.jpg',false,'m04'),roughnessMap:tex('concrete_floor_worn_001_rough_512.jpg',false,'m04'),
  normalScale:new T.Vector2(.31,.31),metalness:.025,roughness:.72});
 const platform=apron.clone();platform.color.setHex(0x69717a);platform.roughness=.46;platform.metalness=.07;
 const courtFloor=M.asphalt.clone();courtFloor.color.setHex(0xa6a7ab);courtFloor.roughness=.54;courtFloor.metalness=.13;
 // A small generated relief map gives the walkable deck pressed diamonds rather than deep roof corrugation.
 function pressedDeckNormal(){
  const n=96,period=12,data=new Uint8Array(n*n*4);
  const height=(x,y)=>{
   x=(x+n)%n;y=(y+n)%n;
   const ix=Math.floor(x/period),iy=Math.floor(y/period),u=x%period-5.5,v=y%period-5.5;
   const sign=(ix+iy)%2?-1:1,s=(u+sign*v)*.7071,t=(u-sign*v)*.7071;
   return 1.24*Math.max(0,1-Math.abs(s)/4.4-Math.abs(t)/1.82);
  };
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const dx=height(x-1,y)-height(x+1,y),dy=height(x,y-1)-height(x,y+1),ln=Math.hypot(dx,dy,2.1),i=(y*n+x)*4;
   data[i]=128+127*dx/ln;data[i+1]=128+127*dy/ln;data[i+2]=128+127*2.1/ln;data[i+3]=255;
  }
  const map=new T.DataTexture(data,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3,3);
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
  return map;
 }
 const catwalkFloor=photo('rusty_painted_metal',0x90979d,.34,.49,.38);
 catwalkFloor.normalMap=pressedDeckNormal();catwalkFloor.roughnessMap=tex('rusty_painted_metal_rough_512.jpg');
 const ringFloor=M.concrete.clone();ringFloor.color.setHex(0x7d838a);ringFloor.roughness=.54;ringFloor.metalness=.10;
 const technicalFloor=apron.clone();technicalFloor.color.setHex(0x747879);technicalFloor.roughness=.51;technicalFloor.metalness=.10;
 const shopFloor=apron.clone();shopFloor.color.setHex(0x7d7e83);shopFloor.roughness=.50;shopFloor.metalness=.075;
 const inspection=apron.clone();inspection.color.setHex(0x6a7075);inspection.roughness=.49;inspection.metalness=.055;
 const castWall=masonry.clone();castWall.color.setHex(0x818080);castWall.roughness=.71;
 const wetPatches=[];
 const regions=new Map(),lights=[],doors=new Map(),controls=new Map(),portals=[],reactorFX=[];
 let power=1,targetPower=1,pieces=0,triangles=0,sectionOverride=null;
 const visibleFrom={
  quai:['quai','sas','cour','enceinte'],sas:['quai','sas','cour','enceinte'],cour:['quai','sas','cour','hangar','atelier','maintenance','enceinte'],
  hangar:['hangar','cour','enceinte'],atelier:['atelier','relais-est','cour','enceinte'],'relais-est':['relais-est','atelier','cour','enceinte'],
  maintenance:['cour','maintenance','anneau','archive','portique','enceinte'],anneau:['anneau','archive','portique','maintenance','enceinte'],
  portique:['anneau','archive','portique','maintenance','enceinte']
 };
 let lastRegion=null,lightTick=-1;
 const viewDirection=new T.Vector3();
 const pools=Array.from({length:low?3:5},()=>{const l=new T.PointLight(0xffc19b,0,13,1.78);scene.add(l);return l;});
 const region=id=>{if(!regions.has(id)){const a=new Assembly(),group=new T.Group();group.name='JANUS / '+id;root.add(group);regions.set(id,{a,group});}return regions.get(id);};
 let workShadows=null,porticoSun=null,porticoShadows=null;
 const racksByHall=new Map();
 function rackBatch(z){
  const key=z<28?'sud':'nord';
  if(!racksByHall.has(key)){
   const a=new Assembly(),group=new T.Group();group.name='JANUS / baies '+key;
   region('atelier').group.add(group);racksByHall.set(key,{a,group});
  }
  return racksByHall.get(key).a;
 }
 const hangarRacks=new Assembly(),hangarRackGroup=new T.Group();
 hangarRackGroup.name='JANUS / berceaux intérieurs';
 region('hangar').group.add(hangarRackGroup);
 const at=(x,z)=>sectionOverride==='rack-hall'?rackBatch(z):sectionOverride==='rack-west'?hangarRacks:region(sectionOverride||areaAt(x,z)||'enceinte').a;
 const windowLeft=new T.Box3(new T.Vector3(-40.7,-.15,24.4),new T.Vector3(-39.25,8.35,31.6));
 const windowRight=new T.Box3(new T.Vector3(39.25,-.15,25.4),new T.Vector3(40.7,8.35,30.6));
 const viewerFrustum=new T.Frustum(),viewProjection=new T.Matrix4();
 const smooth=(x,y)=>Math.min(.022,x/7,y/7);
 function b(mat,x,y,z,w,h,d,r=0,a=null){
  if(Math.min(w,h,d)<=.003)return;
  const g=Math.min(w,h,d)<.16||low&&Math.min(w,h,d)<.30?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,smooth(w,Math.min(h,d)),1);
  if(mat.map){
   // Project each face at metre scale; bevel-box UVs otherwise stretch the narrow
   // centre strip over most of a wall. Local sign/rotation follows the part.
   const {uv,position,normal}=g.attributes;
   for(let i=0;i<uv.count;i++){
    const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
    const u=nx>ny&&nx>nz?position.getZ(i):position.getX(i);
    const v=ny>=nx&&ny>=nz?position.getZ(i):position.getY(i);
    uv.setXY(i,(u+x*.13)/2.8,(v+z*.17)/2.8);
   }
  }
  (a??at(x,z)).add(g,mat,matrix([x,y,z],[0,r,0]));g.dispose();
 }
 function pipe(mat,a,c,r=.068,rr=r,group=null){const g=limb(a,c,r,rr,low?7:10);(group??at(a[0],a[2])).add(g,mat);g.dispose();}
 function poly(mat,points,r=.059){for(let i=1;i<points.length;i++)pipe(mat,points[i-1],points[i],r);}
 const bolt=(x,y,z,r=.035,ray=1)=>pipe(M.steel,[x,y,z],[x,y+ray*.035,z],r);
 function light(x,y,z,color=0xffc18c,intensity=11,distance=11,orientation=0,accent=false){
  b(M.black,x,y,z,.77,.13,.36,orientation);b(M[ color===0xffc18c?'amber':'white'],x,y-.08,z,.67,.035,.23,orientation);
  lights.push({x,y:y-.20,z,color,intensity,distance,accent});
 }
 function line(x,z,w,d,mat=M.yellow,y=.016){b(mat,x,y,z,w,.012,d);}
 function grat(x,y,z,w,d,axis='z'){
  b(M.black,x,y-.02,z,w,.065,d);
  const n=Math.min(36,Math.ceil((axis==='z'?d:w)*6));
  for(let i=0;i<n;i++){const f=(i+.5)/n-.5;b(M.iron,x+(axis==='z'?0:f*w),y+.025,z+(axis==='z'?f*d:0),axis==='z'?w:.034,.025,axis==='z'?.034:d);}
 }
 function rail(x1,z1,x2,z2,y,h=1.05,mat=M.red){
  const n=Math.max(1,Math.ceil(Math.hypot(x2-x1,z2-z1)/1.52));
  for(let i=0;i<=n;i++){const f=i/n,x=x1+(x2-x1)*f,z=z1+(z2-z1)*f;pipe(mat,[x,y+.035,z],[x,y+h,z],.042);b(M.steel,x,y+.027,z,.17,.052,.17);}
  for(const zOff of [h,h*.53])pipe(mat,[x1,y+zOff,z1],[x2,y+zOff,z2],.039);
 }
 function cabinet(x,y,z,w,h,d,{paint=M.iron,sides=2,yaw=0,button=null}={}){
  const a=region(sectionOverride||areaAt(x,z)||'enceinte').a;
  const pos=(u,v,k)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*k,y+v,z-Math.sin(yaw)*u+Math.cos(yaw)*k];
  const B=(mat,u,v,k,sx,sy,sz)=>b(mat,...pos(u,v,k),sx,sy,sz,yaw,a);
  B(M.black,0,.068,0,w,.136,d);B(paint,0,h*.53,0,w,h*.91,d);
  B(M.steel,0,h-.065,0,w+.022,.13,d+.025);
  for(let i=0;i<sides;i++){const u=(-.5+(i+.5)/sides)*w;B(M.black,u,h*.51,d*.501,w/sides-.016,h*.83,.042);B(paint,u,h*.51,d*.539,w/sides-.072,h*.79,.036);
   B(M.steel,u+w*.14/sides,h*.58,d*.57,.034,.21,.062);
   for(let j=0;j<5;j++)B(M.black,u,h*.18+j*.048,d*.565,w/sides*.72,.025,.013);
   B(M.alert,u,h*.78,d*.565,.037,.026,.018);}
  if(button){
   const q=new T.Mesh(bevelBox(.12,.068,.015,.008,1),M.alert.clone());q.position.set(...pos(0,h*.73,d*.575));q.rotation.y=yaw;root.add(q);
   const p1=pos(-.04,h*.58,d*.60),p2=pos(.13,h*.67,d*.63);
   pipe(M.red,p1,p2,.039,.037,a);controls.set(button,{q,done:false,powered:false,available:false});
  }
 }
 function trunk(x,y,z,w,h,d){
  b(M.iron,x,y+h*.51,z,w,h*.89,d);b(M.blue,x,y+h*.90,z,w+.055,h*.19,d+.055);
  for(const u of [-.38,.38]){b(M.black,x+u*w,y+.5*h,z,.082,h,d+.06);b(M.steel,x+u*w,y+.70*h,z+.53*d,.13,.19,.09);}
  b(M.black,x,y+.49*h,z+d*.52,w*.26,.07,.092);
  for(const u of [-.33,.33])b(M.rubber,x+u*w,y+.04,z,w*.23,.08,d);
 }
 function transformer(x,z,w,d,h,y=0){
  cabinet(x,y,z,w*.76,h*.80,d*.76,{paint:M.blue});
  for(const s of [-1,1])for(let i=0;i<(low?7:11);i++){const f=(i+.5)/(low?7:11)-.5;b(M.iron,x+s*w*.43,y+h*.52,z+f*d*.87,w*.16,h*.71,.065);}
  for(const u of [-.27,0,.27]){pipe(M.steel,[x+u*w,y+h*.74,z],[x+u*w,y+h*.99,z],w*.019);
   for(let j=0;j<4;j++)pipe(M.ivory,[x+u*w,y+h*(.78+j*.06),z],[x+u*w,y+h*(.80+j*.06),z],w*.034);}
 }
 function tank(x,z,r,h,y=0){
  const g=loft([[0,r*.78,r*.78],[.2,r,r],[h*.29,r,r],[h*.84,r,r],[h*.96,r*.82,r*.82],[h,r*.43,r*.43]],low?15:24);
  at(x,z).add(g,M.rust,matrix([x,y,z]));g.dispose();
  for(const v of [.18,.76])pipe(M.steel,[x,y+h*v,z],[x,y+h*v+.12,z],r*1.013);
  for(const u of [-.63,.63])for(const w of [-.52,.52])b(M.black,x+r*u,y+.18,z+r*w,.34,.36,.33);
  poly(M.red,[[x+r*.7,y+h*.70,z],[x+r*1.17,y+h*.70,z],[x+r*1.17,y+.12,z]],.105);
 }
 function bench(x,y,z,w,d){
  b(M.rust,x,y+.90,z,w,.115,d);
  for(const u of [-.43,.43])for(const v of [-.36,.36])b(M.iron,x+w*u,y+.44,z+d*v,.09,.88,.09);
  b(M.black,x,y+.22,z,w*.88,.06,d*.72);
  for(let i=0;i<4;i++){const u=x+(i-1.5)*w/6;b(i%2?M.steel:M.iron,u,y+.99,z+.21*d,.17,.11,.21);b(M.yellow,u-.06,y+1.06,z+.22*d,.047,.046,.16);}
 }
 function screen(x,y,z,mat=M.cyan){
  b(M.iron,x,y+.045,z,.5,.09,.43);b(M.steel,x,y+.20,z,.079,.35,.095);
  b(M.black,x,y+.45,z,.73,.47,.12);b(M.iron,x,y+.45,z+.068,.648,.39,.018);
  for(let j=0;j<5;j++)b(mat,x-(j%2)*.08,y+.52-j*.034,z+.083,.42-(j%2)*.08,.007,.008);
 }
 function columnMachines(x,y,z,w,d,h){
  b(M.black,x,y+.085,z,w,.17,d);
  b(M.rust,x,y+.25,z,w*.91,.22,d*.91);
  b(M.steel,x,y+.385,z,w*.84,.074,d*.84);
  const rad=w*.239;
  pipe(M.black,[x,y+.42,z],[x,y+h-.43,z],rad*.83);
  for(let i=0;i<8;i++){
   const Y=y+.70+i*(h-1.42)/7;
   pipe(M.iron,[x,Y-.105,z],[x,Y+.105,z],rad*1.14);
   if(i%2===0)pipe(M.violet,[x,Y-.021,z],[x,Y+.021,z],rad*1.156);
   for(const k of [-.65,.65])b(M.steel,x+rad*k,Y,z+rad*.809,.105,.17,.12);
  }
  for(const u of [-.43,.43])for(const v of [-.43,.43]){
   const X=x+u*w,Z=z+v*d;
   b(M.iron,X,y+h*.515,Z,.16,h*.91,.17);b(M.steel,X,y+.32,Z,.32,.115,.30);
   for(const Y of [.65,h-.59])b(M.steel,X,y+Y,Z,.22,.115,.24);
   for(const side of [-1,1])pipe(M.iron,[X,y+.43,Z],[X-side*.41,y+1.14,Z-v*.12],.051);
  }
  for(const Y of [h-.42,h-.17]){
   for(const u of [-.43,.43]){
    b(M.steel,x+u*w,y+Y,z,.143,.137,d*.89);
    b(M.steel,x,y+Y,z+u*d,w*.89,.137,.143);
   }
  }
  for(const v of [-.44,.44]){
   b(M.iron,x,y+h-.45,z+v*d,w*.72,.19,.15);
   pipe(M.iron,[x-w*.44,y+h-.98,z+v*d],[x-w*.22,y+h-.42,z+v*d],.045);
   pipe(M.iron,[x+w*.44,y+h-.98,z+v*d],[x+w*.22,y+h-.42,z+v*d],.045);
  }
  for(const k of [-.37,.37])poly(M.red,[[x+k*w,y+.28,z-d*.40],[x+k*w,y+.51,z-d*.43],[x+k*w,y+1.33,z-d*.43],[x+k*w*.52,y+1.63,z-d*.32]],.069);
 }
 function puddle(x,z,w,d){
  if(!reserveM04WetPatch(wetPatches,x,z,w,d))return;
  const g=new T.CircleGeometry(1,17);g.rotateX(-Math.PI/2);
  const a=g.attributes.position;for(let i=1;i<a.count;i++){const f=.88+.12*Math.sin(i*12.01);a.setXYZ(i,a.getX(i)*w*f,0,a.getZ(i)*d*f);}
  g.computeVertexNormals();at(x,z).add(g,damp,matrix([x,.009,z]),false);g.dispose();
 }
 function ground(){
  for(const p of M04_BASE_PANELS){const x=(p.x1+p.x2)/2,z=(p.z1+p.z2)/2;sectionOverride=p.id;
   const w=p.x2-p.x1,d=p.z2-p.z1;b(p.id==='cour'?courtFloor:p.id==='quai'?platform:p.id==='sas'?inspection:p.id==='hangar'?shopFloor:p.id==='anneau'?ringFloor:['atelier','relais-est'].includes(p.id)?technicalFloor:M.concrete,x,-.13,z,w,.26,d);
   for(let i=p.x1+4;i<p.x2-.5;i+=6)line(i,z,.023,d-.1,M.black,.009);
   for(let i=p.z1+4;i<p.z2-.5;i+=6)line(x,i,w-.1,.023,M.black,.009);
  }
  sectionOverride=null;
  for(const id of ['quai','sas','cour','hangar','anneau']){
   const o=AREAS.find(a=>a.id===id);sectionOverride=id;
   const rand=x=>Math.abs(Math.sin(x*529.7)*43758.54)%1;
   for(let i=0;i<(id==='sas'?6:24);i++)puddle(o.x1+1+(o.x2-o.x1-2)*rand(i+o.x1),o.z1+1+(o.z2-o.z1-2)*rand(i+o.x2),.36+1.6*rand(i+4),.15+.56*rand(i+7));
  }
  sectionOverride=null;
  for(const f of FLOORS){
   const x=(f.x1+f.x2)/2,z=(f.z1+f.z2)/2,w=f.x2-f.x1,d=f.z2-f.z1;
   if(!f.ramp){b(f.id==='portique'?catwalkFloor:M.rust,x,f.height-.105,z,w,.21,d);if(f.id==='portique'){rail(-20,-95,20,-95,6);rail(-20,-86,20,-86,6);}continue;}
   const l=f.ramp==='x'?w:d,dh=f.to-f.from,len=Math.hypot(l,dh),angle=Math.atan2(dh,l),y=(f.to+f.from)/2;
   const g=bevelBox(f.ramp==='x'?len:w,.19,f.ramp==='x'?d:len,.015,1),rotation=f.ramp==='x'?[0,0,angle]:[-angle,0,0];
   at(x,z).add(g,M.rust,matrix([x,y-.10,z],rotation));g.dispose();
   for(const side of [-1,1]){
    const a=f.ramp==='x'?[f.x1,f.from+1,z+d*.48*side]:[x+w*.48*side,f.from+1,f.z1],c=f.ramp==='x'?[f.x2,f.to+1,z+d*.48*side]:[x+w*.48*side,f.to+1,f.z2];
    pipe(M.yellow,a,c,.052);
    for(let i=0;i<=8;i++){const q=a.map((v,k)=>v+(c[k]-v)*i/8);pipe(M.steel,[q[0],q[1]-1,q[2]],q,.039);}
   }
  }
  sectionOverride='quai';b(M.asphalt,0,-.415,97.8,53,.28,10);
  for(const z of [97.42,98.71]){b(M.steel,0,-.20,z,51,.1,.092);for(let x=-25;x<25;x+=.82)b(M.black,x,-.265,98.07,.15,.13,1.9);}
  for(const z of [94.35,84.6])line(0,z,46,.10);
  grat(5,0,88,.43,11.8);sectionOverride=null;
 }
 function wall(o){
  const {x,z,hx,hz,y,height:H}=o,alongX=hx>hz,span=(alongX?hx:hz)*2;
  if(o.look==='pipes'&&!alongX)b(masonry,x,y+H*.5,z,hz*2,H,hx*2,Math.PI/2);
  else b(o.look==='panel'?M.rust:masonry,x,y+H*.5,z,hx*2,H,hz*2);
  b(M.iron,x,y+.29,z,hx*2+.055,.52,hz*2+.055);
  b(M.steel,x,y+H-.075,z,hx*2+.105,.15,hz*2+.105);
  const n=Math.floor(span/5);
  for(let i=1;i<=n;i++){
   const k=(i/(n+1)-.5)*span,X=x+(alongX?k:0),Z=z+(alongX?0:k);
   b(M.iron,X,y+H*.52,Z,alongX?.16:hx*2+.14,H*.949,alongX?hz*2+.14:.16);
   if(H>=5&&i%2===1){
    const U=X+(alongX?0:(x>0?-1:1)*(hx+.045)),V=Z+(alongX?(z>61?-1:1)*(hz+.045):0);
    for(let k=0;k<4;k++)b(M.iron,U,y+H*.71+k*.16,V,alongX?1.8:.06,.097,alongX?.06:1.8);
   }
   if(i%2===1&&H>3.1){const side=alongX?(z>62?-1:1):(x>0?-1:1);
    light(X+(alongX?0:(hx+.20)*side),y+Math.min(H-.45,3.8),Z+(alongX?(hz+.20)*side:0),0xffc18c,11,10,alongX?0:Math.PI/2);}
  }
 }
 function train(o){
  sectionOverride='quai';
  for(let i=0;i<3;i++){const x=-16+i*16,z=o.z,y=.52,w=15.67,d=2.84;
   b(M.black,x,.29,z,w,.54,d-.20);b(M.rust,x,1.14,z,w,1.24,d);b(M.iron,x,3.54,z,w-.19,.33,d-.18);
   const contour=new T.Shape();
   contour.moveTo(-1.44,0);contour.lineTo(-1.44,.09);contour.quadraticCurveTo(-1.32,.37,-.92,.41);
   contour.quadraticCurveTo(0,.50,.92,.41);contour.quadraticCurveTo(1.32,.37,1.44,.09);
   contour.lineTo(1.44,0);contour.closePath();
   const roof=new T.ExtrudeGeometry(contour,{depth:w-.14,bevelEnabled:false,curveSegments:low?3:6});
   at(x,z).add(roof,M.rust,matrix([x-w/2+.07,3.55,z],[0,Math.PI/2,0]));roof.dispose();
   for(const offset of [-4.6,3.4]){
    b(M.iron,x+offset,4.0,z,2.38,.26,1.48);
    for(let i=0;i<8;i++)b(M.steel,x+offset-.94+i*.27,4.14,z,.075,.08,1.29);
   }
   for(const s of [-1,1]){
    const Z=z+s*d*.50;
    b(pink,x,1.29,Z+s*.02,w-.14,.13,.09);
    b(M.blue,x,3.30,Z,w-.12,.36,.15);b(M.ivory,x,1.89,Z,w-.12,.43,.139);
    b(M.black,x,2.50,Z-s*.26,w-.25,.93,.055);
    for(let j=0;j<7;j++){
     const X=x+(j-3)*1.61;
     // Openings are cut from the band by separate mullions; glazing sits behind the external frame.
     b(M.rust,X-.703,2.55,Z,.231,.88,.15);b(M.steel,X,2.12,Z,1.23,.050,.13);
     b(M.iron,X,2.97,Z,1.24,.088,.15);b(M.glass,X,2.56,Z-s*.067,1.24,.73,.027);
     if(j%2===1){
      b(M.amber,X,2.83,Z-s*.165,.87,.027,.02);
      b(M.blue,X-.25,2.44,Z-s*.20,.33,.32,.15);
     }
     b(M.black,X,1.15,Z+s*.02,1.13,.052,.04);
     bolt(X-.60,1.76,Z+s*.11,.026);bolt(X+.60,1.76,Z+s*.11,.026);
    }
    for(const k of [-.43,.43]){const X=x+w*k;b(M.iron,X,1.89,Z,.91,2.49,.091);b(M.blue,X,1.89,Z+s*.057,.781,2.38,.049);
     b(M.glass,X,2.55,Z+s*.09,.48,.59,.026);pipe(M.steel,[X-.30,1.15,Z+s*.12],[X-.30,1.62,Z+s*.12],.028);
     b(M.steel,X,.58,Z+s*.15,.83,.078,.26);}
    b(M.red,x,1.89,Z+s*.085,.44,.114,.019);b(M.red,x,1.89,Z+s*.089,.112,.44,.019);
    pipe(M.steel,[x-w/2+.12,1.56,Z],[x+w/2-.12,1.56,Z],.035);
   }
   for(const u of [-.37,.37])for(const v of [-1,1]){const X=x+u*w;pipe(M.rubber,[X,.21,z+v*1.01],[X,.21,z+v*1.23],.32);pipe(M.steel,[X,.21,z+v*1.23],[X,.21,z+v*1.28],.163);
    pipe(M.black,[X-.44,.51,z+v*1.20],[X+.44,.51,z+v*1.20],.085);
   }
   for(const xEnd of [x-w*.495,x+w*.495]){
    b(M.iron,xEnd,2.23,z,.09,2.3,d-.22);
    for(const zOff of [-.78,.78]){b(M.black,xEnd,1.34,z+zOff,.16,.28,.26);b(M.alert,xEnd+(xEnd>x?.084:-.084),1.34,z+zOff,.045,.18,.18);}
   }
  }
  sectionOverride=null;
 }
 function detail(o){
  const {kind,x,z,hx,hz,height:h}=o,y=o.y||0,w=hx*2,d=hz*2;
  switch(kind){
   case 'dalle':case 'rampe solide':case 'door':case 'versant JANUS':case 'verrière JANUS':return;
   case 'hangar-fascia':
    sectionOverride='hangar';b(M.rust,x,y+h*.5,z,d,h,w,Math.PI/2);b(M.steel,x-w*.45,y+.085,z,.12,.17,d);sectionOverride=null;return;
   case 'drone-service-bench':
    workshopBench(x,z,w,d);droneService(x,z);return;
   case 'shop-spool':{
    b(M.steel,x,.29,z,w*.84,.12,d*.94);
    const r=Math.min(w,d)*.38;
    for(const u of [-.40,.40]){
     b(M.iron,x+u*w,.61,z,.064,.66,d*.77);
     pipe(M.steel,[x+u*w-.058,.145,z+d*.33],[x+u*w+.058,.145,z+d*.33],.127);
    }
    const Y=.64;
    pipe(M.black,[x-w*.36,Y,z],[x+w*.36,Y,z],r*.72);
    for(const u of [-.34,.34])pipe(M.steel,[x+w*u-.039,Y,z],[x+w*u+.039,Y,z],r);
    const count=low?8:12;
    for(let i=0;i<count;i++){const X=x+(-.305+(i+.5)*.61/count)*w;pipe(M.red,[X-.02,Y,z],[X+.02,Y,z],r*.82);}
    poly(M.red,[[x+w*.24,Y+r*.71,z],[x+w*.33,Y+r*.65,z+.13],[x+w*.43,Y+.11,z+.25],[x+w*.37,.16,z+.37]],.043);return;
   }
   case 'court-pump-skid':{
    b(M.steel,x,.132,z,w,.263,d);
    for(const k of [-.40,.40])b(M.black,x+w*k,.26,z,.22,.15,d*.90);
    for(const k of [-.23,.23]){
     const Z=z+d*k;
     pipe(M.black,[x-.56,.78,Z],[x+.43,.78,Z],.38);
     pipe(M.rust,[x-.25,.78,Z],[x+.67,.78,Z],.305);
     for(const u of [-.54,-.22,.45,.62])pipe(M.steel,[x+u,.78,Z],[x+u+.067,.78,Z],.365);
     for(let i=0;i<5;i++)pipe(M.iron,[x-.18+.126*i,.78,Z],[x-.15+.126*i,.78,Z],.337);
     poly(M.red,[[x-.48,1.10,Z],[x-.48,1.42,Z],[x-.75,1.65,Z],[x-1.10,1.65,Z]],.098);
     b(M.iron,x+.37,.36,Z,.61,.23,.50);b(M.black,x+.66,1.02,Z,.21,.23,.26);
    }
    cabinet(x-1.06,0,z-d*.32,.50,1.46,.44,{paint:M.iron,sides:1});
    b(M.yellow,x+1.23,.61,z,.12,1.05,d*.94);
    for(const k of [-.42,.42])b(M.steel,x+1.23,.18,z+k*d,.27,.25,.23);
    return;
   }
   case 'court-isolation': {
    cabinet(x,y,z,w,h,d,{paint:M.iron,sides:2});
    for(const u of [-.27,.27])poly(M.red,[[x+w*u,h-.1,z],[x+w*u,h+.35,z],[x+w*u,h+.60,z-.26],[x+w*u,h+.60,z-.52]],.078);
    b(M.yellow,x,1.51,z+d*.559,.195,.16,.022);return;
   }
   case 'toiture':if(areaAt(x,z)!=='hangar')b(M.roof,x,y+h*.5,z,w,h,d);return;
   case 'wall':case 'rear-wall':wall(o);return;
   case 'train':train(o);return;
   case 'rail':if((z>28||x< -5||z<-84)&&z<-84)return;rail(x-(w>d?hx:0),z-(w>d?0:hz),x+(w>d?hx:0),z+(w>d?0:hz),y,h);return;
   case 'edge-rail':return;
   case 'pillar':case 'janus-gantry-leg':case 'court-pylon':
    b(kind==='court-pylon'?M.concrete:kind==='pillar'?M.iron:M.yellow,x,y+h/2,z,w*.66,h,d*.67);for(const s of [-1,1])b(M.steel,x+s*w*.4,y+h/2,z,w*.20,h,d);
    b(M.steel,x,y+.08,z,w+.27,.16,d+.23);b(M.iron,x,y+h-.12,z,w+.13,.24,d+.12);if(kind==='court-pylon'){light(x,y+h-1,z+.41,0xffc18c,335,33);light(x,y+h-1,z-.41,0xb7d2fa,350,34);}return;
   case 'quay-med-trolley': {
    b(M.steel,x,.73,z,w-.045,.095,d-.055);
    b(M.black,x,.24,z,w-.14,.13,d-.12);
    for(const u of [-.40,.40])for(const v of [-.38,.38]){
     const X=x+w*u,Z=z+d*v;pipe(M.steel,[X,.15,Z],[X,.75,Z],.029);
     pipe(M.rubber,[X-.029,.12,Z],[X+.028,.12,Z],.088);
    }
    for(const u of [-.39,.39])pipe(M.steel,[x+w*u,.75,z-d*.44],[x+w*u,1.08,z-d*.44],.026);
    pipe(M.steel,[x-w*.39,1.08,z-d*.44],[x+w*.39,1.08,z-d*.44],.027);
    trunk(x,.78,z+.09,w*.79,.28,d*.48);
    b(M.ivory,x,1.077,z+.08,.23,.012,.06);b(M.red,x,1.080,z+.08,.06,.012,.20);
    return;
   }
   case 'quay-breakers':
    cabinet(x,y,z,w,h,d,{paint:M.iron,sides:2});for(const u of [-.28,.28])
     poly(M.black,[[x+w*u,1.83,z],[x+w*u,2.24,z],[x+w*u,2.42,z-.35],[x+w*u,2.42,z-1.10]],.049);
    b(M.yellow,x,1.43,z+d*.58,.17,.16,.018);return;
   case 'guard-post':
    b(M.concrete,x,y+.50,z,w,1,d);b(M.concrete,x,y+h-.11,z,w+.12,.24,d+.12);
    for(const u of [-.46,.46])for(const v of [-.46,.46])b(M.iron,x+u*w,y+h*.61,z+v*d,.17,h*.74,.17);
    b(M.glass,x,y+1.7,z-d*.47,w-.28,1.36,.06);b(M.glass,x-w*.47,y+1.7,z,.058,1.36,d-.28);
    for(const u of [-.44,0,.44])b(M.steel,x+w*u,y+1.72,z-d*.502,.062,1.44,.09);
    b(M.glass,x,y+1.72,z+d*.47,w-.28,1.34,.064);
    b(M.rust,x+w*.468,y+1.73,z,.087,1.39,d-.27);
    b(M.steel,x,y+1.025,z+d*.48,w-.14,.075,.18);
    b(M.iron,x,y+h+.035,z,w+.14,.12,d+.14);
    b(M.rust,x,y+h+.102,z,w+.04,.050,d+.05);
    bench(x,y,z+.45,w*.72,.67);screen(x+.31,y+.98,z+.42);
    b(M.ivory,x-.52,1.022,z+.49,.36,.027,.29);
    b(M.black,x+.98,1.083,z+.48,.24,.14,.24);
    b(M.amber,x+.98,1.13,z+.61,.095,.028,.017);
    poly(M.iron,[[x+w*.47,y+.27,z-d*.13],[x+w*.47,y+2.55,z-d*.13],[x+w*.33,y+2.71,z-d*.13]],.053);
    light(x,y+h-.25,z,0xffc18c,28,10);light(x,y+2.54,z+d*.55,0xffc18c,48,13);return;
   case 'scanner': {
    // Shielded service stations flank the walk-through opening.
    const facing=x<0?1:-1;
    b(M.black,x,.14,z,w,.28,d);b(M.iron,x,1.26,z,w*.85,h*.81,d*.82);
    b(M.steel,x,2.25,z,w*.93,.22,d*.93);
    for(const k of [-.43,.43]){
     b(M.steel,x,1.29,z+k*d,w*.97,2.03,.095);
     b(M.black,x+facing*w*.27,1.64,z+k*d,.36,.95,.18);
     b(M.white,x+facing*w*.44,1.73,z+k*d,.041,.65,.085);
    }
    for(const k of [-.25,.25])for(let i=0;i<8;i++)b(M.black,x+facing*w*.435,.72+i*.065,z+k*d,.025,.032,.51);
    return;
   }
   case 'badge-stand':return;
   case 'badge-reader':
    cabinet(x,y,z,w,h,d,{paint:M.iron,button:'scanner',sides:1});
    b(M.black,x,1.47,z+.454,.41,.145,.093);b(M.glass,x,1.47,z+.502,.34,.100,.024);
    for(let i=0;i<3;i++)b(M.cyan,x-.070-i%2*.04,1.444+i*.021,z+.519,.144-i%2*.034,.005,.006);
    b(M.steel,x,1.20,z+.460,.36,.055,.11);b(M.black,x-.08,1.215,z+.522,.155,.018,.019);
    return;
   case 'transformer':case 'relay-transformer':case 'archive-power':case 'generator':transformer(x,z,w,d,h,y);return;
   case 'tank':case 'coolant':tank(x,z,Math.min(hx,hz),h,y);return;
   case 'relay cabinet':{
    if(x>0){eastRelayCabinet(o);return;}
    const id=x<0?'relais-ouest':'relais-est';cabinet(x,y,z,d,h,w,{paint:M.blue,button:id,yaw:x<0?Math.PI/2:-Math.PI/2});light(x*.982,y+h+.46,z,0xffc18c,26,10);
    for(const off of [-.69,-.47,.47,.69])poly(M.red,[[x,y+h-.1,z+off],[x,y+h+.64,z+off],[x,y+h+1.1,z+off+.25],[x,y+h+1.1,z+off+2]],.071);return;}
   case 'workbench':case 'terminal':case 'console':
    bench(x,y,z,w,d);
    if(kind==='console'){
     const holder=new T.Group();holder.position.set(x,y+.97,z);holder.rotation.y=-.14;holder.scale.setScalar(1.16);root.add(holder);
     tasks.push(new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./assets/m04bis/terminal-pink.glb').then(g=>{g.scene.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=true;}});holder.add(g.scene);
      // Swing the articulated lamp towards the paper log beside the terminal.
      // Its foot and the power lead stay bolted at the original position.
      const lampParts=g.scene.children.filter(node=>/^(Pied.de.lampe|Bras.de.lampe|Capot.lampe|Diffuseur.ambre)/i.test(node.name));
      const foot=lampParts.find(node=>/^Pied/i.test(node.name));
      if(foot){
       const swivel=new T.Group();swivel.position.copy(foot.position);g.scene.add(swivel);
       for(const node of lampParts)swivel.attach(node);
       swivel.rotation.y=1.98;
      }
      const crt=new T.Mesh(new T.PlaneGeometry(.536,.293),new T.MeshBasicMaterial({map:archiveDisplay,toneMapped:false}));
      crt.position.set(0,.50,.110);crt.rotation.x=-.156;holder.add(crt);}).catch(()=>{const display=new T.Mesh(new T.BoxGeometry(.61,.39,.2),M.iron);display.position.y=.36;holder.add(display);}));
     b(M.ivory,x+.95,y+.979,z+.25,.40,.028,.25);light(x+.8,2.55,z+.12,0xffc18c,9,5);
    }else screen(x,y+.945,z-.20*d,M.cyan);
    return;
   case 'crates':case 'fps-cover':case 'batteries':
    for(const s of [-1,1])trunk(x+s*w*.24,y,z,w*.44,h*.57,d*.83);
    trunk(x-w*.23,y+h*.57,z,w*.45,h*.43,d*.73);return;
   case 'bench':bench(x,y-.47,z,w,d);return;
   case 'cabinet':case 'vigie-shelf':cabinet(x,y,z,w,h,d);return;
   case 'container':
    b(M.rust,x,y+h*.5,z,w,h,d);
    for(const k of [-.49,.49])for(const v of [-.47,.47])b(M.steel,x+w*k,y+h*.5,z+d*v,.11,h,.12);
    for(const s of [-.51,.51])for(let i=0;i<13;i++)b(M.iron,x+s*w,y+h*.50,z+((i+.5)/13-.5)*d,.095,h*.86,.13);
    for(const s of [-.24,.24])pipe(M.steel,[x+s*w,.21,z+d*.509],[x+s*w,h-.18,z+d*.509],.035);return;
   case 'suspended-survey-drone':
    suspendedSurveyDrone({T,M,b,pipe,region},x,y,z);return;
   case 'coolant-feeder':{
    const R=h*.34,Y=h-R-.06;
    pipe(M.rust,[x,Y,z-hz],[x,Y,z+hz],R);
    for(const f of [-.83,-.35,.15,.68]){
     const Z=z+hz*f;
     pipe(M.iron,[x,Y,Z-.084],[x,Y,Z+.084],R+.056);
     b(masonry,x,.14,Z,w,.28,.66);
     for(const side of [-1,1])pipe(M.steel,[x+side*w*.36,.25,Z],[x+side*R*.66,Y-.40*R,Z],.089);
     for(let i=0;i<8;i++){
      const a=i*Math.PI/4,X=x+(R+.015)*Math.cos(a),H=Y+(R+.015)*Math.sin(a);
      pipe(M.steel,[X,H,Z+.074],[X,H,Z+.121],.037);
     }
    }
    for(const f of [-.59,.48])pipe(pink,[x,Y,z+hz*f-.21],[x,Y,z+hz*f+.21],R+.006);
    return;
   }
   case 'piperack':
    for(const u of [-.47,.0,.47]){b(M.iron,x+u*w,h*.5,z,.15,h,.15);b(M.steel,x+u*w,.10,z,.42,.18,d);}
    for(let j=0;j<4;j++)pipe(j%2?M.red:M.rust,[x-hx,h*.4+j*.34,z],[x+hx,h*.4+j*.34,z],.125);return;
   case 'rack':{
    sectionOverride=low?'rack-west':null;
    for(const u of [-.49,-.16,.16,.49])for(const v of [-.46,.46])b(M.iron,x+u*w,y+h/2,z+v*d,.11,h,.10);
    for(const [row,yy] of [.22,1.6,2.98,4.36].entries()){
     b(M.steel,x,y+yy,z,w,.11,d);
     b(M.iron,x,y+yy+.083,z+d*.491,w,.115,.049);
     for(let i=0;i<6;i++){
      const X=x+((i+.5)/6-.5)*w,sz=w/6;
      // Empty docking stations and a few exposed chassis break the identical silhouettes.
      if((i*3+row+Math.floor(x/9)+Math.round(z))%5===0){
       b(M.black,X,y+yy+.087,z,sz*.63,.067,d*.67);b(M.steel,X,y+yy+.12,z-d*.27,sz*.56,.091,.077);continue;
      }
      const dark=(row+i)%5===0;
      const body=loft([[0,sz*.28,d*.30],[.10,sz*.39,d*.39],[.29,sz*.31,d*.36],[.35,sz*.17,d*.25]],low?6:9);
      at(X,z).add(body,dark?M.rust:M.ivory,matrix([X,y+yy+.24,z]));body.dispose();
      b(M.black,X,y+yy+.17,z,sz*.68,.18,d*.58);
      b(M.iron,X,y+yy+.37,z+d*.396,sz*.63,.17,.10);
      b(M.cyan,X,y+yy+.39,z+d*.443,sz*.20,.025,.018);
      for(const u of [-.22,.22]) b(M.black,X+u*sz,y+yy+.39,z+d*.441,.139,.084,.026);
      b(M.red,X,y+yy+.595,z+.038,sz*.102,.019,d*.46);
      b(M.amber,X,y+yy+.10,z+d*.52,sz*.15,.021,.014);
     }
    }
    for(const v of [-.49,.49])for(const u of [-.48,-.17,.16])pipe(M.iron,[x+u*w,y+.09,z+v*d],[x+(u+.28)*w,y+5.25,z+v*d],.046);
    for(const u of [-.44,0,.44])poly(M.red,[[x+u*w,y+.43,z-d*.57],[x+u*w,y+2.6,z-d*.57],[x+u*w,y+3.0,z-d*.53],[x+u*w,y+5.37,z-d*.56]],.038);
    sectionOverride=null;return;}
   case 'server-aisle':case 'servers':
    sectionOverride='rack-hall';dataRack(x,y,z,w,h,d,o.facing??1,kind==='server-aisle');sectionOverride=null;return;
   case 'server-workstation':{
    workshopBench(x,z,w,d);
    for(const k of [-.30,.30]){
     b(M.black,x-.34,1.31,z+d*k,.087,.434,.45);b(M.iron,x-.282,1.31,z+d*k,.020,.34,.366);
     for(let i=0;i<5;i++)b(M.cyan,x-.270,1.36-i*.024,z+d*k-(i%2)*.057,.008,.006,.21+(i%2)*.024);
     b(M.iron,x-.34,1.01,z+d*k,.26,.067,.25);
    }
    b(M.ivory,x+.075,1.013,z+d*.03,.395,.035,.267);
    b(M.black,x+.218,1.037,z-d*.24,.127,.080,.132);
    return;
   }
   case 'ring-liquid-exchanger': {
    const R=Math.min(w,d)*.33;
    b(M.concrete,x,.13,z,w,.26,d);
    for(const zOff of [-d*.20,d*.20]){
     const Z=z+zOff;
     b(M.iron,x,.32,Z,w*.73,.20,d*.30);
     pipe(M.black,[x-w*.29,.97,Z],[x+w*.29,.97,Z],R*.74);
     pipe(M.rust,[x-w*.34,.97,Z],[x+w*.34,.97,Z],R*.66);
     for(const u of [-.32,-.24,.24,.32])pipe(M.steel,[x+w*u-.044,.97,Z],[x+w*u+.044,.97,Z],R*.78);
     for(let i=0;i<6;i++)pipe(M.iron,[x+w*(-.211+.077*i),.97,Z],[x+w*(-.190+.077*i),.97,Z],R*.715);
     for(const u of [-.30,.30])b(M.iron,x+u*w,.48,Z,.34,.45,.48);
    }
    const S=Math.sign(x);
    for(const k of [-.27,.27])poly(M.red,[[x+S*w*.23,1.26,z+d*k],[x+S*w*.23,1.66,z+d*k],[x+S*w*.38,1.80,z+d*k],[x+S*w*.43,1.80,z+d*k]],.091);
    b(M.black,x,2.38,z,w*.69,.21,d*.84);
    for(const k of [-.37,.37])for(const v of [-.37,.37])b(M.steel,x+k*w,1.38,z+v*d,.118,2.17,.142);
    return;
   }
   case 'ring-back-pier':
    b(M.concrete,x,h*.49,z,w*.91,h*.98,d*.90);b(M.rust,x,h*.56,z+d*.44,w*.69,h*.76,.147);
    b(M.steel,x,.23,z,w,.46,d);b(M.iron,x,h-.18,z,w,.36,d);
    for(const k of [-.40,.40])poly(M.red,[[x+k*w,1.0,z+d*.51],[x+k*w,h*.63,z+d*.51],[x+k*w,h*.70,z+d*.39]],.11);
    light(x,5.34,z+d*.52,0xffc18c,153,23);return;
   case 'reactor':reactor(x,z,w);return;
   case 'stabilizer':case 'gantry stabilizer':columnMachines(x,y,z,w,d,h);return;
   case 'archive-seat':sectionOverride='archive';archiveSeat(x,z);sectionOverride=null;return;
   case 'archive-spares':sectionOverride='archive';archiveCase(x,z);sectionOverride=null;return;
   case 'archive-vault':{
    sectionOverride='archive';
    b(M.concrete,x,1.4,z,w,h,d);
    b(M.iron,x,2.86,z,w+.12,.20,d+.12);
    b(M.iron,x,1.70,z+d*.527,w*.88,1.13,.124);
    b(M.black,x,1.77,z+d*.645,w*.83,.933,.035);
    for(const k of [-.40,.40]){
     b(M.steel,x+k*w,1.74,z+d*.676,.101,.94,.045);
     b(M.rust,x+k*w,1.735,z+d*.699,.073,.79,.023);
    }
    for(const Y of [1.32,2.18])b(M.steel,x,Y,z+d*.69,w*.827,.075,.069);
    for(const k of [-.309,.309])b(M.iron,x+k*w,1.75,z+d*.69,.51,.73,.079);
    b(M.rust,x,2.46,z+d*.57,w*.71,.159,.116);
    for(const k of [-.24,0,.24])poly(M.red,[[x+k*w,2.5,z+d*.66],[x+k*w,2.62,z+d*.638],[x+k*w,2.70,z+d*.605],[x+k*w*.57,2.72,z+d*.59]],.040);
    sectionOverride=null;return;
   }
  }
 }
 function reactor(x,z,w){
  const r=w*.44;
  const foundation=loft([[0,r*1.06,r*1.06],[.20,r*1.06,r*1.06],[.33,r,r],[1.16,r,r],[1.44,r*.87,r*.87],[1.62,r*.86,r*.86]],low?18:32);
  at(x,z).add(foundation,M.concrete,matrix([x,0,z]));foundation.dispose();
  pipe(M.iron,[x,1.49,z],[x,1.68,z],r*.866);
  pipe(M.steel,[x,1.68,z],[x,1.83,z],r*.82);
  for(let i=0;i<8;i++){
   const a=(i+.5)*Math.PI/4,S=Math.sin(a),C=Math.cos(a),X=x+S*r*.92,Z=z+C*r*.92;
   const H=i%2===0?17.83:13.9;
   b(M.concrete,X,H*.47,Z,1.04,H*.94,.98,a);
   b(M.iron,X,H*.54,Z,.79,H*.86,1.02,a);
   b(M.steel,X-S*.497,H*.54,Z-C*.497,.37,H*.84,.16,a);
   b(M.iron,X,.43,Z,1.52,.864,1.53,a);
   b(M.concrete,X,.107,Z,1.63,.213,1.63,a);
   for(const Y of [2.67,6.6,10.38,13.43])b(M.steel,X,Y,Z,1.29,.19,1.31,a);
   if(i%2===0){
    for(const k of [-.26,0,.26])poly(k===0?M.black:M.red,[[X+C*k,1.81,Z-S*k],[X+C*k,.53,Z-S*k],[X+C*k+S*.44,.153,Z-S*k+C*.44],[X+C*k+S*.98,.116,Z-S*k+C*.98]],.081);
    const LX=X+S*.58,LZ=Z+C*.58;
    b(M.black,LX,4.1,LZ,.305,.382,.195,a);
    b(M.white,LX+S*.11,4.09,LZ+C*.11,.225,.245,.052,a);
    lights.push({x:LX+S*.16,y:4.08,z:LZ+C*.16,color:0xffe1b5,intensity:58,distance:11});
   }
  }
  // Mechanical hoops hug the active containment column at increasing elevations.
  for(const [Y,s] of [[2.52,.80],[5.50,.90],[10.55,.88],[14.93,.84],[17.22,.81]]){
   const radius=r*s;
   const g=new T.TorusGeometry(radius,.158,low?5:7,low?28:40);
   g.rotateX(Math.PI/2);at(x,z).add(g,M.iron,matrix([x,Y,z]));g.dispose();
   for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,S=Math.sin(a),C=Math.cos(a);
    b(M.steel,x+S*radius,Y,z+C*radius,.55,.26,.38,a);
    if(i%2===0)pipe(M.steel,[x+S*radius,Y,z+C*radius],[x+S*r*.91,Y-.49,z+C*r*.91],.082);
   }
  }
  const BASE=1.84;
  const base=new T.Mesh(new T.CylinderGeometry(r*.55,r*.57,1.1,low?18:26,1,true),M.iron);
  base.position.set(x,BASE,z);root.add(base);
  for(const [rad,opacity,color] of [[r*.183,.74,0xffcfef],[r*.307,.27,0xff71b3],[r*.477,.155,0xb12f83]]){
   const mat=new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide,toneMapped:false});
   const beam=new T.Mesh(new T.CylinderGeometry(rad,rad,35,low?18:26,1,true),mat);
   beam.position.set(x,19.5,z);root.add(beam);reactorFX.push({beam,opacity});
  }
  const strands=new Assembly(),n=low?25:38;
  for(let i=0;i<n;i++){
   const a=i*2.399963,rr=r*(.25+.215*((i%13)/13)),X=x+rr*Math.cos(a),Z=z+rr*Math.sin(a);
   const length=i%2?7.2:18.4,h=2.1+(i%11)*1.75;
   pipe(i%6===0?M.white:M.violet,[X,h,Z],[X,h+length,Z],i%6===0?.016:.024,i%6===0?.016:.024,strands);
  }
  const str=new T.Group();strands.build(str);
  for(const it of strands.items)it.geometry.dispose();strands.items.length=0;root.add(str);
  for(const mesh of str.children)reactorFX.push({beam:mesh,opacity:.67,strand:true});
  lights.push({x,y:5,z,color:0xfc7eba,intensity:179,distance:37,reactor:true,accent:true});
  lights.push({x,y:1.04,z:z+4.53,color:0xfd91c5,intensity:76,distance:19,reactor:true,accent:true});
 }
 function entranceDetails(){
  sectionOverride='quai';
  // A platform canopy carried by bay frames. Glazing occupies real gaps between the posts.
  for(const s of [-1,1]){
   const X=s*15.3;
   b(M.roof,X,5.08,76.45,16.75,.17,4.0);
   b(M.iron,X,4.81,78.38,16.75,.33,.23);
   b(M.steel,X,5.18,78.30,16.82,.16,.21);
   for(const x of [s*7.13,s*13.40,s*21.35]){
    b(M.steel,x,2.4,78.25,.25,4.8,.31);
    b(M.black,x,.14,78.25,.43,.28,.48);
    b(M.iron,x,4.76,76.45,.21,.23,3.8);
    pipe(M.iron,[x,3.75,74.55],[x,4.65,76.13],.077);
    light(x,4.65,77.69,0xffc18c,41,12);
   }
   for(const x of [s*9.86,s*16.46,s*19.14,s*22.05]){
    b(M.black,x,4.01,74.37,2.18,1.30,.31);
    for(const k of [-1,1]){
     b(M.steel,x+k*1.065,4.01,74.56,.075,1.34,.13);
     b(M.iron,x,4.01+k*.638,74.53,2.18,.075,.19);
    }
    for(const u of [-.70,0,.70]){
     b(M.glass,x+u,4.01,74.557,.62,1.15,.020);
     b(M.steel,x+u-.348,4.01,74.60,.045,1.17,.064);
    }
    b(M.steel,x,3.32,74.63,2.25,.063,.34);
   }
   // Downpipes end at drains, not mid-air.
   poly(M.iron,[[s*23.49,5.06,78.22],[s*23.49,4.72,77.78],[s*23.49,.22,77.78],[s*23.19,.10,77.78]],.087);
   for(const y of [.48,2.05,3.60])pipe(M.steel,[s*23.49,y,77.78],[s*23.49,y+.05,77.78],.102);
   grat(s*22.72,0,77.78,.74,.36,'x');
  }
  for(const x of [-18.4,-12.1,10.6,20.2]){
   grat(x,0,81.1,2.15,.30,'x');
   line(x+1.12,81.1,.035,1.75,M.black,.018);
  }
  // Railway electrical cabinets, trolley and medical cases all occupy defined colliders.
  // Faded safety paint follows the platform edge, but keeps boarding gaps clear.
  for(let i=0;i<20;i++){const x=-22+i*2.28;if(i%6===4)continue;line(x,94.82,1.49,.064,M.ivory,.013);}
  for(let i=0;i<21;i++){const x=-21+i*2.04;line(x,85.10,.66,.041,M.ivory,.014);}
  for(const [x,z,r] of [[-12.4,84.86,1.7],[-7,88.4,2.7],[10.3,87.7,1.82],[19.4,84.73,2.0]])puddle(x,z,r,.22);
  sectionOverride='sas';
  // The reader and both gates share a cable tray. Industrial ribs hold it above the walkthrough.
  for(const side of [-1,1]){
   const x=side*3.03;
   const sideWall=side*3.72;
   // Narrow service gallery with a steel dado and concrete between the vertical stiffeners.
   b(castWall,sideWall,2.1,68,11.44,4.2,.24,Math.PI/2);b(M.rust,sideWall-side*.151,.62,68,11.47,1.24,.11,Math.PI/2);
   b(M.steel,sideWall-side*.20,1.26,68,.13,.065,11.49);
   b(M.black,sideWall-side*.12,.063,68,.15,.126,11.49);
   for(const z of [62.41,65.53,68.14,71.72,73.58]){
    b(M.steel,sideWall-side*.115,2.09,z,.21,4.18,.19);
    b(M.black,sideWall-side*.19,.093,z,.28,.186,.33);
    b(M.steel,sideWall-side*.20,3.98,z,.31,.16,.28);
   }
   for(const z of [64.5,70.35]){
    b(M.iron,sideWall-side*.156,2.41,z,.13,.47,.29);
    b(M.amber,sideWall-side*.233,2.41,z,.054,.25,.13);
    for(let i=0;i<3;i++)b(M.steel,sideWall-side*.263,2.32+i*.08,z,.020,.023,.20);
    lights.push({x:sideWall-side*.38,y:2.41,z,color:0xffae6b,intensity:28,distance:8,accent:true});
   }
   for(const [z,k] of [[65.53,-1],[70.7,1]]){
    const radioX=sideWall-side*.191;
    b(M.iron,radioX,1.63,z,.164,.65,.49);b(M.black,radioX-side*.091,1.62,z,.039,.49,.35);
    b(M.cyan,radioX-side*.114,1.75,z+.101,.018,.052,.044);
    for(let j=0;j<3;j++)poly(j===1?M.black:M.red,[[radioX-side*.10,1.94,z+j*.08],[radioX-side*.10,3.33,z+j*.08],[radioX-side*.25,3.54,z+k*.28+j*.08],[x,3.86,z+k*.28+j*.08]],.041);
   }
   b(M.iron,x,3.91,67.98,.59,.19,11.50);
   b(M.black,x,3.99,67.98,.41,.13,11.4);
   for(let z=62.65;z<74;z+=.42)b(M.steel,x,3.818,z,.46,.040,.066);
   for(const u of [-.12,.02,.14])poly(u===.02?M.red:M.black,[[x+u,3.88,62.24],[x+u,3.88,70],[x+u,3.88,73.6]],.037);
   for(const z of [64.1,67.9,71.15,73.35]){
    b(M.iron,side*5.95,4.02,z,7.96,.28,.18);
    b(M.steel,side*5.95,3.858,z,8.0,.049,.35);
   }
   for(const z of [64.4,69.2,72.5]){
    b(M.black,side*9.72,1.06,z,.15,2.12,1.69);
    b(M.rust,side*9.61,1.09,z,.065,1.89,1.51);
    for(let i=0;i<7;i++)b(M.iron,side*9.572,1.34+i*.063,z,.022,.031,1.24);
   }
   line(side*1.99,67.98,.075,11.75,M.ivory);
   line(side*2.41,67.98,.044,11.75,M.yellow);
   grat(side*2.85,0,68,.49,9.20);
  }
  for(const z of [65.6,71.8]){
   for(const side of [-1,1]){
    const x=side*1.91;
    b(M.black,x,.085,z,.34,.17,.48);b(M.steel,x,2.95,z,.30,.34,.48);
    b(M.rust,x,1.57,z+.192,.31,2.67,.11);
    b(M.black,x,1.44,z+.253,.24,1.38,.034);
    for(let i=0;i<6;i++)b(M.steel,x,1.26+i*.085,z+.275,.139,.028,.018);
    b(M.alert,x,2.80,z+.26,.12,.064,.03);
    poly(M.red,[[x,3.14,z],[x,3.54,z],[side*2.23,3.82,z],[side*3.03,3.89,z]],.039);
   }
   b(M.iron,0,3.12,z+.31,4.15,.25,.15);
   for(let i=0;i<12;i++)pipe(M.steel,[-1.88+i*.34,3.17,z+.396],[-1.88+i*.34,3.17,z+.437],.025);
   for(const x of [-.9,.9])b(M.white,x,3.065,z+.397,1.34,.034,.024);
  }
  for(const x of [-2.35,2.35]){
   b(M.black,x,2.7,62.29,.29,.45,.18);b(M.amber,x,2.73,62.40,.17,.22,.036);
   poly(M.iron,[[x,2.92,62.28],[x,3.61,62.28],[x,3.82,62.6],[Math.sign(x)*3.02,3.88,62.77]],.053);
  }
  light(0,3.85,68.12,0xe8ecfb,40,9,0,true);
  sectionOverride=null;
 }
 function courtSystems(){
  sectionOverride='cour';
  // Service doors connect the two working buildings to the court.
  for(const s of [-1,1]){
   const half=s<0?3:2,z=28,x=s*39.68;
   const pier=s<0?.91:.74;
   for(const k of [-1,1]){
    const Z=z+k*(half+pier*.5);
    b(M.concrete,x,3.54,Z,1.08,7.08,pier);
    b(M.rust,x-s*.58,2.95,Z,.14,5.90,pier*.79);
    b(M.steel,x-s*.65,.22,Z,.22,.44,pier*.92);
    b(M.steel,x,6.53,Z,1.18,.15,pier+.06);
   }
   b(M.concrete,x,8.35,z,1.89,.81,2*half+2*pier+.38);
   b(M.iron,x-s*1.04,8.14,z,.28,.43,2*half+2*pier+.41);
   for(const k of [-.6,.6])light(x-s*.85,7.81,z+k*half,0xffc18c,126,17,Math.PI/2);
   for(const Z of [17,22,34,41]){
    poly(M.red,[[s*39.57,2.1,Z],[s*39.57,6.73,Z],[s*39.45,7.05,Z+.34],[s*38.85,7.05,Z+.69]],.125);
    for(const y of [2.26,4.35,6.10])pipe(M.steel,[s*39.57,y,Z],[s*39.57,y+.065,Z],.154);
   }
   // The parapet masks plant behind each facade, with visible intake banks.
   for(const Z of [1,15,42,55]){
    b(M.iron,s*40.8,8.37,Z,1.75,.71,5.6);
    b(M.rust,s*41.11,9.43,Z,2.12,1.9,5.1);
    b(M.steel,s*39.994,10.36,Z,.18,.19,5.21);
    for(let i=0;i<7;i++)b(M.black,s*39.988,9.05+.14*i,Z,.101,.064,4.53);
   }
   for(const z of [-18,-8,3,14,39,50]){
    grat(s*30.50,0,z,2.52,.40,'x');
    line(s*32.43,z,.088,2.1,M.ivory);
   }
  }
  // Existing traversable deck retains its original ramp and clearances.
  for(const side of [-1,1]){
   const x=side*1.97;
   b(M.black,x,4.26,6,.17,.42,59.86);
   b(M.steel,x,4.09,6,.23,.095,59.88);
   for(let z=-20;z<33;z+=8){
    pipe(M.iron,[side*2.35,2.91,z],[x,4.13,z+2.35],.094);
    pipe(M.iron,[side*2.35,2.91,z],[x,4.13,z-2.35],.094);
    b(M.steel,0,4.20,z,4.53,.168,.26);
   }
   for(const u of [.29,.50,.73])poly(u===.50?M.red:M.black,[[side*u,4.04,-24],[side*u,4.04,34],[side*u,3.98,36]],.052);
  }
  // The coolant supply crosses the court above the existing walkway.
  for(const x of [-16.1,16.1]){
   b(M.concrete,x,3.8,25.9,.75,7.6,1.08);b(M.steel,x,.16,25.9,1.04,.32,1.37);
   b(M.iron,x,7.22,25.9,1.35,.67,1.46);
   light(x,6.80,26.29,0xffc18c,178,27,0,true);
  }
  for(const z of [25.51,26.27]){
   pipe(M.steel,[-17,7.35,z],[17,7.35,z],.234);
   for(const side of [-1,1]){
    poly(M.steel,[[side*16.1,7.35,z],[side*16.8,7.35,z],[side*17.27,7.14,z],[side*17.47,6.70,z],[side*17.47,1.29,z],[side*17.92,.88,z],[side*18.57,.88,z]],.228);
    for(const y of [2.28,4.35,6.24])pipe(M.iron,[side*17.47,y,z],[side*17.47,y+.095,z],.277);
   }
   for(const x of [-15.2,-8.4,0,8.4,15.2])pipe(M.iron,[x-.09,7.35,z],[x+.09,7.35,z],.29);
  }
  b(M.iron,0,7.007,25.90,34.4,.15,1.27);
  for(let x=-15.3;x<16;x+=2.9){pipe(M.steel,[x,7.016,25.35],[x+2.6,7.49,26.45],.048);}
  for(const x of [-5.7,5.7])light(x,6.81,26.25,0xffc18c,150,26,0,true);
  for(const x of [-3.02,3.02]){b(M.iron,x,2.4,44.1,.19,4.8,.22);b(M.steel,x,.084,44.1,.32,.16,.34);}
  b(M.iron,0,4.72,44.1,6.34,.26,.24);
  for(const x of [-2.64,2.64])light(x,4.68,44.15,0xffc18c,103,23,0,true);
  // Coolant return header above the west wall; each run has a support and collars.
  for(const dz of [0,1.18]){
   const z0=10.4+dz;
   poly(M.steel,[[-37.70,13.07,z0],[-37.70,11.38,z0],[-37.82,10.87,z0],[-38.18,10.49,z0],[-38.74,10.26,z0],[-43.96,10.26,z0]],.43);
   for(const y of [11.60,12.76])pipe(M.iron,[-37.70,y,z0],[-37.70,y+.14,z0],.52);
   b(M.concrete,-37.72,12.99,z0,.99,.17,1.08);
   b(M.steel,-38.47,11.60,z0,1.44,.19,.30);
  }
  for(const [x,z,r,h] of [[-45.5,9.2,2.60,8.4],[-49,15.8,1.83,6.9]]){
   tank(x,z,r,h,6.0);
   b(M.black,x,6.0,z,r*2.6,.48,r*2.6);
  }
  light(16.6,3.8,45.1,0xffc18c,62,12,0,true);
  b(M.iron,16.6,2.01,45.13,.14,4.02,.16);
  b(M.steel,16.6,.105,45.13,.33,.21,.34);
  sectionOverride=null;
 }
 function workshopBench(x,z,w,d){
  // Oriented along the maintenance row: an actual worktop with a vise and instrument.
  b(M.black,x,.14,z,w*.88,.18,d*.94);
  for(const k of [-.36,.36]){
   b(M.iron,x,.48,z+k*d,w*.87,.69,d*.26);
   for(const i of [0,1,2]){b(M.steel,x+w*.453,.27+i*.19,z+k*d,.061,.14,d*.225);b(M.black,x+w*.49,.297+i*.19,z+k*d,.031,.023,d*.13);}
  }
  b(M.rust,x,.92,z,w,.135,d);
  b(M.steel,x+w*.515,.922,z,.065,.09,d+.08);
  b(M.steel,x-w*.1,1.057,z+.31*d,.29,.12,.32);
  b(M.black,x-w*.1,1.15,z+.31*d,.27,.11,.24);
  for(const k of [-1,1])b(M.steel,x-w*.1,1.21,z+.31*d+k*.086,.24,.059,.046);
  pipe(M.iron,[x-w*.1,1.13,z+.31*d],[x+w*.15,1.13,z+.31*d],.027);
  pipe(M.steel,[x+w*.15,1.065,z+.31*d],[x+w*.15,1.18,z+.31*d],.013);
  const ax=x-w*.39,az=z-d*.34;
  poly(M.yellow,[[ax,1,az],[ax,1.52,az],[ax+.31,1.80,az+.20],[ax+.47,1.62,az+.34]],.034);
  b(M.black,ax+.48,1.52,az+.36,.28,.15,.25);b(M.amber,ax+.48,1.435,az+.36,.20,.027,.175);
  lights.push({x:ax+.36,y:1.40,z:az+.35,color:0xffbc7b,intensity:22,distance:7});
 }
 function droneService(x,z){
  cabinBox(x,z);
  for(const side of [-1,1]){
   pipe(M.steel,[x,1.18,z],[x+side*.52,1.11,z+.13],.095);
   pipe(M.black,[x+side*.49,1.04,z+.13],[x+side*.49,1.15,z+.13],.228);
   pipe(M.steel,[x+side*.49,1.15,z+.13],[x+side*.49,1.188,z+.13],.202);
   for(let i=0;i<4;i++){const a=i*Math.PI/2+.24;
    pipe(M.iron,[x+side*.49,1.175,z+.13],[x+side*.49+.149*Math.cos(a),1.175,z+.13+.149*Math.sin(a)],.019);}
  }
  function cabinBox(X,Z){
   b(M.black,X,1.064,Z,.53,.127,.65);
   const fairing=loft([[0,.32,.50],[.06,.37,.45],[.18,.27,.41],[.24,.15,.30]],low?8:12);
   at(X,Z).add(fairing,M.ivory,matrix([X,1.107,Z]));fairing.dispose();
   b(M.red,X,1.338,Z+.085,.065,.020,.222);
   b(M.black,X,1.185,Z+.458,.252,.125,.095);b(M.cyan,X,1.181,Z+.510,.153,.041,.018);
  }
 }
 function shopSystems(){
  sectionOverride='hangar';
  for(const z of [8.6,15.1,21.0,28.0,35.8,43.2,50.2]){
   b(M.iron,-90.96,5.95,z,1.84,.165,5.97);
   b(M.steel,-90.20,6.043,z,.13,.076,5.97);
   for(const u of [-2.7,2.7]){
    b(M.steel,-91.75,3.15,z+u,.23,6.18,.26);
    pipe(M.iron,[-91.74,4.88,z+u],[-90.02,5.93,z+u],.064);
   }
   rail(-90.01,z-2.95,-90.01,z+2.95,6.07,1.02,M.yellow);
   poly(M.red,[[-91.69,7,z-2.9],[-91.69,7,z+2.9]],.065);
  }
  for(const [x,z] of [[-60.2,27.75],[-76.5,27.75],[-86.25,28.30]]){
   const supportX=x;
   pipe(M.black,[supportX,11.58,z],[supportX,7.65,z],.05);
   const sh=loft([[0,.35,.35],[.13,.31,.31],[.22,.13,.13]],low?9:13);
   at(x,z).add(sh,M.iron,matrix([x,7.41,z]));sh.dispose();
   pipe(M.amber,[x,7.36,z],[x,7.409,z],.273);
   lights.push({x,y:7.34,z,color:0xffc690,intensity:155,distance:23,accent:true});
  }
  for(const z of [12,26,40]){
   const X=-47.0;
   grat(X,0,z,2.72,.47,'x');line(X-1.6,z,.084,2.3,M.yellow);
  }
  // Rail trolley, cable and hook belong to the overhead crane rather than floating loose.
  b(M.steel,-67,9.41,28,.72,.15,1.50);
  for(const x of [-67.43,-66.57])for(const z of [27.47,28.53])pipe(M.black,[x-.09,9.37,z],[x+.09,9.37,z],.165);
  for(const x of [-67.16,-66.84])pipe(M.black,[x,9.05,28],[x,7.10,28],.024);
  b(M.yellow,-67,7.08,28,.46,.24,.31);
  const hook=new T.TorusGeometry(.23,.059,6,16,5.05);at(-67,28).add(hook,M.steel,matrix([-67,6.75,28],[0,Math.PI/2,-.53]));hook.dispose();
  for(const [x,z] of [[-85.2,32.4],[-87.6,26.3],[-81.1,32.4],[-58.4,32.4],[-54.9,26.35]])puddle(x,z,1.37,.31);
  for(const z of [17.6,30.23,38.04,46.6])line(-86.2,z,7.8,.05,M.ivory);
  sectionOverride=null;
 }
 function dataRack(x,y,z,w,h,d,facing=1,clad=false){
  const n=Math.max(1,Math.round(d/(low?1.18:.99)));
  b(M.black,x,y+h*.51,z,w*.87,h*.95,d-.06);
  for(const end of [-1,1]){
   const Z=z+end*d*.497;
   b(M.iron,x,y+h*.51,Z,w*.835,h*.88,.052);
   b(M.black,x,y+h*.53,Z+end*.031,w*.70,h*.68,.026);
   for(let j=0;j<(low?9:14);j++)b(M.steel,x,y+h*.29+j*h*.45/(low?9:14),Z+end*.046,w*.55,.039,.028);
   for(const k of [-.32,.32])b(M.steel,x+w*k,y+h*.53,Z+end*.055,.037,h*.73,.041);
   b(M.ivory,x-w*.15,y+h*.83,Z+end*.055,w*.22,.084,.013);
  }
  for(let i=0;i<n;i++){
   const Z=z+((i+.5)/n-.5)*d,D=d/n*.97,F=x+w*.50*facing;
   // Recessed active modules inside an open frame; the rear is sheet metal.
   b(M.iron,x-facing*w*.44,y+h*.53,Z,.113,h*.89,D-.027);
   for(const k of [-.47,.47]){
    b(M.steel,x,y+h*.5,Z+k*D,w,.998*h,.049);
    b(M.iron,F,y+h*.5,Z+k*D,.125,h,.078);
   }
   for(const Y of [.094,h-.091])b(M.iron,x,y+Y,Z,w,.12,D);
   const shelves=h>2.65?(low?5:10):(low?4:8);
   for(let j=0;j<shelves;j++){
    const Y=y+.32+j*(h-.66)/shelves;
    if((i+j)%7===3&&!clad){b(M.iron,F-facing*.091,Y,Z,.037,.139,D*.77);continue;}
    b(j%3===0?M.iron:M.rust,F-facing*.027,Y,Z,.085,.128,D*.76);
    b(M.black,F+facing*.022,Y-.019,Z,.026,.041,D*.51);
    if(j%2===0||!low)b(M.black,F+facing*.051,Y+.008,Z-D*.31,.047,.064,.043);
    if(j%2===0)b(i%4===0?M.violet:M.amber,F+facing*.038,Y+.011,Z+D*.28,.018,.019,.052);
   }
   b(M.iron,F,y+h-.204,Z,.14,.12,D*.84);
   b(M.black,F+facing*.085,y+h*.53,Z+D*.407,.073,.27,.059);
   if((clad&&i%(low?3:2)===0)||(!clad&&i%(low?4:2)===0)){
    for(const k of (low?[-.16,.16]:[-.24,0,.24])){
     const zz=Z+k*D;
     poly(k===0?M.black:M.red,[[x,y+h-.04,zz],[x,y+h+.35,zz],[x-facing*.12,y+h+.57,zz],[x-facing*.35,y+h+.79,zz]],.036);
    }
   }
  }
 }
 function eastRelayCabinet(o){
  const {x,z,y,height:h,hx,hz}=o,w=hz*2,d=hx*2;
  const yy=y||0;
  // Same object footprint and interaction origin as the original breaker.
  b(M.black,x,yy+.075,z,d,.15,w);
  b(M.rust,x+.145,yy+h*.53,z,d*.53,h*.89,w*.982);
  const F=x-d*.439;
  b(M.iron,F,yy+h*.53,z,.18,h*.897,w*.97);
  b(M.steel,F+.01,yy+h-.038,z,.228,.076,w);
  for(const zOff of [-w*.247,w*.247]){
   const Z=z+zOff;
   b(M.black,F-.099,yy+h*.505,Z,.034,h*.803,w*.477);
   b(M.steel,F-.123,yy+h*.505,Z,.048,h*.777,w*.448);
   for(const cy of [.45,2.1])for(let i=0;i<5;i++)b(M.black,F-.149,yy+cy+i*.053,Z,.014,.025,w*.345);
   for(const hy of [.36,1.33,2.25])b(M.iron,F-.148,yy+hy,Z+Math.sign(zOff)*w*.218,.041,.18,.063);
   for(const hbolt of [.24,1.84,2.39])pipe(M.iron,[F-.118,yy+hbolt,Z-Math.sign(zOff)*w*.178],[F-.165,yy+hbolt,Z-Math.sign(zOff)*w*.178],.030);
  }
  b(M.iron,F-.159,yy+1.39,z+.51,.059,.43,.29);
  b(M.black,F-.194,yy+1.42,z+.51,.026,.321,.07);
  b(M.iron,F-.157,yy+1.53,z-.52,.044,.267,.36);
  b(M.cyan,F-.185,yy+1.53,z-.54,.021,.089,.192);
  const hinge=new T.Group();hinge.name='JANUS / levier du relais est';hinge.position.set(F-.213,yy+1.27,z+.51);root.add(hinge);
  for(const [a,end,r,mat] of [[[0,0,-.055],[0,0,.055],.074,M.iron],[[0,0,0],[-.18,.27,0],.033,M.steel],[[-.18,.27,-.031],[-.18,.27,.031],.059,M.red]]){
   const geo=limb(a,end,r,r,8);hinge.add(new T.Mesh(geo,mat));
  }
  const q=new T.Mesh(new T.BoxGeometry(.032,.036,w*.76),M.alert.clone());q.position.set(F-.157,yy+.146,z);root.add(q);
  controls.set('relais-est',{q,hinge,done:false,powered:false,available:false});
  lights.push({x:F-.7,y:2.96,z:z+.77,color:0xffae69,intensity:57,distance:11,accent:true});
 }
 function serverServices(){
  sectionOverride='atelier';
  for(const Z of [15,43]){
   // Suspended trays follow the two populated aisles, with physical supports.
   for(const [X,face] of [[50.14,1],[53.86,-1]]){
    const U=X-face*.34;
    b(M.black,U,4.14,Z,.55,.13,12.86);
    for(const side of [-1,1])b(M.steel,U+side*.261,4.086,Z,.041,.10,12.86);
    for(let z=Z-6.1;z<Z+6.25;z+=.42)b(M.iron,U,4.04,z,.53,.04,.067);
    for(let z=Z-5.0;z<=Z+5.1;z+=2.50){
     b(M.steel,U,4.053,z,.69,.08,.092);
     for(const side of [-1,1])pipe(M.iron,[U+side*.28,4.08,z],[U+side*.28,4.48,z],.024);
    }
    for(const k of [-.142,0,.142])poly(k===0?M.black:M.red,[[U+k,4.17,Z-6.82],[U+k,4.17,Z+6.78]],.032);
    grat(X+face*.655,0,Z,.27,12.6);
   }
   for(const z of [Z-6.1,Z-2.7,Z+1.1,Z+5.2]){
    b(M.iron,52,4.19,z,.37,.14,1.80);b(M.white,52,4.108,z,.195,.026,1.56);
    lights.push({x:52,y:3.978,z,color:0xdde8f0,intensity:80,distance:13,accent:true});
   }
   for(const z of [Z-4.9,Z,Z+4.9])b(M.iron,52,4.36,z,7.36,.18,.24);
   for(const x of [51.23,52.77])line(x,Z,.036,12.0,M.ivory,.013);
  }
  // Visible chilled-water risers just outside the active cabinets.
  for(const z of [9.13,37.13]){
   const X=53.51;
   for(const shift of [0,.34]){
    const Z=z+shift;
    poly(M.steel,[[X,1.08,Z+.63],[X,1.08,Z+.25],[X,1.18,Z+.04],[X,1.43,Z],[X,3.55,Z],[X+.07,3.79,Z],[X+.29,3.96,Z],[X+.81,3.96,Z]],.118);
    for(const y of [1.50,2.38,3.41])pipe(M.iron,[X,y,Z],[X,y+.073,Z],.153);
   }
   pipe(M.iron,[X-.028,1.73,z],[X-.233,1.73,z],.05);
   const v=new T.TorusGeometry(.098,.019,5,14);at(X,z).add(v,M.red,matrix([X-.234,1.73,z],[0,Math.PI/2,0]));v.dispose();
   for(const u of [-.07,.07])pipe(M.red,[X-.236,1.73-u,z+u],[X-.236,1.73+u,z-u],.013);
  }
  sectionOverride='relais-est';
  // Trunking is bolted to the wall and descends onto the transformer bushings.
  const RX=86.45,RZ=36.8;
  b(M.rust,89.40,3.54,34.1,.64,.59,8.35);
  for(const z of [30.26,32.35,34.40,36.57,38.10]){
   b(M.iron,89.40,3.23,z,.78,.105,.12);
   pipe(M.steel,[89.06,3.24,z],[89.06,4.48,z],.045);
  }
  for(const off of [-.26,0,.26]){
   poly(off===0?M.black:M.red,[[91.26,2.53,28+off],[91.26,3.35,28+off],[91.12,3.65,28+off],[90.82,3.84,28+off],[89.46,3.84,29.24+off],[89.46,3.84,RZ+off],[88.65,3.84,RZ+off],[87.84,3.83,RZ+off],[86.3+off*2.52,3.63,RZ],[86.3+off*2.52,3.23,RZ],[86.3+off*2.52,2.31,RZ]],.076);
   for(const z of [30.75,33.10,34.87])b(M.steel,89.48,3.84,z+off*.15,.36,.076,.084);
  }
  b(M.rubber,89.77,.013,28,1.89,.025,2.40);
  for(const z of [26.83,29.17])line(89.77,z,1.88,.038,M.ivory,.029);
  // Extraction hood, intake louvres and independent amber work lamp.
  const hood=loft([[0,1.14,.91],[.17,1.15,.92],[.61,.62,.48],[.70,.57,.45]],low?8:12);
  at(RX,RZ).add(hood,M.rust,matrix([RX,3.28,RZ]));hood.dispose();
  b(M.iron,RX,4.26,RZ,1.07,.59,.79);
  grat(RX,3.27,RZ,1.64,1.27,'x');
  for(const z of [22.45,33.80]){
   b(M.iron,91.68,1.37,z,.19,1.14,1.76);
   b(M.black,91.566,1.37,z,.044,.98,1.59);
   for(let j=0;j<8;j++)b(M.steel,91.536,.955+j*.107,z,.031,.048,1.47);
  }
  b(M.iron,91.62,3.19,29.28,.25,.41,.26);b(M.amber,91.46,3.20,29.28,.13,.24,.14);
  for(let j=0;j<3;j++)b(M.steel,91.375,3.114+j*.071,29.28,.020,.025,.27);
  light(88.62,3.71,36.68,0xffc18c,83,14,0,true);
  sectionOverride=null;
 }
 function nordMaintenance(){
  sectionOverride='maintenance';
  const galleryDeck=platform.clone();galleryDeck.color.setHex(0x687075);galleryDeck.roughness=.81;
  const galleryConcrete=apron.clone();galleryConcrete.color.setHex(0x818585);galleryConcrete.roughness=.83;
  lights.push(...addNorthGallery({b,pipe,M,low,concrete:galleryConcrete,deck:galleryDeck,pink}));
  sectionOverride=null;
 }
 function ringService(){
  sectionOverride='anneau';
  for(const side of [-1,1]){
   const X=side*9.52;
   // Power distribution at the entrance, anchored to concrete footings.
   b(M.concrete,X,.24,-51.27,1.59,.48,1.61);
   b(M.iron,X,3.06,-51.27,1.20,5.16,1.26);
   b(M.rust,X,4.78,-51.27,1.45,.78,1.52);
   b(M.steel,X,5.695,-51.27,1.55,.14,1.59);
   b(M.black,X,2.91,-50.61,1.04,.88,.13);
   for(let l=0;l<6;l++)b(M.steel,X,2.57+l*.12,-50.523,.87,.037,.06);
   b(M.iron,X,1.12,-50.57,.58,.71,.11);
   b(M.cyan,X,1.32,-50.499,.31,.047,.021);
   light(X,5.33,-50.46,0xffc18c,123,18,0,true);
   const pole=side*9.98;
   for(const off of [-.29,-.09,.12,.31]){
    poly(off===-.09?M.black:M.red,[[pole+off,2.70,-51.75],[pole+off,.60,-51.75],[pole+off,.23,-52.10],[pole+off,.122,-52.61],[pole+off,.122,-56.7],[pole+off,.113,-57.12]],.063);
   }
   grat(pole,.003,-56.80,1.13,5.36);
   for(const z of [-53.12,-54.78,-56.12])b(M.iron,pole,.123,z,1.08,.079,.153);
   // Covered channel disappears under the core, keeping the cross-aisle flush.
   grat(side*6.86,0,-59.29,6.41,.63,'x');
   line(side*6.70,-59.72,5.96,.053,M.yellow,.021);
  }
  for(const x of [-11.4,11.4]){
   const side=Math.sign(x);
   line(x,-52.4,.102,10.4,M.ivory);
   for(let j=0;j<7;j++)line(x+side*.27,-48.42-j*.90,.17,.10,M.yellow,.019);
  }
  // Safety framing along the rear process deck; it does not occupy the gantry ramp.
  for(const side of [-1,1]){
   const X=side*16.8;
   b(M.iron,X,6.39,-76.05,12.31,.44,1.27);
   b(M.rust,X,6.66,-76.05,12.32,.19,1.30);
   rail(X-6.1,-75.41,X+6.1,-75.41,6.76,.94,M.red);
   for(const k of [-4.3,1.1,4.4]){
    b(M.steel,X+k,6.05,-76.27,.15,.13,.88);
    pipe(M.iron,[X+k,6.05,-76.60],[X+k,5.12,-77.3],.057);
   }
   for(const x of [X-3.4,X+3.4])light(x,6.12,-75.79,0xffc18c,103,23);
  }
  grat(0,.001,-47.27,16.9,.47,'x');
  grat(0,.001,-55.04,14.4,.43,'x');
  for(const [x,z,r] of [[-8.3,-50.1,1.91],[7.2,-48.4,1.26],[-6.3,-55.99,1.3],[3.3,-56.23,1.74]])puddle(x,z,r,.41);
  paintRingWorkstations({b,pipe,M,low,concrete:M.concrete});
  lights.push(...ringWorkstationLamps());
  workShadows?.dispose();workShadows=createRingWorkShadows(T,region('anneau').group);
  sectionOverride=null;
 }
 function inspectionDeck(){
  sectionOverride='portique';
  // Bolted beams continue down to the same deck the player can actually walk across.
  for(const z of [-93.85,-87.56]){
   for(const x of [-10.45,10.45]){
    b(M.steel,x,6.11,z,.58,.22,.52);
    b(M.iron,x,8.5,z,.33,4.76,.39);
    b(M.steel,x-.171,8.5,z,.092,4.70,.47);
    b(M.steel,x+.171,8.5,z,.092,4.70,.47);
    b(M.iron,x,10.87,z,.57,.31,.54);
    for(const k of [-.20,.20])for(const v of [-.17,.17])bolt(x+k,6.23,z+v,.039);
   }
   b(M.iron,0,10.91,z,21.38,.54,.42);
   b(M.steel,0,10.66,z,21.45,.108,.48);
   for(const side of [-1,1]){
    pipe(M.steel,[side*10.45,9.79,z],[side*8.01,10.70,z],.086);
    poly(M.red,[[side*10.61,8.23,z],[side*10.61,10.14,z],[side*10.37,10.46,z],[side*7.9,10.46,z]],.055);
    light(side*6.66,10.63,z,0xdce5f1,83,18);
   }
  }
  for(const x of [-10.45,10.45]){
   b(M.iron,x,10.90,-90.705,.44,.49,6.58);
   pipe(M.steel,[x,10.56,-93.8],[x,9.88,-91.03],.070);
   pipe(M.steel,[x,9.88,-91.03],[x,10.56,-87.61],.070);
  }
  grat(0,6.015,-87.1,39.76,.38,'x');
  // Real deck panels: 3 staggered runs, no recurring squares.
  const plates=catwalkFloor.clone();plates.roughness=.76;plates.metalness=.29;
  const serviceSteel=inspection.clone();serviceSteel.roughness=.75;
  const lanes=[[-94.91,-92.68],[-92.65,-89.48],[-89.45,-87.39],[-86.85,-86.03]];
  for(const [row,[z1,z2]] of lanes.entries()){
   const joints=[-19.96,-13.1+(row%2)*1.45,-6.7+(row%2)*.75,.39,6.9-(row%2)*1.32,13.4-(row%2)*.62,19.96];
   for(let i=1;i<joints.length;i++){
    const x1=joints[i-1],x2=joints[i];
    b((i+row)%5===0?serviceSteel:plates,(x1+x2)/2,6.014,(z1+z2)/2,x2-x1-.020,.030,z2-z1);
   }
  }
  for(const x of [-19.5,19.5])b(M.rust,x,6.040,-90.69,.13,.024,8.29);
  for(const {x,y,z,hx,hz,height} of PORTICO_CUBBIES){
   cabinet(x,y,z,2*hx,height,2*hz,{paint:M.blue,sides:2});
   b(M.rust,x,y+.154,z,2*hx+.055,.118,2*hz+.061);
   b(M.ivory,x-.31,y+1.14,z+hz+.067,.114,.057,.015);
   for(const q of [-1,1])bolt(x+q*.53,y+.22,z+hz,.028);
  }
  // The missing roof panels are replaced with a curb, mullion and roof
  // flashings. The glazing lies in the same hole as the daylight calculation.
  const skylight=PORTICO_ROOF_LIGHT;
  const sx=(skylight.x1+skylight.x2)/2,sz=(skylight.z1+skylight.z2)/2;
  for(const t of PORTICO_LANTERN_TRIMMERS)b(M.iron,t.x,t.y+t.height/2,t.z,2*t.hx,t.height,2*t.hz);
  for(const z of [skylight.z1,skylight.z2])b(M.steel,sx,18.653,z,skylight.x2-skylight.x1+.19,.145,.154);
  for(const x of [skylight.x1,sx,skylight.x2])b(M.steel,x,18.653,sz,.114,.145,skylight.z2-skylight.z1);
  // Two clear, shallow panes: far lighter tint than the industrial windows.
  const clearGlass=M.glass.clone();clearGlass.opacity=.19;clearGlass.roughness=.24;
  for(const x of [(sx+skylight.x1)/2,(sx+skylight.x2)/2])b(clearGlass,x,18.704,sz,(skylight.x2-skylight.x1)/2-.107,.028,skylight.z2-skylight.z1-.15);
  porticoShadows?.dispose();
  porticoShadows=createContactShadows(T,region('portique').group,8,{name:'JANUS · appuis du portique',rectangular:true,opacity:.38});
  for(const x of [-13,-7,7,13]){
   line(x,-90.78,.089,6.63,M.ivory,6.016);
   // Tie-down lugs and cables are kept tight to the rails.
   const Z=-94.48;
   b(M.steel,x,6.065,Z,.26,.119,.22);
   pipe(M.iron,[x-.09,6.115,Z],[x+.09,6.115,Z],.045);
  }
  for(const x of [-18.8,-13.1,-7.3,7.3,13.1,18.8]){
   b(M.iron,x,6.425,-86.39,.24,.21,.23);
   b(M.white,x,6.382,-86.516,.134,.078,.022);
  }
  for(const side of [-1,1]){
   const X=side*16.75,Z=-94.48;
   poly(M.red,[[X,6.178,Z],[side*12.41,6.178,Z],[side*10.95,6.204,Z],[side*8.68,6.204,Z]],.031);
   b(M.black,side*12.24,6.134,Z,.25,.13,.22);
  }
  sectionOverride=null;
 }
 function archiveCase(x,z){
  const y=0,d=.79,w=1.13;
  b(M.black,x,.086,z,w,.16,d);
  for(const u of [-.47,.47]){
   b(M.steel,x+u*w,.94,z,.091,1.83,d);
   b(M.iron,x+u*w,.94,z+d*.445,.102,1.85,.071);
  }
  b(M.rust,x,1.83,z,w,.11,d);
  b(M.black,x,.93,z-d*.41,w*.88,1.71,.075);
  for(let n=0;n<3;n++){
   const Y=.30+n*.51;
   b(M.steel,x,Y,z,w*.94,.061,d*.9);
   if(n<2)trunk(x-.08,Y+.032,z,.70,.34,.57);
   else{b(M.iron,x,Y+.168,z,.84,.231,.57);for(const u of [-.18,.18])b(M.amber,x+u,Y+.193,z+.294,.066,.037,.020);}
  }
 }
 function archiveSeat(x,z){
  const stem=.12;
  pipe(M.iron,[x,.098,z],[x,.56,z],stem);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*.4,xx=x+Math.sin(a)*.44,zz=z+Math.cos(a)*.44;
   pipe(M.steel,[x,.145,z],[xx,.098,zz],.034);
   pipe(M.rubber,[xx-.024,.055,zz],[xx+.024,.055,zz],.075);
  }
  b(M.iron,x,.56,z,.62,.107,.63);
  b(M.rubber,x,.628,z,.60,.093,.58);
  for(const u of [-.245,.245])poly(M.steel,[[x+u,.59,z+.12],[x+u,.65,z+.315],[x+u,.93,z+.37],[x+u,1.153,z+.37]],.030);
  b(M.black,x,1.0,z+.365,.59,.56,.11);
  b(M.rubber,x,1.0,z+.303,.55,.49,.065);
  for(const u of [-.21,.21])b(M.iron,x+u,.988,z+.267,.018,.423,.017);
 }
 function archiveLamp(x,z){
  b(M.iron,x,1.001,z,.34,.074,.30);
  poly(M.steel,[[x,1.035,z],[x-.06,1.325,z],[x+.08,1.62,z+.099],[x+.35,1.73,z+.244]],.032);
  poly(M.black,[[x+.042,1.05,z+.036],[x-.012,1.35,z+.041],[x+.09,1.58,z+.146],[x+.38,1.73,z+.277]],.016);
  pipe(M.iron,[x+.336,1.68,z+.255],[x+.43,1.59,z+.285],.16,.286);
  pipe(M.amber,[x+.432,1.586,z+.285],[x+.442,1.565,z+.286],.249);
  lights.push({x:x+.47,y:1.55,z:z+.31,color:0xffba70,intensity:26,distance:7,accent:true});
 }
 function archiveNiche(){
  sectionOverride='archive';
  // Under-deck archive, with an open approach from both sides of the desk.
  for(const side of [-1,1]){
   const X=side*4.22;
   b(M.concrete,X,1.815,-79.2,2.1,3.63,.37);
   b(M.iron,X,3.69,-79.10,2.15,.17,.51);
   b(M.steel,side*5.18,1.81,-79.03,.22,3.62,.45);
   b(M.iron,side*5.27,1.89,-77.04,.21,3.78,.29);
   b(M.rust,side*5.19,2.86,-78.18,.081,1.68,1.92);
   for(const z of [-79.6,-77.84]){
    pipe(M.iron,[side*5.30,2.65,z],[side*5.19,4.59,z+.42],.060);
   }
   for(const k of [0,.16,.31])poly(k===.16?M.black:M.red,[[side*5.15,.29,-78.25-k],[side*5.15,2.55,-78.25-k],[side*4.95,2.79,-78.26-k],[side*4.55,2.89,-78.28-k],[side*3.13,2.89,-79.0-k]],.053);
   light(side*4.72,3.85,-76.90,0xffc18c,66,13,Math.PI/2,true);
  }
  grat(0,0,-74.68,7.29,.34,'x');
  for(const X of [-2.57,2.57])line(X,-75.1,.052,3.62,M.ivory,.013);
  archiveLamp(-1.69,-77.50);
  // There is a dedicated place for reagents, trace logs and a manual probe.
  for(const X of [-1.43,1.53]){
   b(M.iron,X,.40,-77.57,.51,.72,.69);
   for(let j=0;j<3;j++){
    b(M.steel,X,.29+j*.172,-77.191,.451,.122,.056);
    b(M.black,X,.33+j*.172,-77.151,.141,.032,.066);
   }
  }
  b(M.black,-1.03,1.011,-77.23,.39,.046,.277);
  b(M.ivory,-1.02,1.042,-77.224,.351,.023,.24);
  pipe(M.iron,[-1.064,1.062,-77.298],[-.918,1.062,-77.243],.015);
  b(M.iron,1.53,1.105,-77.73,.46,.294,.31);
  for(const X of [1.41,1.63])pipe(M.ivory,[X,1.18,-77.581],[X,1.18,-77.552],.076);
  for(let i=0;i<3;i++)b(i===1?M.amber:M.black,1.38+i*.12,1.04,-77.542,.049,.043,.018);
  sectionOverride=null;
 }
 function architecture(){
  sectionOverride='quai';
  b(M.yellow,1.5,8.3,84,38.2,.66,.68);b(M.iron,1.5,8.68,84,39,.117,.86);
  for(let x=-16;x<19;x+=3.1){pipe(M.steel,[x,7.99,83.5],[x+2.9,8.64,83.5],.083);pipe(M.yellow,[x,8.65,83.64],[x,9.23,83.64],.034);}
  pipe(M.yellow,[-17,9.23,83.64],[20,9.23,83.64],.039);b(M.iron,8,7.90,84,1.35,.55,.9);
  pipe(M.black,[8,7.75,84],[8,6.16,84],.035);
  const hook=new T.TorusGeometry(.24,.062,8,20,5);at(8,84).add(hook,M.steel,matrix([8,6.15,84],[0,0,-Math.PI/2]));hook.dispose();
  light(-6,8.05,84,0xffc18c,170,26,0,true);light(15,8.05,84,0xffc18c,228,27,0,true);
  // Two parallel trusses carry the full bridge; the open web makes its load path legible.
  for(const z of [82.96,85.04]){
   b(M.yellow,1.5,8.35,z,38.2,.36,.29);b(M.yellow,1.5,9.33,z,38.2,.25,.27);
   for(let x=-16.6;x<19;x+=3.08){pipe(M.yellow,[x,8.28,z],[x+2.92,9.27,z],.081);pipe(M.iron,[x,9.24,z],[x+2.92,8.31,z],.056);}
  }
  for(const x of [-16,-10,-4,2,8,14,20])b(M.steel,x,8.78,84,.14,.12,2.33);
  rail(-23,94,-10,94,0,1.02,M.yellow);rail(8,94,23,94,0,1.02,M.yellow);
  // Upper masses sit behind the playable perimeter: an industrial skyline, not an exposed map edge.
  for(const [x,z,w,h,d] of [[-18,65,11,14,9],[17,65,10,12,8],[32,74,13,12,15],[-34,86,14,11,24]]){
   b(masonry,x,h*.5,z,w,h,d);b(M.roof,x,h+.19,z,w+.45,.38,d+.4);b(M.iron,x,h*.72,z+d*.52,w*.91,1.06,.21);
   for(let i=0;i<8;i++){const u=x+(i-3.5)*w/10;b(M.glass,u,h*.72,z+d*.54,w/11,.76,.072);if(i%3===0)b(M.amber,u,h*.68,z+d*.55,w/13,.035,.01);}
   for(const u of [-.35,.35])pipe(M.red,[x+u*w,4.6,z+d*.56],[x+u*w,h-.4,z+d*.56],.13);
  }
  for(const x of [-21,22])for(const yy of [2.4,2.72,3.04])poly(M.red,[[x,yy,93],[x,yy,78],[x,yy+.58,76],[x,yy+.58,74]],.080);
  for(const [x,z] of [[-19,83],[-21,79],[20.7,79],[21.4,89],[-21,91],[2.25,92.9],[.7,92.8],[-1.62,92.7],[-2.81,91.6],[13.2,91.2],[11.3,91.1]])trunk(x,0,z,1.13,.77,.77);
  sectionOverride='sas';
  for(const z of [65.6,71.8]){
   for(const x of [-1.75,1.75]){b(M.steel,x,1.55,z,.31,3.1,.43);b(M.black,x,1.54,z-.24,.26,2.78,.075);b(M.white,x,1.52,z-.285,.091,2.51,.026);}
   b(M.iron,0,3.12,z,3.64,.32,.49);light(0,2.96,z,0xb7d2fa,25,11);grat(0,0,z,3.5,.35,'x');
  }
  sectionOverride='cour';
  for(let side of [-1,1]){
   const X=side*37.2;for(let z=-22;z<60;z+=7){
    b(M.iron,X,5.85,z,1.12,.25,6.8);b(M.rust,X,5.66,z,.91,.20,6.8);b(M.steel,X,4.51,z,1.04,.22,.33);
    if((z+22)%14===0){b(M.concrete,side*38.1,3.8,z,1.06,7.6,1.3);light(X,5.5,z,0xb7d2fa,220,28);}
   }
   for(let z=25;z<57;z+=8){poly(M.red,[[side*39,1.3,z],[side*39,5.2,z],[side*38.6,5.7,z],[side*36.7,5.7,z]],.12);}
  }
  for(const x of [-12.2,12.2]){line(x,20,.14,67);for(let z=-24;z<59;z+=7)line(x+(x<0?-.44:.44),z,.09,2.6);}
  for(const z of [-20,-6,9,23,37,52]){light(-2,4.24,z,0xffc18c,32,13);light(2,4.24,z,0xffc18c,30,13);}
  sectionOverride='hangar';
  const hangar=AREAS.find(a=>a.id==='hangar'),roof=m04HangarRoofPlan(hangar,.2);
  for(const z of [1.8,10.43,18.1,26.8,34.5,42.4,50.7,55.8]){
   const y=11.94;
   b(M.steel,-66,y-.59,z,51.83,.24,.14);
   b(M.iron,-66,y-.08,z,51.9,.17,.15);
   for(let x=-90;x<-42;x+=5.4)pipe(M.iron,[x,y-.59,z],[x+3.1,y-.16,z],.062);
   light(-76,y-1.42,z,0xffc18c,255,31);light(-57,y-1.42,z,0xc0d4ef,197,27);
  }
  for(const f of roof.solid)b(M.roof,(f.x1+f.x2)/2,hangar.roof+.149,(f.z1+f.z2)/2,f.x2-f.x1,.296,f.z2-f.z1);
  function roofSlope(mat,x1,x2,z1,z2,y1,y2){
   const depth=Math.hypot(z2-z1,y2-y1),g=new T.BoxGeometry(x2-x1,.093,depth),coords=g.attributes.uv;
   if(mat.map)for(let i=0;i<coords.count;i++)coords.setXY(i,coords.getX(i)*(x2-x1)/2.8,coords.getY(i)*depth/2.1);
   at((x1+x2)/2,(z1+z2)/2).add(g,mat,matrix([(x1+x2)/2,(y1+y2)/2,(z1+z2)/2],[-Math.atan2(y2-y1,z2-z1),0,0]));g.dispose();
  }
  for(const pane of roof.panes){
   const {x1,x2,z1,z2}=pane,{eave,top,ridge}=m04HangarLantern(hangar,pane);
   roofSlope(M.glass,x1,x2,z1,ridge,eave,top);roofSlope(M.roof,x1,x2,ridge,z2,top,eave);
   for(const [Z,Y] of [[z1,eave],[z2,eave],[ridge,top]])b(M.steel,(x1+x2)/2,Y,Z,x2-x1+.10,.142,.135);
   for(let u=x1;u<=x2+.01;u+=2.5)pipe(M.iron,[u,eave,z1],[u,top,ridge],.056);
   for(const u of [x1,x2]){
    const cheek=new T.BufferGeometry();
    const a=[u,eave,z1],b1=[u,top,ridge],c=[u,eave,z2];
    cheek.setAttribute('position',new T.Float32BufferAttribute([...a,...b1,...c,...c,...b1,...a],3));cheek.setAttribute('uv',new T.Float32BufferAttribute([0,0,.4,1,1,0,1,0,.4,1,0,0],2));cheek.computeVertexNormals();
    at(u,z1).add(cheek,M.roof);cheek.dispose();
   }
   // Filtered night light admits cool highlights through the northlights.
   lights.push({x:-66,y:eave-.45,z:ridge,color:0x96b4ff,intensity:166,distance:23});
  }
  b(M.yellow,-65,9.6,28,48,.56,.58);b(M.iron,-67,9.15,28,1.42,.51,1.15);pipe(M.black,[-67,9.04,28],[-67,6.71,28],.047);
  for(const z of [8,20,36,49]){
   light(-89,4.6,z,0xffc18c,87,16);light(-46,4.6,z,0xb7d2fa,68,16);
   pipe(M.red,[-44,5.92,z],[-90,5.92,z],.086);for(let x=-87;x<-46;x+=7)pipe(M.steel,[x,5.9,z],[x,11.8,z],.036);
  }
  for(const x of [-68.5,-63.8])line(x,28,.12,54);for(const z of [5,51])b(M.iron,-66,10.16,z,47,.19,.18);
  sectionOverride='atelier';
  for(const x of [44,52,60,68,76]){
   for(const z of [8,17,28,38,47])light(x,4.21,z,0xb7d2fa,64,16);
   for(let i=0;i<3;i++){const X=x-.26+i*.11;poly(i===0?M.red:M.black,[[X,3.15,1],[X,3.92,4],[X,3.92,21],[X,3.64,22.9],[X,3.92,25],[X,3.92,54]],.049);}
  }
  sectionOverride='relais-est';grat(88,0,27,1.09,4.27);light(82.5,4.24,28,0xb7d2fa,49,11);
  for(const z of [18.5,20.8,23.1,25.4,32.5,37])b(M.iron,91.74,2.6,z,.11,3.95,.16);
  sectionOverride='anneau';
  for(const x of [-30,30]){
   line(x-2.1,-58,.11,11);line(x+2.1,-58,.11,11);light(x,4.84,-57,0xb7d2fa,126,21);
   for(let j=0;j<4;j++)poly(M.red,[[x+(.25*j-.36),.10,-61.1],[x+(.25*j-.36),.14,-65.7],[x*.5+(.21*j-.3),.15,-65.7],[Math.sign(x)*6.12,.52,-64.7+j*.29]],.054);
  }
  for(const x of [-22,-11,11,22]){light(x,4.9,-72,0xb7d2fa,88,18);grat(x,0,-66,2,.48,'x');}
  for(const x of [-33,-23,-13,13,23,33])light(x,5.77,-87,0xb7d2fa,41,16);
  sectionOverride='portique';for(const z of [-94,-90,-86.6]){b(M.iron,0,5.51,z,41,.70,.42);b(M.steel,0,5.14,z,41,.15,.55);}
  sectionOverride='archive';
  for(const x of [-5.5,5.5]){b(M.iron,x,2.5,-81,.28,5,.34);b(M.iron,x,4.8,-81,.53,.27,10);}
  b(M.roof,0,4.83,-81,11,.17,9.3);
  for(const z of [-85,-81,-77])b(M.steel,0,4.55,z,11,.33,.21);
  light(-.7,2.47,-76.9,0xffc18c,12,6);for(const x of [-3.7,-3.45,-3.17])poly(M.red,[[x,.17,-79.2],[x,2.3,-79.2],[x,2.55,-78.92],[x,2.55,-76.8]],.044);
  sectionOverride=null;
 }
 function makeDoor(d){
  const {centre:x,fixed:z,width:w,height:h}=d,a=new Assembly(),g=new T.Group();g.position.set(x,0,z);root.add(g);g.name='JANUS / vantail '+d.id;
  b(M.rust,0,h*.52,0,w,h,.25,0,a);
  for(let i=1;i<=4;i++)b(M.steel,0,h*i/5,0,w-.06,.063,.32,0,a);
  for(const u of [-w*.40,w*.40])b(M.yellow,u,h*.51,.155,.095,h*.88,.028,0,a);
  a.build(g);for(const it of a.items)it.geometry.dispose();a.items.length=0;
  b(M.iron,x,h+.19,z,w+.62,.36,.61);for(const s of [-1,1])b(M.steel,x+s*(w/2+.117),h*.52,z,.233,h+.32,.53);
  doors.set(d.id,{g,h,open:d.open?1:0,target:d.open?1:0});g.position.y=(d.open?1:0)*(h+.36);g.visible=!d.open;
  b(M.concrete,x,h+.68,z,w+.45,.86,.63);b(M.rust,x,h+.695,z+.34,w+.35,.63,.1);
  for(const k of [-.32,-.11,.11,.32])b(M.black,x+w*k,h+.68,z+.40,.078,.28,.036);
 }
 let daylight;
 function build(obstacles){
  const sunDirection=directionToSun(sun),hangar=AREAS.find(a=>a.id==='hangar');
  daylight?.dispose();porticoSun?.dispose();
  const clear=obstacles.filter(o=>o.kind!=='verrière JANUS'&&o.kind!=='versant JANUS');
  daylight=mountDaylightBays(T,root,planNorthlights(hangar,m04HangarRoofPlan,m04HangarLantern,sunDirection,clear),{low,sunDirection,dustStrength:.024,groundStrength:.51,name:'JANUS · lumière filtrée par les lanterneaux',radius:22,maxActive:low?2:3});
  porticoSun=mountDaylightBays(T,root,porticoLightPlan(sunDirection,clear),{low,sunDirection,dustStrength:.060,groundStrength:.65,name:'JANUS · soleil sur le portique',radius:27,maxActive:1});
  ground();for(const o of obstacles)detail(o);architecture();entranceDetails();courtSystems();shopSystems();serverServices();nordMaintenance();ringService();inspectionDeck();archiveNiche();
  buildStationFabric({T,M,masonry,pink,enamel,low,b,pipe,light,region,
   select:id=>{sectionOverride=id;}});
  for(const s of OBJECTIVE_STATIONS)if(s.id.startsWith('stab-')){
   const x=s.x,z=s.z,y=s.y;
   cabinet(x,y,z,.52,1.43,.46,{paint:M.iron,button:s.id,sides:1,yaw:0});
  }
  for(const d of DOORS)makeDoor(d);
  for(const {a,group} of [...regions.values(),...racksByHall.values(),{a:hangarRacks,group:hangarRackGroup}]){
   pieces+=a.items.length;
   for(const mesh of a.build(group)){triangles+=((mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3);}
   for(const it of a.items)it.geometry.dispose();a.items.length=0;
  }
 }
 function openPortal(x,y,z,{charge=3.2,hold=2.2}={}){
  const fx=createElectricPortal(T,{height:3.6,low,webgpu}),group=fx.group;
  group.position.set(x,y,z);root.add(group);portals.push({fx,group,charge,hold,t:0,closing:false});
 }
 function update(t,dt,camera,player){runoff.update(t);daylight?.update(camera);workShadows?.update(player);porticoSun?.update(camera);
  if(porticoShadows){const nearby=player&&Math.hypot(player.x,(player.elevation||0)-6,player.z+90)<30;porticoShadows.update(nearby?[
   ...PORTICO_CUBBIES.map(o=>({x:o.x,z:o.z,y:6.047,w:1.99,d:1.24})),
   ...[-10.45,10.45].flatMap(x=>[-93.85,-87.56].map(z=>({x,z,y:6.047,w:1.04,d:1.02})))
  ]:[]);}
  const p=camera.position;
  const zone=p.y>22?null:areaAt(p.x,p.z);
  // The courtyard lies entirely behind the north door whenever the viewer is facing through
  // the passage. Keep the rear visible when looking back, overhead, or through an XR camera.
  const forwardNorth=(zone==='maintenance'||zone==='anneau')&&camera.isPerspectiveCamera&&!camera.isArrayCamera
   &&(camera.aspect||1)<2.4&&(camera.fov||90)<85
   &&camera.getWorldDirection(viewDirection).z<-.97;
  const rearOutside=forwardNorth&&(zone==='maintenance'?p.z< -30.72:p.z< -42.40);
  const insideSas=low&&camera.isPerspectiveCamera&&!camera.isArrayCamera&&zone==='sas'&&p.y>0&&p.y<3.12&&p.z>=62.69&&p.z<=73.69;
  const solidSas=insideSas&&(doors.get('sas')?.open??1)<.035;
  const regionKey=(zone??'all')+':'+Number(rearOutside)+':'+Number(solidSas);
  if(lastRegion!==regionKey){
   lastRegion=regionKey;const set=visibleFrom[zone];
   for(const [id,r] of regions)r.group.visible=(!set||set.includes(id))&&!(rearOutside&&(zone==='maintenance'?id==='cour':id==='maintenance'))&&!(solidSas&&id==='cour');
  }
  // Never cull an exterior facade or use these single-view portal checks in XR.
  let westVisible=true,eastVisible=true;
  if(low&&zone==='cour'&&p.y>.30&&p.y<4.20&&p.x> -39.1&&p.x<39.1&&camera.isPerspectiveCamera&&!camera.isArrayCamera){
   viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   viewerFrustum.setFromProjectionMatrix(viewProjection,camera.coordinateSystem);
   westVisible=viewerFrustum.intersectsBox(windowLeft);eastVisible=viewerFrustum.intersectsBox(windowRight);
  }
  hangarRackGroup.visible=westVisible;
  const insideHall=zone==='atelier'&&p.x<79.5&&p.y<4.2;
  for(const [key,r] of racksByHall)r.group.visible=eastVisible&&(!insideHall||(key==='nord'?p.z>=25.8:p.z<=30.3));
  for(const d of doors.values()){d.open+=Math.sign(d.target-d.open)*Math.min(Math.abs(d.target-d.open),Math.max(0,dt)*1.7);d.g.position.y=d.open*(d.h+.36);d.g.visible=d.open<.97;}
  power+=(targetPower-power)*(1-Math.exp(-dt*2.7));
  for(const {beam,opacity} of reactorFX){beam.visible=power>.015;if(beam.material.transparent)beam.material.opacity=opacity*power*(.90+.10*Math.sin(t*5+opacity));}
  if(t>lightTick){lightTick=t+.12;const nearest=lights.map(o=>[o,(p.x-o.x)**2+(p.y-o.y)**2+(p.z-o.z)**2]).filter(([o,d])=>d<o.distance**2*1.45).sort(([a,da],[b,db])=>(['quai','sas','cour','hangar','atelier','relais-est','maintenance','anneau','portique'].includes(zone))?(b.intensity*(b.accent?1.30:1)/(db+5))-(a.intensity*(a.accent?1.30:1)/(da+5)):da-db);
  const readyLights=zone==='anneau'?prioritizeRingLights(nearest,pools.length,power):nearest;
  pools.forEach((lamp,i)=>{const a=readyLights[i]?.[0];if(!a){lamp.intensity=0;return;}
   lamp.position.set(a.x,a.y,a.z);lamp.color.setHex(a.color);lamp.distance=a.distance;lamp.intensity=a.intensity*(a.reactor?power:1);
  });}
  for(let i=portals.length-1;i>=0;i--){const o=portals[i];o.t+=dt;const end=o.charge+o.hold,closingAge=o.t>=end?o.t-end:null;
   if(closingAge!==null&&!o.closing){o.closing=true;onPortalClose(o.group.position);}
   o.group.lookAt(p.x,o.group.position.y,p.z);o.fx.update(t,{age:o.t,closingAge});
   if(closingAge!==null&&closingAge>=PORTAL_CLOSE_SECONDS){o.fx.dispose();portals.splice(i,1);}
  }
  for(const d of controls.values()){
   d.q.material.color.setHex(d.done||d.powered?0x59d0cb:d.available?0xffba70:0x9a3227);
   if(d.hinge)d.hinge.rotation.z+=( (d.done||d.powered?-.98:d.available?-.19:0)-d.hinge.rotation.z)*Math.min(1,dt*4.5);
  }
 }
 return {root,sun,M,openPortal,get ready(){return Promise.all(tasks);},build,update,setDoor(id,v){const d=doors.get(id);if(d)d.target=v?1:0;},
  setPower(id,v){const d=controls.get(id);if(d)d.powered=!!v;},breach(v){targetPower=v;},
  markDone(id,v=true){const d=controls.get(id);if(d)d.done=!!v;},
  setAvailable(list){const set=new Set(list);for(const [id,d]of controls)d.available=set.has(id);},
  blockingDoors:()=>[...doors].filter(([,d])=>(d.h+.36)*d.open<2).map(([id])=>id),
  shadowSignature:()=>String(lastRegion)+':'+Array.from(doors.values(),d=>Math.round(d.open*24)).join(','),
  stats:()=>({independent:true,sequences:SEQUENCES.length,regions:regions.size,pieces,triangles:Math.round(triangles),lightPool:pools.length,portals:portals.length,doors:Object.fromEntries([...doors].map(([k,v])=>[k,v.open]))})};
}
