import {JanusBatch,loadJanusModels,janusObjects} from './m04-blender.js?v=1';
import {janusPhotoMaps,projectJanusPhotoUV} from './m04-hf-materials.js';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {makeM04LightSelector} from './m04-light-pool.js';
import {createTechnicalFloorKit,isTechnicalRoom} from './campaign-technical-floor.js?v=1';
import {directionToSun,mountDaylightBays,planNorthlights} from './campaign-aperture-daylight.js';
import {createNeriticSurface} from './neritic-surface.js?v=pw-water-2';
import {buildStationFabric, suspendedSurveyDrone} from './m04-station-fabric.js?v=hangar-relais-1-janus4';
import {Assembly,bevelBox,limb,loft,matrix} from './geo.js';
import {QUAY_CASES,AREAS,DOORS,FLOORS,OBJECTIVE_STATIONS,SEQUENCES,areaAt,ANNULAR_HEAD} from './m04bis-layout.js?v=janus-head-v63-cases-1';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {m04HangarRoofPlan,m04HangarLantern} from './m04-hangar-roof.js';
import {M04_BASE_PANELS} from './m04-floor-finish.js';
import {reserveM04WetPatch} from './m04bis-surface-stability.js';
import {createElectricPortal,PORTAL_CLOSE_SECONDS} from './electric-portal.js';

export function createM04BisArt(T,scene,{quality='normal',compact=false,onPortalClose=()=>{},webgpu=false,bake=null}={}){
 const packed=!bake&&typeof window!=='undefined';
 const remodel=packed||!!bake;
 const batch=()=>packed?new JanusBatch():new Assembly();
 const low=compact||quality==='low',root=new T.Group();root.name='JANUS / 4 bis / environnement indépendant';scene.add(root);
 scene.background=new T.Color(0x6a747d);scene.fog=new T.FogExp2(0x59667a,low?.0069:.0059);
 const sun=new T.DirectionalLight(0xffeed9,1.32);sun.position.set(-34,62,20);scene.add(sun,sun.target,new T.HemisphereLight(0xc0d2f3,0x605267,1.38));
 const load=new T.TextureLoader(),tasks=[];
 tasks.push(new Promise(resolve=>{load.load('./assets/cc0-m03-env/convoi-overcast.webp',sky=>{
  sky.name='JANUS / ciel couvert CC0';sky.mapping=T.EquirectangularReflectionMapping;sky.colorSpace=T.SRGBColorSpace;
  scene.background=sky;scene.backgroundRotation.y=.88;scene.environment=sky;scene.environmentIntensity=.47;scene.backgroundIntensity=.91;scene.backgroundBlurriness=.012;resolve();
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
 M.rust=new T.MeshStandardMaterial({color:0x9ca6ad,...janusPhotoMaps(tex,'coating'),
  normalScale:new T.Vector2(.27,.27),metalness:.49,roughness:.72});
 const enamel=new T.MeshStandardMaterial({map:tex('station-markings.webp',true,'m04bis'),roughness:.72,metalness:.18});
 const pink=metal(0x9d3e60,.61,.27);
 const archiveDisplay=tex('archive-display.webp',true,'m04bis');
 const diagnosticTexture=tex('diagnostic-ecran.webp',true,'m04bis');
 diagnosticTexture.wrapS=diagnosticTexture.wrapT=T.ClampToEdgeWrapping;
 const monitorFace=new T.MeshBasicMaterial({map:diagnosticTexture,color:0xc2d0cb,toneMapped:false});
 const runoff=createNeriticSurface(T,{webgpu,low,profile:'runoff',puddle:true,swell:0,color:0x374756,skyColor:0x8f9db6,flow:.34,exposure:.43,opacity:.60,refraction:false});
 const damp=runoff.material;damp.polygonOffset=true;damp.polygonOffsetFactor=-1;damp.polygonOffsetUnits=-1;
 const apron=new T.MeshStandardMaterial({color:0xb1bec6,map:tex('concrete_floor_worn_001_diff_1024.jpg',true,'m04'),
  normalMap:tex('concrete_floor_worn_001_nor_1024.jpg',false,'m04'),roughnessMap:tex('concrete_floor_worn_001_rough_512.jpg',false,'m04'),
  normalScale:new T.Vector2(.31,.31),metalness:.025,roughness:.72});
 // 01 · One metre-aligned, non-repeating albedo for the whole arrival platform.
 const platform=apron.clone();platform.color.setHex(0xb9c1cb);platform.roughness=.87;platform.metalness=.02;
 platform.map=tex('quai-dalles-jointes.webp',true,'m04bis');
 platform.map.wrapS=platform.map.wrapT=T.ClampToEdgeWrapping;platform.normalScale.set(.072,.072);
 platform.roughnessMap=null;
 const quayWear=M.rust.clone();quayWear.color.setHex(0x798795);quayWear.roughness=.72;
 const quayPlastic=metal(0x394751,.77,.24);
 const carriageSeat=metal(0x43575c,.83,.09);
 const trainPractical=lit(0xa6c8c0);
 const courtFloor=M.asphalt.clone();courtFloor.map=tex('cour-enrobe-gris.webp',true,'m04bis');
 courtFloor.color.setHex(0xa7adb4);courtFloor.normalScale.set(.44,.44);courtFloor.roughness=1;courtFloor.metalness=.018;
 // The weathering, cast relief and finish variation share one metric UV.
 const wearAtlas=(name)=>{
  const mat=apron.clone();
  mat.color.setHex(0xb4bdc4);mat.roughness=1;mat.metalness=.018;
  mat.map=tex(name+'-beton.webp',true,'m04bis');
  mat.normalMap=tex(name+'-relief.webp',false,'m04bis');
  mat.roughnessMap=tex(name+'-rugosite.webp',false,'m04bis');
  for(const map of [mat.map,mat.normalMap,mat.roughnessMap])map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
  mat.normalScale.set(.88,.88);return mat;
 };
 const courtApron=wearAtlas('parvis-sud'),westApron=wearAtlas('seuil-ouest'),hangarSlabs=wearAtlas('hangar-atelier');
 const ringEntry=wearAtlas('anneau-entree');ringEntry.color.setHex(0xa6b2be);ringEntry.normalScale.set(.66,.66);
 const benchEnamel=M.rust.clone();benchEnamel.color.setHex(0x718694);benchEnamel.roughness=.85;benchEnamel.metalness=.29;
 const benchInox=M.rust.clone();benchInox.color.setHex(0xb3c2ca);benchInox.roughness=.57;benchInox.metalness=.73;
 const satinCoat=(rgb,roughness,metalness,grain)=>{
  const mat=metal(rgb,roughness,metalness);
  mat.normalMap=M.rust.normalMap;mat.normalScale.set(grain,grain);mat.roughnessMap=M.rust.roughnessMap;
  return mat;
 };
 const surveyShell=satinCoat(0xa6b1bb,.74,.34,.31);
 const hoistCoat=satinCoat(0xb88637,.75,.30,.34);
 const relayEnamel=satinCoat(0x52697b,.78,.28,.43);
 const thresholdSteel=satinCoat(0x87939d,.79,.43,.36);
 const boardCast=masonry.clone();boardCast.color.setHex(0xa6a7a4);boardCast.normalScale.set(.83,.83);
 const galvWeather=M.rust.clone();galvWeather.color.setHex(0x7d8b94);galvWeather.normalScale.set(.55,.55);galvWeather.metalness=.58;galvWeather.roughness=.91;
 const courtGalv=M.rust.clone();courtGalv.color.setHex(0x9caab2);courtGalv.roughness=.73;
 const courtCoat=M.rust.clone();courtCoat.color.setHex(0x606f70);courtCoat.metalness=.31;
 const courtClear=lit(0xf1d3a7);
 // JANUS tread: use a real photographed diamond plate, registered albedo,
 // OpenGL normal and roughness. All deck clones share these same 256² maps.
 // The former 512² rusty-painted albedo / normal were never rendered.
 const catwalkFloor=new T.MeshStandardMaterial({color:0x90979d,...janusPhotoMaps(tex,'tread'),
  normalScale:new T.Vector2(.38,.38),roughness:.49,metalness:.34});
 const crownTread=catwalkFloor.clone();crownTread.color.setHex(0x677783);
 crownTread.normalScale.set(.33,.33);crownTread.roughness=.76;crownTread.metalness=.44;
 const ringFloor=M.concrete.clone();ringFloor.map=tex('anneau-gris.webp',true,'m04bis');ringFloor.color.setHex(0xaeb8c3);ringFloor.normalScale.set(.49,.49);ringFloor.roughness=.88;ringFloor.metalness=.027;
 const technicalFloor=apron.clone();technicalFloor.color.setHex(0x747879);technicalFloor.roughness=.51;technicalFloor.metalness=.10;
 const shopFloor=hangarSlabs;shopFloor.color.setHex(0xa6b1bb);
 const inspection=apron.clone();inspection.color.setHex(0x818e9a);
 inspection.roughness=.87;inspection.roughnessMap=null;inspection.metalness=.026;
 inspection.normalScale.set(.32,.32);
 const sasCoated=M.rust.clone();sasCoated.color.setHex(0x889ba9);sasCoated.metalness=.24;sasCoated.roughness=.73;
 const sasSatin=M.rust.clone();sasSatin.color.setHex(0x8e9ba8);sasSatin.metalness=.67;sasSatin.roughness=.48;
 const sasFrost=lit(0xa6c8c0);
 const castWall=masonry.clone();castWall.color.setHex(0x818080);castWall.roughness=.71;
 const wetPatches=[];
 const models=Object.create(null);
 const regions=new Map(),lights=[],doors=new Map(),controls=new Map(),portals=[],reactorFX=[];
 let power=1,targetPower=1,pieces=0,triangles=0,sectionOverride=null;
 const visibleFrom={
  quai:['quai','sas','cour','enceinte'],sas:['quai','sas','cour','enceinte'],cour:['quai','sas','cour','hangar','atelier','relais-est','maintenance','enceinte'],
  hangar:['hangar','cour','enceinte'],atelier:['atelier','relais-est','cour','enceinte'],'relais-est':['relais-est','atelier','cour','enceinte'],
  maintenance:['cour','maintenance','anneau','archive','portique','enceinte'],anneau:['anneau','archive','portique','maintenance','enceinte'],
  portique:['anneau','archive','portique','maintenance','enceinte']
 };
 let lastRegion=null,lightTick=-1;
 const viewDirection=new T.Vector3();
 const pools=Array.from({length:low?3:5},()=>{const l=new T.PointLight(0xffc19b,0,13,1.78);scene.add(l);return l;});
 const selectLights=makeM04LightSelector(pools.length);
 const sockets=pools.map(lamp=>({lamp,source:null,next:null}));
 function illuminate(t,dt,p,zone){
  if(t>lightTick||t<lightTick-.13){
   lightTick=t+.12;
   const picks=selectLights(lights,p,zone);
   // Keep the lamps which still rank in the pool in their own slots.
   for(const socket of sockets)socket.next=picks.includes(socket.source)?socket.source:null;
   for(const pick of picks){
    if(!pick||sockets.some(s=>s.next===pick))continue;
    const free=sockets.find(s=>!s.next);
    free.next=pick;
   }
  }
  const gain=zone==='maintenance'?.40:zone==='atelier'?.42:zone==='sas'?.60:zone==='relais-est'?.59:zone==='quai'?.67:zone==='cour'?.75:.84;
  const blend=1-Math.exp(-dt*17);
  for(const s of sockets){
   const lamp=s.lamp;
   if(s.next!==s.source){
    if(lamp.intensity>1&&dt>0){lamp.intensity*=Math.exp(-dt*29);continue;}
    s.source=s.next;
    if(!s.source){lamp.intensity=0;continue;}
    lamp.position.set(s.source.x,s.source.y,s.source.z);
    lamp.color.setHex(s.source.color);
    lamp.distance=s.source.distance;
   }
   if(s.source){
    const target=s.source.intensity*(s.source.reactor?power:gain);
    lamp.intensity+=dt>0?(target-lamp.intensity)*blend:target-lamp.intensity;
   }
  }
 }
 const region=id=>{if(!regions.has(id)){const a=batch(),group=new T.Group();group.name='JANUS / '+id;root.add(group);regions.set(id,{a,group});}return regions.get(id);};
 const racksByHall=new Map();
 function rackBatch(z){
  const key=z<28?'sud':'nord';
  if(!racksByHall.has(key)){
   const a=batch(),group=new T.Group();group.name='JANUS / baies '+key;
   region('atelier').group.add(group);racksByHall.set(key,{a,group});
  }
  return racksByHall.get(key).a;
 }
 const hangarRacks=batch(),hangarRackGroup=new T.Group();
 hangarRackGroup.name='JANUS / berceaux intérieurs';
 region('hangar').group.add(hangarRackGroup);
 const at=(x,z)=>sectionOverride==='rack-hall'?rackBatch(z):sectionOverride==='rack-west'?hangarRacks:region(sectionOverride||areaAt(x,z)||'enceinte').a;
 const windowLeft=new T.Box3(new T.Vector3(-40.7,-.15,24.4),new T.Vector3(-39.25,8.35,31.6));
 const windowRight=new T.Box3(new T.Vector3(39.25,-.15,25.4),new T.Vector3(40.7,8.35,30.6));
 const windowSouth=new T.Box3(new T.Vector3(-2.2,-.18,61.65),new T.Vector3(2.2,5.75,62.35));
 const viewerFrustum=new T.Frustum(),viewProjection=new T.Matrix4();
 const smooth=(x,y)=>Math.min(.022,x/7,y/7);
 function b(mat,x,y,z,w,h,d,r=0,a=null){
  if(Math.min(w,h,d)<=.003)return;
  const target=a??at(x,z);
  if(target instanceof JanusBatch){target.add(null,mat);return;}
  const g=Math.min(w,h,d)<.16||low&&Math.min(w,h,d)<.30?new T.BoxGeometry(w,h,d):bevelBox(w,h,d,smooth(w,Math.min(h,d)),1);
  if((mat.map||mat.normalMap)&&mat!==monitorFace){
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
  if(mat===platform||mat===courtApron||mat===westApron||mat===hangarSlabs||mat===ringEntry){
   const {uv,position}=g.attributes;
   for(let i=0;i<uv.count;i++){
    const X=x+position.getX(i),Z=z+position.getZ(i);
    if(mat===westApron)uv.setXY(i,(X+39.75)/8.4,(Z-24.4)/7.2);
    else if(mat===ringEntry)uv.setXY(i,(X+17)/34,(-42-Z)/16.6);
    else if(mat===hangarSlabs)uv.setXY(i,(X+92)/52,1-Z/56);
    else uv.setXY(i,mat===platform?(X+24)/48:(X+11.8)/23.6,mat===platform?(Z-74)/22:(Z-46)/16);
   }
  }
  target.add(g,mat,matrix([x,y,z],[0,r,0]));g.dispose();
 }
 function pipe(mat,a,c,r=.068,rr=r,group=null){
  const target=group??at(a[0],a[2]);
  if(target instanceof JanusBatch){target.add(null,mat);return;}
  const g=limb(a,c,r,rr,low?7:10);target.add(g,mat);g.dispose();
 }
 function poly(mat,points,r=.059){for(let i=1;i<points.length;i++)pipe(mat,points[i-1],points[i],r);}
 const bolt=(x,y,z,r=.035,ray=1)=>pipe(M.steel,[x,y,z],[x,y+ray*.035,z],r);
 function light(x,y,z,color=0xffc18c,intensity=11,distance=11,orientation=0,accent=false){
  b(M.black,x,y,z,.77,.13,.36,orientation);b(M[ color===0xffc18c?'amber':'white'],x,y-.08,z,.67,.035,.23,orientation);
  lights.push({x,y:y-.20,z,color,intensity,distance,accent});registerCampaignFixture(root,{position:[x,y-.08,z],color,size:[.67,.035,.23],kind:"ceiling"});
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
 function cabinet(x,y,z,w,h,d,{paint=M.iron,sides=2,yaw=0,button=null,handle=true}={}){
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
   if(handle)pipe(M.red,p1,p2,.039,.037,a);controls.set(button,{q,done:false,powered:false,available:false});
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
  b(M.black,x,y+.45,z,.73,.47,.12);b(monitorFace,x,y+.45,z+.068,.648,.39,.018);
 }
 // East cage uses JANUS's common frame language, but distributes coolant and
 // power through a rear manifold rather than the west cage's air exchangers.
 function eastStabilizerShell(x,y,z,w,d,h){
  const A=(mat,X,Y,Z,W,H,D,r=0)=>b(mat,x+X,y+Y,z+Z,W,H,D,r);
  const P=(mat,a,c,r)=>pipe(mat,[x+a[0],y+a[1],z+a[2]],[x+c[0],y+c[1],z+c[2]],r);
  // 1. Two-part cast grey machine bed, with a seam and a shorter front edge.
  A(ringFloor,0,.105,-.270,w,.21,d-.54);
  A(M.black,0,.225,-.278,w*.927,.047,d*.795);
  A(M.rust,0,.337,0,1.67,.166,1.62);
  // 2. Folded jambs, feet and visible fasteners, aligned with the old cage.
  for(const s of [-1,1])for(const v of [-1,1]){
   const X=s*1.275,Z=v*1.22;
   A(ringFloor,X,.109,Z,.46,.217,.43);
   A(M.rust,X,.257,Z,.416,.086,.40);
   A(M.iron,X,2.035,Z,.199,3.456,.172);
   A(M.steel,X+s*.076,2.035,Z,.036,3.456,.22);
   for(const a of [-1,1])A(M.steel,X+a*.145,.315,Z-v*.12,.063,.029,.063);
  }
  // 3. Boxed head frame with steel cap and separately seated rear yoke.
  for(const side of [-1,1]){
   A(M.rust,side*1.275,h-.19,0,.285,.169,2.74);
   A(M.iron,side*1.275,h-.351,0,.181,.18,2.65);
   A(M.steel,0,h-.19,side*1.22,2.36,.17,.274);
  }
  A(M.iron,0,h-.397,-1.16,2.405,.193,.385);
  // 4. Rear load braces tied to the yoke and side jambs.
  for(const side of [-1,1]){
   P(M.steel,[side*1.255,2.66,-1.228],[side*.65,3.735,-1.16],.065);
   A(M.rust,side*1.255,2.66,-1.224,.23,.27,.249);
  }
  // 5. Separate pressure cylinders with welded collars and top flanges.
  for(const Y of [.77,2.17])A(M.iron,-1.272,Y,0,.115,.163,2.44);
  for(const Z of [-.66,.14]){
   P(M.rust,[-1.137,.498,Z],[-1.137,2.55,Z],.196);
   P(M.iron,[-1.137,.42,Z],[-1.137,.54,Z],.239);
   P(M.steel,[-1.137,2.53,Z],[-1.137,2.64,Z],.223);
   for(const Y of [.77,2.17])P(M.iron,[-1.137,Y-.06,Z],[-1.137,Y+.06,Z],.219);
   A(M.rust,-1.05,2.19,Z,.295,.12,.17);
  }
  // 6. Feed and return header linked to both cylinders and the upper frame.
  P(M.iron,[-1.135,2.903,-1.04],[-1.135,2.903,.165],.083);
  for(const Z of [-.66,.14]){
   P(M.iron,[-1.135,2.63,Z],[-1.135,2.9,Z],.066);
   P(M.steel,[-1.135,2.69,Z],[-1.135,2.77,Z],.094);
  }
  P(M.iron,[-1.135,2.903,-1.04],[-.936,3.09,-1.22],.083);
  P(M.iron,[-.936,3.09,-1.22],[.72,3.09,-1.22],.083);
  A(M.rust,.64,3.136,-1.23,.145,.215,.242);
  // 7. Closed connector tray: its inlet aligns with the existing red route.
  A(M.iron,.015,.28,-1.152,1.21,.46,.55);
  A(M.rust,.015,.509,-1.152,1.23,.072,.57);
  for(let j=0;j<4;j++){
   const X=.25*j-.36;
   P(M.steel,[X,.102,-1.46],[X,.102,-1.34],.071);
   P(M.red,[X,.102,-1.355],[X,.102,-1.10],.053);
  }
  // 8. Removable field cabinet, with relief doors, hinge knuckles and pulls.
  A(M.black,1.126,1.333,-.56,.36,1.39,.94);
  for(const Z of [-.804,-.34]){
   A(M.rust,1.329,1.333,Z,.071,1.264,.421);
   A(M.steel,1.378,1.49,Z+.096,.05,.172,.051);
   for(const Y of [.882,1.77])P(M.iron,[1.352,Y-.044,Z-.195],[1.352,Y+.044,Z-.195],.028);
  }
  // 9. Two damped gauges on the upper coolant feed (no added light).
  for(const Z of [-.64,.13]){
   P(M.iron,[-1.36,2.53,Z],[-1.29,2.53,Z],.119);
   P(M.black,[-1.382,2.53,Z],[-1.36,2.53,Z],.095);
   A(M.ivory,-1.385,2.557,Z+.013,.013,.028,.082);
   A(M.cyan,-1.385,2.515,Z-.011,.013,.016,.045);
  }
  // 10. Separate anti-slip inspection step; does not enter the control plinth.
  A(M.iron,-.338,.263,1.07,1.42,.067,.43);
  A(crownTread,-.338,.302,1.07,1.350,.024,.379);
  for(const X of [-.939,.263])A(M.iron,X,.317,1.07,.062,.015,.289);
 }

 // West enclosure follows the authored 3.2 m footprint. No new colliders,
 // screen triggers, approach obstacles or mechanical light sources are added.
 function westStabilizerShell(x,y,z,w,d,h){
  const A=(mat,X,Y,Z,W,H,D,r=0)=>b(mat,x+X,y+Y,z+Z,W,H,D,r);
  const P=(mat,a,c,r)=>pipe(mat,[x+a[0],y+a[1],z+a[2]],[x+c[0],y+c[1],z+c[2]],r);
  // 1. Raised concrete equipment curb, separated from the steel shell.
  A(ringFloor,0,.112,0,w,.224,d);
  A(M.black,0,.268,0,w*.925,.086,d*.925);
  A(M.rust,0,.365,0,w*.514,.110,d*.514);
  // 2. Four bolted pads and channel-section posts.
  for(const s of [-1,1])for(const v of [-1,1]){
   const X=s*w*.413,Z=v*d*.413;
   A(M.rust,X,.325,Z,.43,.089,.42);
   A(M.iron,X,2.047,Z,.196,3.38,.205);
   A(M.steel,X+s*.076,2.047,Z,.041,3.38,.218);
   for(const a of [-1,1])A(M.steel,X+a*.142,.38,Z-v*.12,.063,.029,.063);
  }
  // 3. Segmented drip cap and folded cross-members; no panel over the core.
  for(const side of [-1,1]){
   A(M.rust,side*w*.414,h-.21,0,.31,.16,d*.91);
   A(M.iron,side*w*.414,h-.37,0,.194,.19,d*.88);
   A(M.rust,0,h-.21,side*d*.414,w*.77,.16,.31);
   A(M.iron,0,h-.37,side*d*.414,w*.77,.19,.199);
  }
  // 4. Free-standing expansion braces inside the rear bays.
  for(const s of [-1,1]){
   P(M.steel,[s*w*.413,.50,-d*.414],[s*w*.413,1.22,-d*.10],.052);
   P(M.steel,[s*w*.413,3.58,-d*.414],[s*w*.413,2.96,-d*.16],.052);
  }
  // 5. Rear split exchangers with recessed, dirty slots and steel louvers.
  for(const X of [-.64,.64]){
   A(M.black,X,1.65,-d*.42,1.09,1.38,.16);
   A(M.rust,X,2.36,-d*.42,1.15,.095,.21);
   A(M.rust,X,.94,-d*.42,1.15,.095,.21);
   for(let j=0;j<7;j++)A(M.iron,X,1.13+j*.169,-d*.453,.96,.092,.057);
  }
  // 6. Removable switchgear skin on the left bay, with separate fasteners.
  A(M.black,-w*.419,1.15,.41,.178,1.25,1.07);
  A(M.rust,-w*.451,1.15,.41,.083,1.123,.967);
  for(const Z of [.01,.82])for(const Y of [.68,1.61])A(M.steel,-w*.469,Y,Z,.037,.062,.060);
  A(M.steel,-w*.468,1.30,.72,.041,.217,.072);
  // 7. Lower insulated return circuit ending at actual-sized glands.
  for(const X of [.69,.94]){
   P(M.iron,[X,.40,-1.14],[X,.58,-1.01],.059);
   P(M.iron,[X,.58,-1.01],[X,.58,-.54],.059);
   P(M.steel,[X,.58,-1.02],[X,.58,-.93],.087);
   P(M.steel,[X,.58,-.60],[X,.58,-.52],.087);
  }
  // 8. Upper protected loom and hangers, ending into the rear exchanger.
  for(const shift of [0,.117]){
   P(M.rubber,[.84+shift,2.40,-1.19],[.84+shift,3.32,-1.19],.034);
   P(M.rubber,[.84+shift,3.32,-1.19],[.70+shift,3.52,-.96],.034);
   P(M.rubber,[.70+shift,3.52,-.96],[.34+shift,3.52,-.42],.034);
   for(const Y of [2.44,2.91])P(M.steel,[.84+shift,Y,-1.19],[.84+shift,Y+.044,-1.19],.061);
  }
  // 9. Small indicator slits under a guard, away from the interact prompt.
  A(M.black,-w*.412,1.62,d*.454,.178,.50,.102);
  A(M.steel,-w*.412,1.91,d*.447,.221,.067,.145);
  for(const a of [-1,0,1])A(a===0?M.amber:M.cyan,-w*.412,1.61+a*.103,d*.483,.078,.028,.012);
  // 10. Separate anti-slip maintenance threshold within the old footprint.
  A(M.iron,0,.345,d*.300,1.98,.058,.53);
  for(const X of [-.86,0,.86])A(M.steel,X,.378,d*.302,X===0?1.43:.255,.016,.48);
  for(const X of [-.93,.93])A(M.yellow,X,.39,d*.351,.077,.016,.165);
 }

 function columnMachines(x,y,z,w,d,h,west=false,east=false,gantry=false){
  if(!west&&!east&&!gantry){
  b(M.black,x,y+.085,z,w,.17,d);
  b(M.rust,x,y+.25,z,w*.91,.22,d*.91);
  b(M.steel,x,y+.385,z,w*.84,.074,d*.84);
  }
  const rad=w*.239;
  pipe(M.black,[x,y+.42,z],[x,y+h-.43,z],rad*.83);
  for(let i=0;i<8;i++){
   const Y=y+.70+i*(h-1.42)/7;
   pipe(M.iron,[x,Y-.105,z],[x,Y+.105,z],rad*1.14);
   if(i%2===0)pipe(M.violet,[x,Y-.021,z],[x,Y+.021,z],rad*1.156);
   for(const k of [-.65,.65])b(M.steel,x+rad*k,Y,z+rad*.809,.105,.17,.12);
  }
  if(west){westStabilizerShell(x,y,z,w,d,h);return;}
  if(east){eastStabilizerShell(x,y,z,w,d,h);return;}
  if(gantry){gantryStabilizerShell(x,y,z,w,d,h);return;}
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
 // Portique high-level service deck: keep the authored 6 m traversable plane.
 const gantryDeckSteel=crownTread.clone();gantryDeckSteel.color.setHex(0x75818c);gantryDeckSteel.roughness=.63;
 function gantryTread(f){
  const Y=f.height,W=f.x2-f.x1,Z=(f.z1+f.z2)*.5,D=f.z2-f.z1,X=(f.x1+f.x2)*.5;
  // G62 01 · Separate folded steel walk plates and staggered longitudinal seams.
  b(M.black,X,Y-.122,Z,W,.178,D);
  for(const [j,zlo,zhi] of [[0,f.z1,-92.104],[1,-92.104,-89.147],[2,-89.147,f.z2]]){
   for(let a=f.x1,i=0;a<f.x2-.025;i++){
    const c=Math.min(f.x2,a+(i===0?2.45+j*.72:3.72+(i%3)*.36));
    b(i%4===2?crownTread:gantryDeckSteel,(a+c)*.5,Y-.022,(zlo+zhi)*.5,c-a-.018,.044,zhi-zlo-.021);
    a=c;
   }
  }
  // G62 03 · Metal guards with real lower mounting feet outside the route.
  rail(f.x1,-95,f.x2,-95,Y,1.05,M.iron);rail(f.x1,-86,f.x2,-86,Y,1.05,M.iron);
  for(const zz of [f.z1+.09,f.z2-.09])for(let x=f.x1+.35;x<f.x2;x+=2.21){
   b(M.rust,x,Y+.016,zz,.21,.03,.175);
   b(M.steel,x-.067,Y+.033,zz,.042,.024,.044);
   b(M.steel,x+.067,Y+.033,zz,.042,.024,.044);
  }
  // G62 04 · Folded fascia, seam plates and braced visible perimeter beam.
  for(const zz of [f.z1+.063,f.z2-.063]){
   for(let i=0;i<8;i++){
    const L=W/8,x=f.x1+L*(i+.5);
    b(M.iron,x,Y-.311,zz,L-.044,.211,.119);
    b(M.rust,x,Y-.254,zz,L-.127,.073,.127);
    b(thresholdSteel,x-L*.455,Y-.307,zz,.169,.181,.14);
   }
   for(const x of [-18,-6,6,18]){
    b(M.rust,x,Y-.383,zz,.52,.148,.269);
    pipe(M.steel,[x-.31,Y-.434,zz],[x,Y-.612,zz],.051);
    pipe(M.steel,[x+.31,Y-.434,zz],[x,Y-.612,zz],.051);
   }
  }
 }
 // G62 02 · The ramp retains its exact slope and gets the same textured grey grip.
 const gantryRampTread=crownTread.clone();
 gantryRampTread.roughness=.60;
 gantryRampTread.roughnessMap=catwalkFloor.roughnessMap;
 function gantryStabilizerShell(x,y,z,w,d,h){
  const A=(mat,X,Y,Z,W,H,D,r=0)=>b(mat,x+X,y+Y,z+Z,W,H,D,r);
  const P=(mat,a,c,r)=>pipe(mat,[x+a[0],y+a[1],z+a[2]],[x+c[0],y+c[1],z+c[2]],r);
  // G62 05 · Isolated steel mounting bed and low rubber anti-vibration seats.
  A(M.iron,0,.112,-.232,w,.222,d-.464);
  A(M.rust,0,.255,-.234,w*.906,.071,d*.75);
  A(M.rubber,0,.323,0,1.58,.073,1.49);
  A(thresholdSteel,0,.388,0,1.41,.066,1.40);
  // G62 06 · Folded top ring and separately bolted access cover.
  for(const s of [-1,1]){
   A(M.rust,s*1.14,h-.169,0,.265,.162,2.553);
   A(M.iron,0,h-.178,s*1.14,2.11,.153,.245);
  }
  A(M.iron,0,h-.109,-.542,1.475,.102,1.062);
  A(firewallSteel,0,h-.05,-.542,1.369,.063,.982);
  for(const X of [-.54,.54])for(const Z of [-.91,-.17])A(M.steel,X,h-.012,Z,.092,.019,.09);
  // G62 07 · Braced corner channels with separate plates and bolted feet.
  for(const s of [-1,1])for(const v of [-1,1]){
   const X=s*1.14,Z=v*1.14;
   A(M.rust,X,.154,Z,.392,.113,.356);
   A(M.iron,X,1.89,Z,.172,3.396,.192);
   A(M.steel,X+s*.054,1.89,Z,.055,3.385,.212);
   for(const q of [-1,1])A(M.steel,X+s*q*.102,.222,Z-v*.081,.064,.029,.064);
   P(M.steel,[X,2.56,Z],[s*.695,3.522,Z],.049);
   P(M.iron,[X,.336,Z],[s*.745,.879,Z],.043);
  }
  // G62 08 · Narrow rear exchanger and its independently readable fins.
  A(M.black,0,1.615,-1.093,1.82,1.85,.269);
  for(const Y of [.688,2.535])A(M.rust,0,Y,-1.125,1.89,.145,.284);
  for(const X of [-.896,.896])A(M.rust,X,1.61,-1.123,.130,1.76,.259);
  for(let i=0;i<10;i++)A(i%3===0?M.steel:M.iron,0,.881+i*.169,-1.263,1.676,.073,.093);
  // G62 09 · Paired feed and return routed to glands and restrained by clips.
  for(const [Z,mat] of [[-.595,M.red],[-.273,M.black]]){
   P(mat,[-1.135,.425,Z],[-1.135,2.415,Z],.055);
   P(mat,[-1.135,2.415,Z],[-.943,2.735,Z],.055);
   P(mat,[-.943,2.735,Z],[-.364,2.735,Z-.34],.055);
   P(mat,[-.364,2.735,Z-.34],[-.364,2.47,-1.02],.055);
   for(const Y of [.49,1.18,2.08])P(M.steel,[-1.135,Y,Z],[-1.135,Y+.08,Z],.087);
   A(M.iron,-1.12,1.22,-.417,.153,.135,.658);
  }
  // G62 10 · Inspection face, recessed indicator and access-side working light.
  A(M.black,-.774,1.132,1.08,.58,.86,.222);
  A(firewallSteel,-.774,1.128,1.206,.518,.786,.083);
  A(M.steel,-.606,1.147,1.246,.067,.211,.020);
  A(M.black,-.788,1.429,1.246,.316,.106,.019);
  A(M.cyan,-.789,1.431,1.261,.234,.053,.021);
  A(M.iron,-.787,2.243,1.126,.65,.165,.29);
  A(M.white,-.793,2.209,1.281,.453,.061,.027);
  lights.push({x:x-.793,y:y+2.10,z:z+1.50,color:0xe5edfa,intensity:23,distance:7,accent:true});
 }

 function puddle(x,z,w,d){
  if(!reserveM04WetPatch(wetPatches,x,z,w,d))return;
  const g=new T.CircleGeometry(1,17);g.rotateX(-Math.PI/2);
  const a=g.attributes.position;for(let i=1;i<a.count;i++){const f=.88+.12*Math.sin(i*12.01);a.setXYZ(i,a.getX(i)*w*f,0,a.getZ(i)*d*f);}
  g.computeVertexNormals();const h=sectionOverride==='anneau'&&Math.abs(x)<16.85&&z< -42.1&&z> -58.5?.020:.009;at(x,z).add(g,damp,matrix([x,h,z]),false);g.dispose();
 }
 const technical=createTechnicalFloorKit(T,root,{low:low||compact});
 function ground(){
  for(const p of M04_BASE_PANELS){const x=(p.x1+p.x2)/2,z=(p.z1+p.z2)/2;sectionOverride=p.id;
   const w=p.x2-p.x1,d=p.z2-p.z1;b(p.id==='cour'?courtFloor:p.id==='quai'?platform:p.id==='sas'?inspection:p.id==='hangar'?shopFloor:p.id==='anneau'?ringFloor:['atelier','relais-est'].includes(p.id)?technicalFloor:M.concrete,x,-.13,z,w,.26,d);
   // The hangar atlas already contains the real staggered joints; no second grid.
   if(p.id==='quai'||p.id==='sas'||p.id==='hangar')continue;
   if(isTechnicalRoom('04',p.id)){technical.add(p.id,p,{y:.012});continue;}
   if(p.id==='cour'){
    for(let i=0,from=p.z1;from<p.z2-.30;i++){
     const to=Math.min(p.z2,from+5.9+(i%5)*.49);
     if(to<p.z2-.30)line(x,to,w-.1,.017,M.iron,.007);
     for(let q=p.x1+2.6+(i%3)*1.73;q<p.x2-.30;q+=7.1)line(q,(to+from)*.5,.015,to-from-.09,M.iron,.007);
     from=to;
    }
    continue;
   }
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
   if(!f.ramp){if(f.id==='portique')gantryTread(f);else b(M.rust,x,f.height-.105,z,w,.21,d);continue;}
   const l=f.ramp==='x'?w:d,dh=f.to-f.from,len=Math.hypot(l,dh),angle=Math.atan2(dh,l),y=(f.to+f.from)/2;
   const g=bevelBox(f.ramp==='x'?len:w,.19,f.ramp==='x'?d:len,.015,1),rotation=f.ramp==='x'?[0,0,angle]:[-angle,0,0];
   if(f.id==='rampe-portique')projectJanusPhotoUV(g,x,z);
   at(x,z).add(g,f.id==='rampe-portique'?gantryRampTread:M.rust,matrix([x,y-.10,z],rotation));g.dispose();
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
 // Ring side walls: all relief is recessed into the original 0.40 m wall,
 // so the pre-existing collision still meets its deepest and tallest edges.
 // Inner face of the maintenance firewall. Wall depth is measured from the
 // ring-facing edge; every opaque part stays inside the authored solid.
 const firewallConcrete=masonry.clone();firewallConcrete.color.setHex(0x9ca5ae);
 firewallConcrete.roughness=.91;firewallConcrete.normalScale.set(.66,.66);
 const firewallPatch=ringFloor.clone();firewallPatch.color.setHex(0xadb2b8);firewallPatch.normalScale.set(.42,.42);
 const firewallSteel=M.rust.clone();firewallSteel.color.setHex(0x929ca6);
 firewallSteel.roughness=.76;firewallSteel.normalScale.set(.41,.41);
 function firewallFace(o){
  const {x,z,y,hx,hz,height:H}=o,S=Math.sign(x),span=2*hx;
  const X=u=>x-S*hx+S*u,F=z-hz;
  const A=(mat,u,Y,D,W,U,T)=>b(mat,X(u),y+Y,F+D,W,U,T);
  const P=(mat,a,c,r)=>pipe(mat,[X(a[0]),y+a[1],F+a[2]],[X(c[0]),y+c[1],F+c[2]],r);
  // FIREWALL 01 · Cast bearing wall, with a continuous opposite face.
  A(firewallConcrete,hx,H*.5,.294,span,H,.210);
  // FIREWALL 02 · Stagger the real horizontal lifts and keep every shadow seam.
  for(const [Y,U,stops] of [
   [1.71,3.38,[0,3.2,9.4,16.9,22.9,30.2,37.3,45.1,51.7,58]],
   [5.15,3.45,[0,5.75,12.9,20.2,27.8,34.4,41.8,48.6,54.1,58]],
   [8.44,3.05,[0,2.7,9.6,15.8,23.1,29.3,36.1,43.9,51.6,58]]
  ])for(let i=1;i<stops.length;i++){
   const L=stops[i]-stops[i-1],u=(stops[i]+stops[i-1])*.5;
   A((i+Math.floor(Y)+(S>0?1:0))%5===0?firewallPatch:firewallConcrete,u,Y,.138,L-.045,U,.135);
  }
  // FIREWALL 03 · Layered impact sheets, graphite backing and scrape strip.
  for(const [u,w] of [[2.24,2.96],[6.17,3.97],[11.19,4.78],[18.44,5.05],[25.11,4.18],[31.75,5.33],[39.22,5.85],[47.17,5.51],[54.11,4.37]]){
   A(M.black,u,.52,.064,w,.805,.11);
   A(firewallSteel,u,.522,.031,w-.102,.681,.059);
   A(thresholdSteel,u,.248,.019,w-.195,.077,.034);
   for(const a of [-1,1])A(M.steel,u+a*(w*.5-.155),.732,.012,.049,.043,.023);
  }
  // FIREWALL 04 · Load pilasters with dark seats, sleeves and anchor tabs.
  for(const u of [3.77,10.12,17.42,24.31,31.28,38.57,45.18,52.95,57.64]){
   A(M.black,u,4.91,.068,.258,9.74,.130);
   A(firewallSteel,u,4.94,.035,.149,9.56,.065);
   for(const Y of [1.04,3.46,6.94,9.38]){
    A(M.iron,u,Y,.025,.365,.132,.047);
    for(const a of [-1,1])A(M.steel,u+a*.143,Y,.010,.038,.038,.016);
   }
  }
  // FIREWALL 05 · Recessed extraction boxes, deep mesh and directional louvers.
  for(const u of S>0?[6.15,20.65,33.94,49.12]:[7.93,19.92,36.14,50.77]){
   A(M.black,u,5.44,.058,3.12,1.56,.112);
   A(firewallSteel,u,6.207,.034,3.19,.112,.060);
   A(firewallSteel,u,4.68,.034,3.19,.112,.060);
   for(const v of [-1.52,1.52])A(M.iron,u+v,5.44,.024,.152,1.49,.044);
   for(let j=0;j<7;j++)A(j%3===0?firewallSteel:M.iron,u,4.88+j*.171,.022,2.933,.079,.041);
  }
  // FIREWALL 06 · Separate steel raceways, split lengths and saddle brackets.
  for(const [lo,hi,Y] of [[.85,15.76,3.67],[15.81,31.53,3.67],[31.58,57.85,3.67],[3.77,22.2,7.88],[22.24,44.86,7.88],[44.91,57.87,7.88]]){
   const u=(lo+hi)*.5,L=hi-lo;
   A(M.black,u,Y,.052,L,.211,.085);
   A(firewallSteel,u,Y+.032,.025,L-.019,.095,.044);
   for(let q=lo+.44;q<hi-.2;q+=2.05)A(M.iron,q,Y,.023,.082,.242,.043);
  }
  // FIREWALL 07 · Different drops on each wall lead to hinged panels.
  for(const u of S>0?[4.64,14.95,27.2,40.31,54.76]:[3.08,13.2,28.96,41.43,55.69]){
   A(M.black,u,2.08,.063,1.10,1.09,.106);
   A(firewallSteel,u,2.08,.027,.938,.943,.046);
   for(const Y of [1.77,2.38])A(M.steel,u-.471,Y,.019,.082,.090,.037);
   A(M.steel,u+.301,2.19,.01,.063,.193,.018);
   for(const v of [-.118,.118]){
    P(v<0?M.red:M.black,[u+v,3.57,.052],[u+v,2.62,.052],.037);
    A(M.steel,u+v,2.65,.052,.09,.09,.080);
   }
  }
  // FIREWALL 08 · Door-side mounted services stay completely off the aperture.
  A(M.iron,.375,2.48,.065,.745,4.79,.124);
  A(firewallSteel,.396,2.46,.029,.617,4.62,.055);
  for(const [Y,W] of [[.56,.613],[2.28,.615],[4.32,.529]]){
   A(M.black,.395,Y,.015,W,.24,.028);
   for(const a of [-1,1])A(M.steel,.395+a*.207,Y,.01,.05,.058,.017);
  }
  A(M.amber,.397,3.27,.010,.081,.217,.015);
  // FIREWALL 09 · Wall washers light real objects with smaller cones near the portal.
  for(const [u,level] of [[1.14,4.42],[6.53,4.16],[13.46,4.16],[23.58,4.16],[35.95,4.16],[47.52,4.16],[55.61,4.16]]){
   A(M.black,u,level,.052,1.12,.24,.102);
   A(M.steel,u,level+.039,.030,1.129,.105,.055);
   A(u<2?M.amber:M.white,u,level-.058,.012,.882,.042,.024);
   lights.push({x:X(u),y:y+level-.22,z:F-.44,color:u<2?0xffddaa:0xe6edf7,intensity:u<2?55:48,distance:11,accent:true});
  }
  // FIREWALL 10 · Shadow line at the roof connection and steel cap plates.
  A(M.black,hx,H-.243,.096,span,.177,.167);
  for(let i=0;i<8;i++){
   const L=span/8,u=L*(i+.5);
   A(firewallSteel,u,H-.097,.181,L-.054,.173,.348);
   for(const a of [-1,1])A(M.steel,u+a*(L*.5-.153),H-.11,.016,.076,.044,.027);
  }
 }

 const ringWallConcrete=masonry.clone();ringWallConcrete.color.setHex(0x8e9ba8);
 const ringWallRepair=ringFloor.clone();ringWallRepair.color.setHex(0xa6a6a4);
 function ringSidewall(o){
  const {x,z,hx,hz,y,height:H}=o,sign=Math.sign(x),span=hz*2;
  const A=(mat,Z,Y,D,L,U,T)=>b(mat,x-sign*(hx-D),y+Y,z+Z,T,U,L);
  const P=(mat,a,c,r)=>pipe(mat,[x-sign*(hx-a[2]),y+a[1],z+a[0]],[x-sign*(hx-c[2]),y+c[1],z+c[0]],r);
  // PAROIS 01 · Dark load-bearing backing and continuous shadow seam.
  A(ringWallConcrete,0,H*.5,.293,span,H,.210);
  // PAROIS 02 · The exposed inner face is made of staggered concrete shuttering.
  for(const [Y,U,edges] of [[2.03,3.98,[-27,-20.3,-13.7,-6.1,1.9,9.3,17.4,22.9,27]],[5.98,3.82,[-27,-23.9,-16.2,-8.7,-.9,6.8,13.3,20.2,27]],[8.93,2.01,[-27,-19.2,-12.1,-4.8,3.3,10.4,17.7,23.2,27]]]){
   for(let j=1;j<edges.length;j++){
    const a=edges[j-1]*span/54,c=edges[j]*span/54;
    A((j+Math.floor(Y))%4===0?ringWallRepair:ringWallConcrete,(a+c)*.5,Y,.142,c-a-.064,U,.085);
   }
  }
  // PAROIS 03 · Waist-height impact liners sit in their own steel lips.
  const stations=[-23.62,-15.58,-7.42,1.32,8.48,16.31,23.32];
  for(let i=0;i<stations.length;i++){
   const Z=stations[i]*span/54,L=[5.55,5.08,5.87,5.31,4.76,5.92,4.72][i]*span/54;
   A(M.iron,Z,.77,.075,L,.974,.083);
   A(thresholdSteel,Z,.81,.039,L-.158,.746,.055);
   A(M.rust,Z,.365,.035,L-.072,.07,.054);
   for(const e of [-1,1])A(M.steel,Z+e*(L*.5-.155),.91,.013,.067,.067,.023);
  }
  // PAROIS 04 · Anchored steel mullions at selected panel joints.
  for(const J of [-20.25,-11.80,-3.40,5.26,13.91,21.10]){
   const Z=J*span/54;
   A(M.iron,Z,5.17,.085,.24,9.16,.155);
   A(M.rust,Z,5.17,.031,.101,8.98,.058);
   for(const Y of [1.32,4.12,6.73,9.51]){
    A(M.iron,Z,Y,.076,.361,.17,.13);
    for(const t of [-.118,.118])A(M.steel,Z+t,Y,.012,.042,.044,.022);
   }
  }
  // PAROIS 05 · Intake racks are louvered, not fake holes into the exterior wall.
  for(const J of [-23.8,-8.55,9.75,22.7]){
   const Z=J*span/54;
   A(M.black,Z,5.04,.081,2.74,1.39,.093);
   for(const Y of [4.32,5.77])A(M.rust,Z,Y,.042,2.86,.125,.075);
   for(const v of [-1.4,1.4])A(M.rust,Z+v,5.04,.043,.12,1.38,.074);
   for(let i=0;i<8;i++)A(M.iron,Z,4.53+i*.147,.021,2.56,.092,.038);
  }
  // PAROIS 06 · Two continuous metal cableways leave access height free.
  for(const Y of [3.83,6.67]){
   A(M.iron,0,Y,.055,span-.37,.142,.094);
   for(let j=-12;j<=12;j++){
    const Z=j*span/26;
    A(j%3===0?M.steel:M.rust,Z,Y,.028,.074,.23,.049);
   }
  }
  // PAROIS 07 · Different drops on the two sides lead into visible junction boxes.
  for(const J of sign>0?[-17.42,4.53,18.48]:[-15.98,-.21,17.92]){
   const Z=J*span/54;
   A(M.black,Z,2.36,.063,.76,.61,.104);
   A(M.rust,Z,2.36,.035,.657,.511,.054);
   A(M.steel,Z+.149,2.38,.012,.065,.187,.021);
   for(const a of [-.105,.105]){
    P(a<0?M.black:M.red,[Z+a,3.80,.046],[Z+a,2.643,.046],.036);
    A(M.steel,Z+a,2.666,.043,.117,.091,.077);
   }
  }
  // PAROIS 08 · Textured steel access hatches above the kick plates.
  for(const J of sign>0?[-25.05,-5.22,15.48]:[-23.21,2.42,13.13]){
   const Z=J*span/54;
   A(M.black,Z,1.92,.072,1.38,1.17,.105);
   A(M.rust,Z,1.92,.037,1.219,1.017,.063);
   for(const Y of [1.57,2.28])A(M.steel,Z-.495,Y,.015,.096,.089,.027);
   A(M.steel,Z+.348,1.94,.014,.089,.25,.026);
  }
  // PAROIS 09 · Fittings mounted to the wall with a restrained neutral task beam.
  for(const J of [-24.3,-15.9,-6.65,2.21,10.15,19.63,24.6]){
   const Z=J*span/54;
   A(M.iron,Z,4.45,.058,1.03,.187,.109);
   A(M.white,Z,4.423,.014,.864,.046,.023);
   lights.push({x:x-sign*(hx+.25),y:y+4.29,z:z+Z,color:0xdfebf5,intensity:34,distance:11,accent:true});
  }
  // PAROIS 10 · Segmented grey coping and cap fixings.
  for(let i=0;i<9;i++){
   const L=span/9,Z=(i-4)*L;
   A(M.iron,Z,H-.14,.152,L-.035,.257,.302);
   A(M.rust,Z,H-.054,.180,L-.071,.104,.351);
  }
 }

 // The loaded rear wall continues outside these central technical bays.
 function porticoRearWall(o){
  const {z,hz,height:H}=o,lo=-29,hi=32,W=hi-lo,F=z+hz;
  const A=(mat,X,Y,D,w,h,d)=>b(mat,X,Y,F-D,w,h,d);
  const P=(mat,a,c,r)=>pipe(mat,[a[0],a[1],F-a[2]],[c[0],c[1],F-c[2]],r);
  // R64 01 · Continuous concrete backing with the original flanks and footprint.
  wall({...o,kind:'wall',x:(-60+lo)*.5,hx:(lo+60)*.5});
  wall({...o,kind:'wall',x:(hi+60)*.5,hx:(60-hi)*.5});
  A(firewallConcrete,(lo+hi)*.5,H*.5,.34,W,H,.235);
  // R64 02 · Offset cast panels, deep seams, and localized resurfacing.
  for(const [Y,h,cuts] of [
   [2.83,5.61,[-29,-22.1,-15.9,-8.5,-1.2,6.3,14.4,22.0,28.4,32]],
   [7.54,3.72,[-29,-25,-18.45,-11.2,-4.58,2.38,11.38,17.90,25.15,32]],
   [11.26,3.68,[-29,-20.3,-13.8,-6.7,.6,8.35,15.77,22.80,29.3,32]]
  ])for(let i=1;i<cuts.length;i++){
   const L=cuts[i]-cuts[i-1],X=(cuts[i]+cuts[i-1])*.5;
   A((i+Math.floor(Y))%4===0?firewallPatch:firewallConcrete,X,Y,.178,L-.051,h,.152);
  }
  // R64 03 · Patinated steel kick plates at the actual deck height.
  for(const [X,L] of [[-17.1,5.28],[-10.99,4.90],[-5.58,4.62],[.06,5.32],[6.38,5.42],[12.35,4.76],[17.71,4.10]]){
   A(M.black,X,6.502,.092,L,.81,.106);
   A(firewallSteel,X,6.50,.048,L-.12,.669,.081);
   A(thresholdSteel,X,6.257,.020,L-.199,.070,.034);
   for(const a of [-1,1])A(M.steel,X+a*(L*.5-.138),6.69,.010,.054,.057,.018);
  }
  // R64 04 · Structural channels, load plates and scale-visible bolt heads.
  for(const X of [-27.42,-20.55,-13.44,-6.47,1.08,9.86,16.76,23.58,30.29]){
   A(M.iron,X,6.63,.085,.276,13.11,.156);
   A(firewallSteel,X,6.69,.038,.157,12.79,.070);
   for(const Y of [.58,3.21,6.15,9.88,12.47]){
    A(M.iron,X,Y,.034,.365,.161,.059);
    for(const a of [-.135,.135])A(M.steel,X+a,Y,.011,.050,.044,.020);
   }
  }
  // R64 05 · Separate air-return sets, each with a bolted face and recessed fins.
  for(const [X,Y,L] of [[-23.9,8.46,2.62],[-16.1,8.52,2.95],[-9.65,8.81,2.18],[-2.65,8.35,2.55],[4.02,10.26,2.24],[13.46,8.64,2.67],[20.71,9.24,2.46],[27.83,8.21,2.38]]){
   A(M.black,X,Y,.069,L,1.15,.117);
   for(const t of [-1,1])A(firewallSteel,X,Y+t*.568,.046,L+.14,.108,.073);
   for(const t of [-1,1])A(M.iron,X+t*(L*.5-.016),Y,.031,.086,1.11,.052);
   for(let j=0;j<6;j++)A(j%3===0?firewallSteel:M.iron,X,Y-.335+j*.141,.024,L-.19,.071,.036);
  }
  // R64 06 · A bolted cable tray with staggered breaks and local cable drops.
  for(const [a,b,Y] of [[-28.30,-12.01,9.42],[-11.97,7.85,9.42],[7.89,20.78,9.42],[20.83,31.25,9.42],[-18.05,-5.90,11.27],[-5.85,8.75,11.27],[8.79,18.42,11.27]]){
   const X=(a+b)*.5,L=b-a;
   A(M.black,X,Y,.075,L,.211,.125);
   A(firewallSteel,X,Y+.034,.028,L-.017,.092,.049);
   for(let q=a+.42;q<b-.17;q+=1.88)A(M.iron,q,Y,.023,.079,.226,.041);
  }
  // R64 07 · Mooring clips anchor the conduit to real load and switch boxes.
  for(const [X,Y] of [[-18.2,7.554],[-11.50,7.24],[-4.67,7.51],[3.25,7.25],[11.28,7.36],[18.94,7.48],[26.73,7.13]]){
   A(M.black,X,Y,.078,.81,.67,.126);
   A(firewallSteel,X,Y,.034,.711,.556,.058);
   A(M.steel,X+.205,Y,.012,.054,.173,.021);
   for(const v of [-.092,.092]){
    P(v<0?M.red:M.black,[X+v,9.38,.054],[X+v,Y+.31,.054],.035);
    A(M.steel,X+v,Y+.333,.051,.089,.073,.080);
   }
  }
  // R64 08 · Lower wall access panels, inset with stiffening ribs and pulls.
  for(const [X,W] of [[-24.76,2.66],[-13.4,2.71],[-2.42,2.93],[9.61,2.76],[20.52,2.67],[27.93,2.40]]){
   A(M.black,X,2.25,.076,W,2.64,.123);
   for(const v of [-1,1]){
    A(firewallSteel,X+v*W*.236,2.25,.037,W*.454,2.45,.064);
    A(M.steel,X+v*.148,2.35,.012,.077,.212,.021);
   }
   for(const Y of [1.19,3.31])A(M.iron,X,Y,.016,W-.116,.077,.031);
  }
  // R64 09 · Neutral wall washers only cover occupied deck bays and the ramp entry.
  for(const [X,Y] of [[-16.2,8.00],[-8.23,7.92],[-1.85,7.93],[6.72,7.75],[14.78,7.92],[21.15,7.23],[26.88,5.28],[30.4,3.10]]){
   A(M.black,X,Y,.049,1.10,.179,.093);
   A(M.white,X,Y-.039,.012,.89,.040,.023);
   lights.push({x:X,y:Y-.12,z:F+.37,color:0xe9eff5,intensity:31,distance:11,accent:true});
  }
  // R64 10 · A discrete plaque is seated on this clean mounting bay (atlas in station fabric).
  A(M.iron,7.3,8.38,.035,1.93,.735,.068);
  for(const X of [6.377,8.223])for(const Y of [8.07,8.69])A(M.steel,X,Y,.013,.052,.054,.024);
 }

 function wall(o){
  if(o.look==='janus'&&o.z===-42&&Math.abs(o.x)===31&&o.hx===29){firewallFace(o);return;}
  if(o.look==='janus'&&Math.abs(o.x)===60&&o.z===-69&&o.hz===27){ringSidewall(o);return;}
  const {x,z,hx,hz,y,height:H}=o,alongX=hx>hz,span=(alongX?hx:hz)*2;
  if(z===62&&o.look==='janus')b(boardCast,x,y+H*.5,z,hx*2,H,hz*2);
  else if(x===-40&&o.look==='janus')b(boardCast,x,y+H*.5,z,hx*2,H,hz*2);
  else if(o.look==='pipes'&&!alongX)b(masonry,x,y+H*.5,z,hz*2,H,hx*2,Math.PI/2);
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
   // 03 · Side inspection aprons attach to the same carriage envelope.
   for(const s of [-1,1]){
    const Z=z+s*d*.50;
    b(quayWear,x,.929,Z+s*.044,w-.20,.239,.088);
    for(const k of [-.35,.35]){
     const X=x+w*k;
     b(M.iron,X,.92,Z+s*.093,1.36,.222,.036);
     for(const u of [-.51,.51])b(M.steel,X+u,.919,Z+s*.12,.047,.125,.032);
    }
    b(pink,x,1.29,Z+s*.02,w-.14,.13,.09);
    b(M.blue,x,3.30,Z,w-.12,.36,.15);b(M.ivory,x,1.89,Z,w-.12,.43,.139);
    // 04 · Deep window reveals, seats and a softly lit interior, not a tinted black decal.
    b(M.black,x,2.51,Z-s*.45,w-.25,.97,.061);
    b(trainPractical,x,2.899,Z-s*.389,w-.48,.031,.023);
    for(let j=0;j<7;j++){
     const X=x+(j-3)*1.61;
     // Openings are cut from the band by separate mullions; glazing sits behind the external frame.
     b(M.rust,X-.703,2.55,Z,.231,.88,.15);b(M.steel,X,2.12,Z,1.23,.050,.13);
     b(M.iron,X,2.97,Z,1.24,.088,.15);b(M.glass,X,2.56,Z-s*.067,1.24,.73,.027);
     if(j%2===1){
      b(carriageSeat,X-.237,2.462,Z-s*.307,.343,.468,.164);
      b(M.iron,X-.239,2.276,Z-s*.248,.381,.084,.162);
      b(trainPractical,X+.18,2.809,Z-s*.301,.416,.019,.021);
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
  if(remodel&&janusObjects.has(kind)){
   if(kind==='guard-post'){light(x,y+h-.25,z,0xffc18c,28,10);light(x,y+2.54,z+d*.55,0xffc18c,48,13);}
   return;
  }
  switch(kind){
   case 'annular-head-skin':case 'annular-head-cap':case 'dalle':case 'rampe solide':case 'door':case 'versant JANUS':case 'verrière JANUS':return;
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
     // 08. Cable reels gain a true axle end, retaining hubs and a parked connector.
    const Y=.64;
    for(const dir of [-1,1]){
     pipe(benchInox,[x+dir*w*.344,Y,z],[x+dir*w*.439,Y,z],.081);
     pipe(M.iron,[x+dir*w*.433,Y,z],[x+dir*w*.473,Y,z],.046);
    }
    b(benchInox,x+.32*w,.154,z+.39*d,.141,.085,.133);
    pipe(M.black,[x+.32*w,.156,z+.43*d],[x+.32*w,.156,z+.481*d],.038);
    pipe(M.black,[x-w*.36,Y,z],[x+w*.36,Y,z],r*.72);
    for(const u of [-.34,.34])pipe(M.steel,[x+w*u-.039,Y,z],[x+w*u+.039,Y,z],r);
    const count=low?8:12;
    for(let i=0;i<count;i++){const X=x+(-.305+(i+.5)*.61/count)*w;pipe(M.red,[X-.02,Y,z],[X+.02,Y,z],r*.82);}
    poly(M.red,[[x+w*.24,Y+r*.71,z],[x+w*.33,Y+r*.65,z+.13],[x+w*.43,Y+.11,z+.25],[x+w*.37,.16,z+.37]],.043);return;
   }
   case 'court-pump-skid':{
    // COUR HD 06 · A bolted spreader skid with realistic feet and slot anchors.
    b(courtGalv,x,.119,z,w-.027,.238,d-.027);
    for(const k of [-.40,.40]){
     const X=x+w*k;
     b(M.black,X,.26,z,.22,.15,d*.90);
     for(const q of [-.395,.395]){
      b(courtGalv,X,.290,z+q*d,.191,.063,.193);
      bolt(X,.329,z+q*d,.043);
     }
    }
    for(const k of [-.23,.23]){
     const Z=z+d*k;
     pipe(M.black,[x-.56,.78,Z],[x+.43,.78,Z],.38);
     pipe(M.rust,[x-.25,.78,Z],[x+.67,.78,Z],.305);
     for(const u of [-.54,-.22,.45,.62])pipe(M.steel,[x+u,.78,Z],[x+u+.067,.78,Z],.365);
     for(let i=0;i<5;i++)pipe(M.iron,[x-.18+.126*i,.78,Z],[x-.15+.126*i,.78,Z],.337);
     // COUR HD 07 · Distinct pump shaft, volute discharge, flange ring and small gauge.
     poly(courtCoat,[[x-.48,1.10,Z],[x-.48,1.43,Z],[x-.75,1.65,Z],[x-1.10,1.65,Z]],.098);
     pipe(courtGalv,[x-.48,1.205,Z],[x-.48,1.286,Z],.154);
     pipe(M.iron,[x-1.141,1.65,Z],[x-1.08,1.65,Z],.145);
     pipe(courtGalv,[x-1.107,1.66,Z],[x-1.107,1.756,Z],.048);
     pipe(M.iron,[x-1.107,1.763,Z+.048],[x-1.107,1.763,Z-.033],.066);
     pipe(M.ivory,[x-1.107,1.763,Z+.053],[x-1.107,1.763,Z+.064],.049);
     b(M.black,x-1.099,1.772,Z+.066,.008,.039,.008,.0);
     b(courtGalv,x+.37,.36,Z,.61,.23,.50);b(M.black,x+.66,1.02,Z,.21,.23,.26);
    }
    // COUR HD 08 · Separate ventilated starter cabinet and guards with fixed conduit.
    cabinet(x-1.02,0,z-d*.32,.50,1.46,.44,{paint:courtCoat,sides:1});
    b(courtGalv,x-1.02,1.485,z-d*.32,.395,.081,.382);
    poly(M.black,[[x-1.02,1.51,z-d*.32],[x-.97,1.56,z-d*.32],[x-.77,1.21,z-d*.32],[x-.77,.35,z-d*.32]],.030);
    for(const k of [-.37,.37]){
     const Z=z+k*d;
     b(courtCoat,x+1.20,.56,Z,.146,.847,.163);
     b(courtGalv,x+1.20,.91,Z,.136,.045,.176);
     b(M.yellow,x+1.20,.966,Z,.139,.111,.169);
     b(courtGalv,x+1.20,.163,Z,.27,.248,.232);
    }
    b(M.yellow,x+1.19,.66,z,.116,.094,d*.82);
    return;
   }
   case 'court-isolation': {
    cabinet(x,y,z,w,h,d,{paint:M.iron,sides:2});
    for(const u of [-.27,.27])poly(M.red,[[x+w*u,h-.1,z],[x+w*u,h+.35,z],[x+w*u,h+.60,z-.26],[x+w*u,h+.60,z-.52]],.078);
    b(M.yellow,x,1.51,z+d*.559,.195,.16,.022);return;
   }
   case 'toiture':if(areaAt(x,z)!=='hangar')b(M.roof,x,y+h*.5,z,w,h,d);return;
   case 'rear-wall':if(o.z===-95.7&&o.hx===60){sectionOverride='portique';porticoRearWall(o);sectionOverride=null;return;}wall(o);return;
   case 'wall':wall(o);return;
   case 'train':train(o);return;
   case 'rail':if((z>28||x< -5||z<-84)&&z<-84)return;rail(x-(w>d?hx:0),z-(w>d?0:hz),x+(w>d?hx:0),z+(w>d?0:hz),y,h);return;
   case 'edge-rail':return;
   case 'pillar':case 'janus-gantry-leg':case 'court-pylon':
    b(kind==='court-pylon'?M.concrete:kind==='pillar'?M.iron:M.yellow,x,y+h/2,z,w*.66,h,d*.67);for(const s of [-1,1])b(M.steel,x+s*w*.4,y+h/2,z,w*.20,h,d);
    b(M.steel,x,y+.08,z,w+.27,.16,d+.23);b(M.iron,x,y+h-.12,z,w+.13,.24,d+.12);if(kind==='court-pylon'){light(x,y+h-1,z+.41,0xffc18c,335,33);light(x,y+h-1,z-.41,0xb7d2fa,350,34);}return;
   // 08 · Braked caster housings, a chest latch and bump pads stay within the trolley footprint.
   case 'quay-med-trolley': {
    b(M.steel,x,.73,z,w-.045,.095,d-.055);
    b(M.black,x,.24,z,w-.14,.13,d-.12);
    for(const u of [-.40,.40])for(const v of [-.38,.38]){
     const X=x+w*u,Z=z+d*v;pipe(M.steel,[X,.15,Z],[X,.75,Z],.029);
     pipe(M.rubber,[X-.029,.088,Z],[X+.028,.088,Z],.088);
     pipe(M.steel,[X-.042,.088,Z],[X+.044,.088,Z],.037);
     b(M.iron,X,.160,Z,.122,.069,.154);
     b(M.red,X,.164,Z-d*.036,.069,.030,.107);
    }
    for(const u of [-.39,.39])pipe(M.steel,[x+w*u,.75,z-d*.44],[x+w*u,1.08,z-d*.44],.026);
    pipe(M.steel,[x-w*.39,1.08,z-d*.44],[x+w*.39,1.08,z-d*.44],.027);
    trunk(x,.78,z+.09,w*.79,.28,d*.48);
    for(const u of [-.23,.23])b(M.steel,x+w*u,.931,z+.09+d*.255,.103,.086,.038);
    for(const u of [-.465,.465])b(quayPlastic,x+w*u,.760,z,.072,.076,d*.70);
    b(M.ivory,x,1.077,z+.08,.23,.012,.06);b(M.red,x,1.080,z+.08,.06,.012,.20);
    return;
   }
   // 07 · Paired breakers have separate housings, bushing collars and a wall termination.
   case 'quay-breakers':
    cabinet(x,y,z,w,h,d,{paint:M.iron,sides:2});for(const u of [-.28,.28]){
     const X=x+w*u;
     b(M.steel,X,1.931,z,.153,.087,.151);
     poly(M.black,[[X,1.83,z],[X,2.24,z],[X,2.42,z-.35],[X,2.42,74.18]],.044);
     b(quayWear,X,2.42,74.16,.192,.208,.308);
     b(M.black,X,1.46,z+d*.581,.167,.197,.028);
     b(M.amber,X,1.49,z+d*.608,.055,.021,.014);
    }
    b(M.yellow,x,1.43,z+d*.586,.133,.119,.018);return;
   // 09 · Main badge station stays accessible; add external framing, vents and a real desk plinth.
   case 'guard-post':
    b(M.concrete,x,y+.50,z,w,1,d);b(M.concrete,x,y+h-.11,z,w+.12,.24,d+.12);
    for(const u of [-.46,.46])for(const v of [-.46,.46])b(M.iron,x+u*w,y+h*.61,z+v*d,.17,h*.74,.17);
    b(M.glass,x,y+1.7,z-d*.47,w-.28,1.36,.06);b(M.glass,x-w*.47,y+1.7,z,.058,1.36,d-.28);
    for(const u of [-.44,0,.44])b(M.steel,x+w*u,y+1.72,z-d*.502,.062,1.44,.09);
    b(M.glass,x,y+1.72,z+d*.47,w-.28,1.34,.064);
    b(M.rust,x+w*.468,y+1.73,z,.087,1.39,d-.27);
    b(M.steel,x,y+1.025,z+d*.48,w-.14,.075,.18);
    b(quayWear,x,y+.490,z-d*.502,w-.16,.714,.056);
    b(M.iron,x+w*.232,y+.56,z-d*.518,.842,.525,.043);
    for(let i=0;i<7;i++)b(M.steel,x+w*.232,y+.365+i*.051,z-d*.533,.717,.021,.036);
    b(M.black,x-.48,y+.605,z-d*.519,.25,.108,.038);
    for(const u of [-.441,.441])b(M.steel,x+w*u,y+.696,z-d*.529,.068,.386,.033);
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
   // SAS HD 04 · Badge pedestal, angled display, gasket, thumb slot and fixed cable exit.
   case 'badge-reader': {
    cabinet(x,y,z-.055,w,h,d*.785,{paint:sasCoated,button:'scanner',sides:1,handle:false});
    b(M.iron,x,.041,z,w-.012,.081,d-.018);
    for(const u of [-.28,.28])for(const v of [-.32,.32])bolt(x+u,.080,z+v,.023,.66);
    b(sasSatin,x,1.46,z+.326,.615,.171,.112);
    b(M.black,x,1.471,z+.392,.515,.136,.039);
    b(M.glass,x,1.481,z+.417,.457,.087,.019);
    for(let i=0;i<3;i++)b(M.cyan,x-.066-i%2*.049,1.463+i*.019,z+.410,.193-i%2*.045,.005,.006);
    b(sasSatin,x,1.20,z+.325,.385,.079,.123);
    b(M.black,x,1.212,z+.395,.220,.030,.023);
    b(sasFrost,x,1.257,z+.390,.186,.018,.020);
    b(M.iron,x,.307,z-.351,.228,.248,.070);
    poly(M.black,[[x,.315,z-.376],[x,.211,z-.381],[x,.069,z-.381]],.033);
    b(sasSatin,x,.054,z-.367,.146,.094,.103);
    return;
   }
   case 'transformer':case 'relay-transformer':case 'archive-power':case 'generator':transformer(x,z,w,d,h,y);return;
   case 'tank':case 'coolant':tank(x,z,Math.min(hx,hz),h,y);return;
   case 'relay cabinet':
    if(x>0){eastRelayCabinet(o);return;}
    westRelayCabinet(o);return;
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
   // 10 · Cargo on the platform is stacked on actual runners and cleated feet.
   case 'crates':case 'fps-cover':case 'batteries':
    if(kind==='crates'&&areaAt(x,z)==='quai'){
     const cx=x,cz=z;
     for(const k of [-.356,0,.356]){
      b(M.iron,cx+k*w,.085,cz,w*.095,.17,d*.90);
      for(const q of [-.31,.31])b(M.black,cx+k*w,.056,cz+q*d,w*.113,.112,d*.134);
     }
     for(const v of [-.35,-.17,.03,.22,.38])b(quayWear,cx,.207,cz+v*d,w*.92,.078,d*.132);
     for(const u of [-.235,.235])trunk(cx+w*u,.25,cz,w*.43,h*.56,d*.70);
     trunk(cx-w*.17,.25+h*.56,cz-d*.021,w*.50,h*.28,d*.63);
     for(const u of [-.24,.08]){
      for(const v of [-.376,.376])b(M.steel,cx+u*w,.235+h*.72,cz+v*d,.045,.244,.065);
     }
     return;
    }
    for(const s of [-1,1])trunk(x+s*w*.24,y,z,w*.44,h*.57,d*.83);
    trunk(x-w*.23,y+h*.57,z,w*.45,h*.43,d*.73);return;
   case 'bench':bench(x,y-.47,z,w,d);return;
   case 'vigie-shelf':return; // animated surveillance rig owns the mounting plate
   case 'cabinet':cabinet(x,y,z,w,h,d);return;
   case 'container':
    b(M.rust,x,y+h*.5,z,w,h,d);
    for(const k of [-.49,.49])for(const v of [-.47,.47])b(M.steel,x+w*k,y+h*.5,z+d*v,.11,h,.12);
    for(const s of [-.51,.51])for(let i=0;i<13;i++)b(M.iron,x+s*w,y+h*.50,z+((i+.5)/13-.5)*d,.095,h*.86,.13);
    for(const s of [-.24,.24])pipe(M.steel,[x+s*w,.21,z+d*.509],[x+s*w,h-.18,z+d*.509],.035);return;
   case 'suspended-survey-drone':
    suspendedSurveyDrone({T,M:{...M,surveyShell},b,pipe,region,low},x,y,z);return;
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
    sectionOverride='rack-hall';
    if(kind==='server-aisle'&&z<26)serviceRackBank(o);
    else dataRack(x,y,z,w,h,d,o.facing??1,kind==='server-aisle');
    sectionOverride=null;return;
   case 'server-workstation':{
    if(z<7&&x<52){serverEntryDesk(o);return;}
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
   case 'gantry stabilizer':columnMachines(x,y,z,w,d,h,false,false,true);return;
   case 'stabilizer':
    if(kind==='stabilizer'&&x===30&&z===-60){columnMachines(x,y,z,w,d,h,false,true);return;}
    columnMachines(x,y,z,w,d,h,kind==='stabilizer'&&x===-30&&z===-60);return;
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
  const polar=(angle,R)=>[x+Math.sin(angle)*R,z+Math.cos(angle)*R];
  // JANUS COURONNE 01 · Neutral cast concrete with metre-scale UVs and the original envelope.
  const foundation=loft([[0,r*1.06,r*1.06],[.20,r*1.06,r*1.06],[.33,r,r],[1.16,r,r],[1.44,r*.87,r*.87],[1.62,r*.86,r*.86]],low?24:40);
  const {uv,position}=foundation.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(2*Math.PI*r/2.65),position.getY(i)/2.65);
  at(x,z).add(foundation,ringFloor,matrix([x,0,z]));foundation.dispose();
  // JANUS COURONNE 02 · Segmented steel retaining skirt and a relief band at the concrete seam.
  for(const [Y,s,R,mat] of [[.092,1.060,.032,M.iron],[.172,1.057,.031,thresholdSteel],[.333,.997,.026,thresholdSteel]]){
   const g=new T.TorusGeometry(r*s,R,5,low?36:64);
   g.rotateX(Math.PI/2);at(x,z).add(g,mat,matrix([x,Y,z]));g.dispose();
  }
  for(let i=0;i<16;i++){
   const a=(i+.5)*Math.PI/8,[X,Z]=polar(a,r*1.062);
   b(M.iron,X,.140,Z,.159,.138,.059,a);
   const [u,v]=polar(a,r*1.068);bolt(u,.200,v,.028,.37);
  }
  // JANUS COURONNE 03 · Bolted inspection leaves inset into the service skirt.
  for(let i=0;i<8;i++){
   const a=(i+1)*Math.PI/4,S=Math.sin(a),C=Math.cos(a),[X,Z]=polar(a,r);
   b(M.iron,X,.735,Z,.939,.618,.097,a);
   b(relayEnamel,X+S*.054,.742,Z+C*.054,.836,.544,.058,a);
   b(thresholdSteel,X+S*.086,.745,Z+C*.086,.558,.095,.028,a);
   for(const k of [-.333,.333])for(const Y of [.539,.945])
    pipe(M.steel,[X+C*k+S*.066,Y,Z-S*k+C*.066],[X+C*k+S*.099,Y,Z-S*k+C*.099],.023);
  }
  pipe(M.iron,[x,1.49,z],[x,1.68,z],r*.866);
  pipe(galvWeather,[x,1.68,z],[x,1.83,z],r*.82);
  for(let i=0;i<8;i++){
   const a=(i+.5)*Math.PI/4,S=Math.sin(a),C=Math.cos(a),[X,Z]=polar(a,r*.92);
   const H=i%2===0?17.83:13.9;
   // JANUS COURONNE 04 · Steel shoes and visible anchor studs within the existing footprint.
   b(ringFloor,X,.109,Z,1.63,.213,1.63,a);
   b(thresholdSteel,X,.237,Z,1.574,.063,1.566,a);
   b(M.iron,X,.554,Z,1.479,.562,1.469,a);
   for(const u of [-.586,.586])for(const v of [-.578,.578]){
    const U=X+C*u+S*v,V=Z-S*u+C*v;
    b(galvWeather,U,.275,V,.192,.076,.175,a);
    bolt(U,.326,V,.044,.54);
   }
   for(const k of [-.490,.490])pipe(galvWeather,[X+C*k+S*.53,.351,Z-S*k+C*.53],[X+C*k+S*.43,.845,Z-S*k+C*.43],.061);
   // JANUS COURONNE 05 · Cool-toned uprights with dark inset channels and continuous steel skins.
   b(ringFloor,X,H*.47,Z,1.04,H*.94,.98,a);
   b(M.iron,X,H*.54,Z,.79,H*.86,1.02,a);
   b(relayEnamel,X-S*.497,H*.54,Z-C*.497,.37,H*.84,.16,a);
   for(const k of [-.403,.403]){
    b(galvWeather,X+C*k+S*.389,4.009,Z-S*k+C*.389,.102,5.969,.144,a);
    for(const Y of [1.209,3.994,6.841])b(thresholdSteel,X+C*k+S*.466,Y,Z-S*k+C*.466,.156,.121,.109,a);
   }
   // JANUS COURONNE 06 · Two lower structural sleeves with individual connector plates.
   for(const Y of [2.67,6.6,10.38,13.43]){
    b(M.steel,X,Y,Z,1.29,.19,1.31,a);
    if(Y<7)for(const k of [-.438,.438]){
     b(M.iron,X+C*k+S*.662,Y,Z-S*k+C*.662,.189,.281,.125,a);
     pipe(thresholdSteel,[X+C*k+S*.698,Y,Z-S*k+C*.698],[X+C*k+S*.740,Y,Z-S*k+C*.740],.049);
    }
   }
   if(i%2===0){
    // JANUS COURONNE 07 · Cable glands and protected service returns, no open-ended leads.
    for(const k of [-.26,0,.26]){
     const A=X+C*k,B=Z-S*k;
     const J=[A+S*.773,.136,B+C*.773];
     poly(k===0?M.black:M.red,[[A,1.81,B],[A,.535,B],[A+S*.437,.217,B+C*.437],J,[A+S*.96,.135,B+C*.96]],.068);
     pipe(thresholdSteel,[A,1.825,B],[A,1.784,B],.103);
     pipe(galvWeather,J,[A+S*.887,.135,B+C*.887],.087);
    }
    b(M.iron,X+S*.975,.105,Z+C*.975,.702,.207,.396,a);
    b(thresholdSteel,X+S*1.024,.224,Z+C*1.024,.664,.054,.339,a);
    // JANUS COURONNE 08 · Visible lamp brackets and glass diffusers, original light treatment retained.
    const LX=X+S*.58,LZ=Z+C*.58;
    b(M.black,LX,4.1,LZ,.305,.382,.195,a);
    b(thresholdSteel,LX+S*.09,4.11,LZ+C*.09,.284,.306,.102,a);
    b(M.white,LX+S*.15,4.09,LZ+C*.15,.217,.227,.032,a);
    for(const dy of [-.136,.135])b(M.iron,LX+S*.170,4.09+dy,LZ+C*.170,.286,.043,.202,a);
    lights.push({x:LX+S*.16,y:4.08,z:LZ+C*.16,color:0xffe1b5,intensity:58,distance:11});
   }
  }
  // JANUS COURONNE 09 · Lower hoop saddles carry tie-rods; higher hoops and energy stay unchanged.
  for(const [Y,s] of [[2.52,.80],[5.50,.90],[10.55,.88],[14.93,.84],[17.22,.81]]){
   const radius=r*s;
   const g=new T.TorusGeometry(radius,.158,low?5:7,low?28:40);
   g.rotateX(Math.PI/2);at(x,z).add(g,M.iron,matrix([x,Y,z]));g.dispose();
   for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,S=Math.sin(a),C=Math.cos(a);
    const [X,Z]=polar(a,radius);
    b(M.steel,X,Y,Z,.55,.26,.38,a);
    if(i%2===0)pipe(M.steel,[X,Y,Z],[x+S*r*.91,Y-.49,z+C*r*.91],.082);
    if(Y<6)for(const k of [-.207,.207]){
     const u=X+k*C,v=Z-k*S;
     b(thresholdSteel,u,Y+.082,v,.088,.284,.310,a);bolt(u,Y+.220,v,.037,.51);
    }
   }
  }
  // JANUS COURONNE 10 · Actual grippy panels over the original walkable crown collider.
  const R=9.99,segments=32;
  for(let i=0;i<segments;i++){
   const a=(i+.5)*Math.PI*2/segments,[X,Z]=polar(a,R);
   const mid=a-Math.PI/2,half=Math.PI/segments-.00235,lo=mid-half,hi=mid+half;
   const outer=R+.614,inner=R-.614,sector=new T.Shape();
   sector.absarc(0,0,outer,lo,hi,false);
   sector.lineTo(Math.cos(hi)*inner,Math.sin(hi)*inner);
   sector.absarc(0,0,inner,hi,lo,true);sector.closePath();
   const tread=new T.ExtrudeGeometry(sector,{depth:.129,bevelEnabled:false,curveSegments:2});
   projectJanusPhotoUV(tread,x,z);
   at(X,Z).add(tread,crownTread,matrix([x,9.109,z],[-Math.PI/2,0,0]));tread.dispose();
   if(i%2===0){
    b(galvWeather,X,9.082,Z,.132,.093,1.254,a);
    for(const v of [-.395,.395])bolt(X+Math.sin(a)*v,9.240,Z+Math.cos(a)*v,.038,.46);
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
   // 05 · Folded canopy underside with raised seams and end caps.
   b(M.roof,X,5.08,76.45,16.75,.17,4.0);
   for(const z of [74.94,75.56,76.18,76.8,77.42,78.02])
    b(quayWear,X,4.978,z,16.42,.054,.072);
   for(const x of [X-8.14,X+8.14])b(M.iron,x,4.939,76.45,.107,.099,3.90);
   b(M.iron,X,4.81,78.38,16.75,.33,.23);
   b(M.steel,X,5.18,78.30,16.82,.16,.21);
   for(const x of [s*7.13,s*13.40,s*21.35]){
    b(M.steel,x,2.4,78.25,.25,4.8,.31);
    // 06 · Baseplates and stiffeners tie the posts visibly into the decking.
    b(M.black,x,.14,78.25,.43,.28,.48);
    b(quayWear,x,.113,78.25,.46,.085,.47);
    for(const dx of [-.152,.152])for(const dz of [-.157,.157])bolt(x+dx,.158,78.25+dz,.032);
    for(const z of [78.117,78.383])b(M.iron,x,.314,z,.172,.39,.069);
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
  // 02 · Drain frames and flush road-edge joinery protect the approach.
  for(const x of [-18.4,-12.1,10.6,20.2]){
   for(const z of [80.925,81.278])b(M.steel,x,.022,z,2.195,.021,.047);
   for(const u of [-1.04,1.04])for(const z of [80.925,81.278])bolt(x+u,.029,z,.025,.28);
  }
  for(const X of [-21.55,20.80]){
   b(M.iron,X,.017,94.82,1.45,.028,.150);
   b(M.steel,X,.038,94.81,1.38,.019,.091);
  }
  // Railway electrical cabinets, trolley and medical cases all occupy defined colliders.
  // Faded safety paint follows the platform edge, but keeps boarding gaps clear.
  for(let i=0;i<20;i++){const x=-22+i*2.28;if(i%6===4)continue;line(x,94.82,1.49,.064,M.ivory,.013);}
  for(let i=0;i<21;i++){const x=-21+i*2.04;line(x,85.10,.66,.041,M.ivory,.014);}
  for(const [x,z,r] of [[-12.4,84.86,1.7],[-7,88.4,2.7],[10.3,87.7,1.82],[19.4,84.73,2.0]])puddle(x,z,r,.22);
  sectionOverride='sas';
  // SAS HD 01 · Offset construction joints, sill plates and local wear at the three thresholds.
  const cuts=[62.02,64.14,66.84,69.52,72.23,74.00];
  for(let i=1;i<cuts.length-1;i++){
   const z=cuts[i];line(0,z,6.70,.022,M.black,.005);
   const x=i%2?.48:-.78;line(x,(z+cuts[i+1])*.5,.014,cuts[i+1]-z-.04,M.black,.004);
  }
  for(const z of [62.28,65.63,71.81,73.64]){
   b(M.iron,0,.013,z,3.54,.018,.107);b(sasSatin,0,.019,z,3.40,.011,.077);
   for(const x of [-1.57,-1.03,1.03,1.57])bolt(x,.023,z,.018,.19);
  }
  // The reader and both gates share a cable tray. Industrial ribs hold it above the walkthrough.
  for(const side of [-1,1]){
   const x=side*3.03;
   const sideWall=side*3.72;
   // Narrow service gallery with a steel dado and concrete between the vertical stiffeners.
   b(castWall,sideWall,2.1,68,11.44,4.2,.24,Math.PI/2);
   // SAS HD 02 · Removable dado panels anchored into the existing walls.
   const wallCuts=[62.27,63.63,65.35,67.49,69.12,71.04,73.71];
   for(let j=1;j<wallCuts.length;j++){
    const a=wallCuts[j-1],c=wallCuts[j],mid=(a+c)*.5;
    b(j%3===0?sasSatin:sasCoated,sideWall-side*.159,.65,mid,.102,1.15,c-a-.032);
    for(const z of [a+.101,c-.098])for(const y of [.243,1.089])
     pipe(M.steel,[sideWall-side*.210,y,z],[sideWall-side*.221,y,z],.024);
   }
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
   // SAS HD 07 · Positive terminations and straps at each bend of the visible loom.
   for(const z of [62.43,64.01,67.81,70.73,73.56]){
    b(sasSatin,x,3.934,z,.464,.080,.125);
    b(M.iron,x+side*.294,3.886,z,.137,.188,.175);
    for(const u of [-.181,.181])bolt(x+u,3.971,z,.023);
   }
   for(const z of [62.25,73.56])b(sasCoated,x,3.877,z,.46,.21,.182);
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
   // SAS HD 03 · Five lift-out drain trays and recessed lifting keys.
   const drainX=side*2.85;
   b(M.black,drainX,.006,68,.55,.013,9.30);
   for(const dx of [-.271,.271])b(sasSatin,drainX+dx,.015,68,.038,.024,9.30);
   for(const z of [64.32,66.16,68,69.84,71.68]){
    for(let i=0;i<15;i++)b(M.iron,drainX,.019,z+(i-7)*.109,.503,.023,.042);
    for(const t of [-.873,.873]){
     b(sasSatin,drainX,.015,z+t,.521,.024,.052);
     b(M.black,drainX,.034,z+t,.088,.011,.022);
    }
   }
  }
  // SAS HD 06 · Metal ceiling cassettes with offset joins and two screwed access hatches.
  const bays=[[62.25,63.978],[64.236,67.772],[68.024,71.022],[71.286,73.215],[73.485,73.91]];
  for(const [a,c] of bays)for(const x of [-1.209,1.209]){
   b(sasCoated,x,4.048,(a+c)*.5,2.38,.107,c-a);
   b(M.iron,x,3.986,a+.048,2.34,.039,.096);
  }
  for(const [x,z] of [[-.94,66.36],[.86,69.27]]){
   b(sasSatin,x,3.971,z,1.07,.050,.91);
   b(sasCoated,x,3.944,z,.961,.033,.803);
   for(const u of [-.433,.433])for(const v of [-.355,.355])bolt(x+u,3.941,z+v,.019,-.42);
   b(M.black,x,3.918,z+.298,.193,.026,.057);
  }
  if(!remodel)for(const z of [65.6,71.8]){
   // SAS HD 05 · Folded, instrumented inspection portal ribs. Keep the existing clear opening.
   for(const side of [-1,1]){
    const x=side*1.91;
    b(M.black,x,.085,z,.34,.17,.48);b(M.steel,x,2.95,z,.30,.34,.48);
    b(M.rust,x,1.57,z+.192,.31,2.67,.11);
    b(M.black,x,1.44,z+.253,.24,1.38,.034);
    for(let i=0;i<6;i++)b(M.steel,x,1.26+i*.085,z+.275,.139,.028,.018);
    b(M.alert,x,2.80,z+.26,.12,.064,.03);
    for(const y of [.55,2.32]){
     b(sasSatin,x,y,z+.245,.311,.106,.133);
     b(M.black,x-side*.010,y+.010,z+.32,.105,.044,.036);
    }
    for(const dz of [-.175,.179])bolt(x,.171,z+dz,.032);
    poly(M.red,[[x,3.14,z],[x,3.54,z],[side*2.23,3.82,z],[side*3.03,3.89,z]],.039);
   }
   b(M.iron,0,3.12,z+.31,4.15,.25,.15);
   for(let i=0;i<12;i++)pipe(M.steel,[-1.88+i*.34,3.17,z+.396],[-1.88+i*.34,3.17,z+.437],.025);
   // SAS HD 08 · Diffusers seated in two-piece housings, with a proper optical recess.
   for(const x of [-.9,.9]){
    b(sasSatin,x,3.050,z+.400,1.45,.108,.118);
    b(M.black,x,3.033,z+.464,1.347,.070,.024);
    b(sasFrost,x,3.037,z+.479,1.243,.032,.011);
    for(const u of [-.685,.685])b(M.iron,x+u,3.049,z+.470,.067,.088,.048);
   }
  }
  for(const x of [-2.35,2.35]){
   b(M.black,x,2.7,62.29,.29,.45,.18);b(M.amber,x,2.73,62.40,.17,.22,.036);
   poly(M.iron,[[x,2.92,62.28],[x,3.61,62.28],[x,3.82,62.6],[Math.sign(x)*3.02,3.88,62.77]],.053);
  }
  light(0,3.47,68.12,0xe1ecfb,48,9,0,true);
  sectionOverride=null;
 }
 function courtSystems(){
  sectionOverride='cour';
  // COUR HD 01 · Concrete apron with metric atlas, staggered cuts and repairs.
  b(courtApron,0,.009,54,23.60,.022,16.0);
  // COUR HD 02 · Intercept drainage on either side without raising the walking lane.
  for(const x of [-10.54,10.54]){
   b(M.black,x,.018,54.95,.49,.016,13.50);
   for(const u of [-.238,.238])b(courtGalv,x+u,.025,54.95,.037,.020,13.50);
   for(const z of [49.10,50.77,52.44,54.11,55.78,57.45,59.12,60.79]){
    for(let i=-5;i<=5;i++)b(M.iron,x,.033,z+i*.135,.397,.018,.050);
    for(const q of [-.796,.796]){
     b(courtGalv,x,.028,z+q,.470,.018,.052);
     b(M.black,x,.040,z+q,.073,.008,.023);
    }
   }
  }
  // COUR HD 03 · Flush sas threshold and edge joint, not an obstruction.
  b(M.black,0,.020,61.78,4.14,.022,.196);
  b(courtGalv,0,.035,61.78,3.98,.017,.155);
  for(const x of [-1.89,-1.34,-.81,.81,1.34,1.89])bolt(x,.044,61.78,.023,.18);
  // COUR HD 04 · Reinforced feet and gussets on the existing ramp approach.
  b(M.iron,0,.015,46.085,3.97,.022,.171);
  for(const x of [-1.83,-1.21,-.57,.57,1.21,1.83])bolt(x,.028,46.090,.023,.18);
  for(const x of [-3.02,3.02]){
   b(courtGalv,x,.145,44.10,.36,.15,.34);
   for(const dx of [-.131,.131]){
    for(const dz of [-.124,.124])bolt(x+dx,.223,44.10+dz,.032);
    b(M.iron,x+dx,.456,44.10,.072,.46,.239);
   }
  }
  // Service doors connect the two working buildings to the court.
  for(const s of [-1,1]){
   const half=s<0?3:2,z=28,x=s*39.68;
   const pier=s<0?.91:.74;
   for(const k of [-1,1]){
    const Z=z+k*(half+pier*.5);
    b(s<0?boardCast:M.concrete,x,3.54,Z,1.08,7.08,pier);
    b(s<0?galvWeather:M.rust,x-s*.58,2.95,Z,.14,5.90,pier*.79);
    b(M.steel,x-s*.65,.22,Z,.22,.44,pier*.92);
    b(M.steel,x,6.53,Z,1.18,.15,pier+.06);
   }
   b(s<0?boardCast:M.concrete,x,8.35,z,1.89,.81,2*half+2*pier+.38);
   b(M.iron,x-s*1.04,8.14,z,.28,.43,2*half+2*pier+.41);
   if(s>0)for(const k of [-.6,.6])light(x-s*.85,7.81,z+k*half,0xffc18c,126,17,Math.PI/2);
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
  // COUR HD 05 · Suspended light beam with housings, capped conduit and structural collars.
  for(const x of [-2.64,2.64]){
   b(courtCoat,x,4.546,44.10,.671,.157,.303);
   b(courtGalv,x,4.480,44.10,.608,.110,.279);
   b(courtClear,x,4.416,44.10,.479,.022,.197);
   for(const a of [-.263,.263])b(M.iron,x+a,4.446,44.10,.068,.091,.268);
   const side=Math.sign(x);
   poly(M.black,[[x,4.64,44.22],[x,4.758,44.255],[side*3.008,4.758,44.255],[side*3.008,4.66,44.255]],.020);
   light(x,4.391,44.15,0xffc18c,103,23,0,true);
  }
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
  // COUR HD 09 · Service task lamp head, bracket, junction box and anchored base.
  {
   const x=16.6,z=45.13;
   b(courtCoat,x,2.00,z,.147,4.0,.157);
   b(courtGalv,x,.105,z,.329,.21,.331);
   for(const dx of [-.116,.116])for(const dz of [-.120,.120])bolt(x+dx,.214,z+dz,.026);
   poly(M.iron,[[x,3.883,z],[x,3.963,z+.192],[x,3.946,z+.360]],.056);
   b(courtCoat,x,3.921,z+.412,.357,.210,.344);
   b(courtGalv,x,3.824,z+.436,.330,.065,.331);
   b(courtClear,x,3.787,z+.447,.235,.025,.253);
   b(M.iron,x,.860,z+.105,.181,.306,.077);
   b(courtGalv,x,.846,z+.164,.126,.259,.055);
   light(x,3.76,z+.447,0xffc18c,62,12,0,true);
  }
  // COUR HD 10 · Inspection covers terminate the side feeder visually outside the main apron.
  for(const z of [47.67,48.69,49.71]){
   b(M.black,17.36,.010,z,.807,.023,.905);
   b(courtGalv,17.36,.023,z,.727,.025,.813);
   b(M.iron,17.36,.038,z,.146,.017,.085);
   for(const u of [-.29,.29])for(const v of [-.325,.325])bolt(17.36+u,.041,z+v,.021,.22);
  }
  sectionOverride=null;
 }
 function westCourtLink(){
  sectionOverride='cour';
  // WEST HD 01 · Aggregate, jagged repairs and darker rolling traces.
  // WEST HD 02 · Registered chipped-joint normal for the parvis and the threshold.
  // WEST HD 03 · Different roughness for rubber tracks, open pores and dry concrete.
  // WEST HD 04 · A separate metric apron meets the hangar at its real grade.
  b(westApron,-35.55,.007,28,8.4,.022,7.2);
  // WEST HD 05 · Cast facade and jambs, with physical pour joints and form ties.
  for(const x of [-7.15,7.15]){
   for(const y of [1.71,3.55,5.42]){
    b(M.iron,x,y,61.785,9.1,.020,.030);
    for(const d of [-3.02,0,3.02])pipe(M.black,[x+d,y-.27,61.797],[x+d,y-.27,61.762],.034);
   }
  }
  for(const z of [21.5,35]){
   for(const y of [2.28,4.52,6.63]){
    b(M.iron,-39.789,y,z,.023,.023,4.7);
    for(const d of [-1.47,1.47])pipe(M.black,[-39.776,y-.31,z+d],[-39.747,y-.31,z+d],.034);
   }
  }
  for(const z of [24.53,31.47]){
   for(const y of [.64,2.77,4.95]){
    b(galvWeather,-38.992,y,z,.068,.258,.478);
    for(const d of [-.17,.17])pipe(M.steel,[-38.957,y,z+d],[-38.925,y,z+d],.034);
   }
  }
  // WEST HD 06 · Load-bearing threshold plates with narrow, flush expansion gaps.
  b(M.black,-39.73,.014,28,.64,.029,5.79);
  for(const z of [25.68,26.84,28,29.16,30.32]){
   b(galvWeather,-39.73,.025,z,.60,.015,1.127);
   for(const d of [-.42,.42])bolt(-39.52,.032,z+d,.023,.19);
  }
  // WEST HD 07 · Wheel-rated grating interrupts runoff before the doorway.
  b(M.black,-37.32,.021,28,.27,.014,5.76);
  for(const d of [-.145,.145])b(galvWeather,-37.32+d,.031,28,.032,.017,5.76);
  for(let i=0;i<36;i++)b(galvWeather,-37.32,.031,25.24+i*.158,.257,.015,.045);
  // WEST HD 08 · Anchored electrical cut-out with gland and two wall runs.
  const X=-39.46,Z=33.05;
  b(galvWeather,-39.755,1.63,Z,.120,1.10,.88);
  b(M.iron,X,1.63,Z,.49,.95,.72);
  b(galvWeather,X+.26,1.63,Z,.046,.855,.648);
  b(M.black,X+.30,1.63,Z-.235,.038,.26,.049);
  b(M.steel,X+.32,1.63,Z-.24,.074,.109,.039);
  b(M.cyan,X+.288,1.83,Z+.09,.016,.027,.077);
  for(const v of [-.23,.23]){
   poly(galvWeather,[[X,2.11,Z+v],[X,4.62,Z+v],[-39.57,4.91,Z+v],[-39.57,6.8,Z+v],[-39.25,7.21,31.6+v]],.038);
   for(const y of [2.40,3.48,4.34,5.83,6.52])b(galvWeather,X-.12,y,Z+v,.38,.081,.132);
  }
  // WEST HD 09 · Photocell housings sit on the jamb, not in the doorway.
  for(const z of [24.82,31.18]){
   b(M.iron,-39.056,1.13,z,.127,.225,.21);
   b(galvWeather,-38.976,1.135,z,.065,.185,.179);
   b(M.black,-38.936,1.128,z,.034,.096,.092);
   b(M.amber,-38.914,1.149,z,.012,.030,.057);
  }
  // WEST HD 10 · Two recessed fixtures, supported by the lintel, same light budget.
  for(const z of [26.21,29.79]){
   b(galvWeather,-39.515,7.99,z,.587,.471,.101);
   b(M.iron,-39.203,7.83,z,.39,.188,.84);
   b(galvWeather,-39.203,7.73,z,.375,.095,.815);
   b(courtClear,-39.203,7.674,z,.234,.019,.576);
   for(const v of [-.231,.231])b(M.iron,-39.203,7.662,z+v,.368,.019,.031);
   lights.push({x:-39.04,y:7.59,z,color:0xffc18c,intensity:126,distance:17});
  }
  sectionOverride=null;
 }
 function workshopBench(x,z,w,d){
  // JANUS interior: bolted, brushed and painted metal, all inside the authored fixture volume.
  const A=w*.43,U=d*.446;
  // 02. Floor plates and frame braces anchor the stand.
  for(const u of [-A,A])for(const v of [-U,U]){
   b(benchInox,x+u,.019,z+v,.185,.037,.220);b(M.iron,x+u,.449,z+v,.105,.873,.115);
   bolt(x+u,.043,z+v+(v<0?.067:-.067),.023,.22);
  }
  for(const v of [-U,U])b(M.iron,x,.221,z+v,w*.90,.101,.091);
  b(M.iron,x-A,.344,z,.080,.104,d*.89);
  // 03. Proper drawer throats, folded steel faces, housing and grab handles.
  const front=x+A+.029;
  for(const k of [-.35,.35]){
   const Z=z+k*d;
   b(M.black,x,.493,Z,w*.864,.698,d*.256);
   b(benchEnamel,x,.493,Z,w*.756,.684,d*.244);
   for(const i of [0,1,2]){
    const Y=.306+i*.188;
    b(benchEnamel,front,Y,Z,.043,.163,d*.227);
    b(benchInox,front+.029,Y+.028,Z,.061,.041,d*.117);
    b(M.black,front+.054,Y-.044,Z+.245,.012,.021,.083);
   }
  }
  // 04. Folded worktop and fasteners grip a recessed, replaceable insert.
  b(benchInox,x,.923,z,w,.135,d);
  b(M.black,x,.996,z,w*.865,.019,d*.67);
  b(benchEnamel,x,1.008,z,w*.855,.012,d*.653);
  for(const u of [-.44,.44])for(const v of [-.451,.451])bolt(x+w*u,.984,z+d*v,.025,.18);
  // 05. Vise fixed on a swivel plate; split jaws and proper spindle.
  const V=z+.31*d,S=x-w*.1;
  pipe(benchInox,[S,1.007,V],[S,1.054,V],.181);
  b(M.iron,S,1.105,V,.283,.136,.304);
  for(const k of [-1,1])b(benchInox,S,1.200,V+k*.078,.242,.067,.054);
  pipe(benchInox,[S,1.12,V],[x+w*.18,1.12,V],.024);
  pipe(M.iron,[x+w*.18,1.052,V],[x+w*.18,1.188,V],.015);
  // 06. Task light clamped to the bench, complete with pivot hubs and feed.
  const ax=x-w*.39,az=z-d*.34;
  b(benchInox,ax,1.018,az,.155,.066,.171);
  for(const v of [-.057,.057])
   poly(benchInox,[[ax,1.05,az+v],[ax+.039,1.48,az+v],[ax+.285,1.72,az+.20+v],[ax+.51,1.573,az+.34+v]],.020);
  pipe(M.black,[ax+.039,1.48,az-.083],[ax+.039,1.48,az+.083],.050);
  pipe(benchInox,[ax+.285,1.72,az+.12],[ax+.285,1.72,az+.28],.036);
  poly(M.black,[[ax,1.04,az+.093],[ax+.065,1.41,az+.093],[ax+.32,1.70,az+.264],[ax+.51,1.55,az+.39]],.010);
  b(benchEnamel,ax+.51,1.526,az+.36,.291,.102,.247);
  b(M.amber,ax+.51,1.465,az+.36,.231,.019,.182);
  lights.push({x:ax+.51,y:1.425,z:az+.36,color:0xffbc7b,intensity:22,distance:7});
  // 07. Diagnostic module with glass inset, connectors and cables into the test cradle.
  const dx=x+w*.11,dz=z-d*.219;
  b(M.black,dx,1.102,dz,.448,.179,.421);
  b(benchEnamel,dx,1.184,dz,.458,.087,.426);
  b(M.black,dx,1.230,dz,.382,.016,.329);
  b(M.cyan,dx-.055,1.240,dz-.04,.218,.008,.176);
  b(M.glass,dx-.055,1.245,dz-.04,.225,.011,.183);
  for(const v of [-.071,.071]){
   pipe(benchInox,[dx+v,1.099,dz+.211],[dx+v,1.099,dz+.249],.029);
   poly(M.black,[[dx+v,1.099,dz+.249],[dx+v,1.034,dz+.330],[x+v,1.027,z-.39],[x+v,1.063,z-.30]],.010);
  }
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
   // 09. Replace the raised bars with flush wheel-rated service channels.
   b(M.black,X,.005,z,2.72,.015,.47);
   for(const v of [-.228,.228])b(benchInox,X,.016,z+v,2.72,.012,.026);
   for(let i=0;i<24;i++)b(galvWeather,X-1.29+i*.112,.018,z,.044,.013,.434);
   for(const x of [X-1.36,X+1.36])b(benchInox,x,.017,z,.04,.019,.47);
   line(X-1.6,z,.084,2.3,M.yellow);
  }
  // 10. Strain-relieved feed and covers on two existing overhead runs near the entry.
  for(const z of [20,36]){
   const x=-46;
   b(benchEnamel,x,5.92,z+.08,.51,.315,.350);
   b(benchInox,x,5.813,z+.104,.473,.111,.300);
   pipe(M.iron,[x+.263,5.92,z],[x+.362,5.92,z],.109);
   poly(M.black,[[x,5.77,z+.115],[x,5.59,z+.12],[x,4.90,z+.10],[x,4.65,z+.10]],.021);
   for(const y of [5.51,5.03])b(benchInox,x,y,z+.053,.115,.039,.159);
  }
  westCrane();
  for(const [x,z] of [[-85.2,32.4],[-87.6,26.3],[-81.1,32.4],[-58.4,32.4],[-54.9,26.35]])puddle(x,z,1.37,.31);
  for(const z of [17.6,30.23,38.04,46.6])line(-86.2,z,7.8,.05,M.ivory);
  sectionOverride=null;
 }
 function serviceRackBank(o){
  const {x,z,hx,hz,height:h,facing:f}=o,y=o.y||0,w=hx*2,d=hz*2,F=x+f*(hx-.078);
  const A=at(x,z),n=low?8:10,pitch=d/n;
  const front=(mat,offset,Y,Z,dd,hh,ww)=>b(mat,F+offset*f,y+Y,Z,dd,hh,ww,0,A);
  // JANUS BAIES 01 · Levelled feet and steel plinth, not a monolithic slab on the floor.
  b(M.black,x,y+.130,z,w-.058,.151,d-.025,0,A);
  for(const zOff of [-hz+.18,-hz+3.16,0,hz-3.16,hz-.18])for(const side of [-1,1]){
   const X=x+side*(hx-.159),Z=z+zOff;
   b(galvWeather,X,y+.018,Z,.237,.035,.223,0,A);
   pipe(benchInox,[X,y+.031,Z],[X,y+.093,Z],.065,.047,A);
  }
  // JANUS BAIES 02 · Dark powder-coated casing, steel uprights and vented end plates.
  b(relayEnamel,x-f*.037,y+h*.515,z,w-.147,h*.882,d-.061,0,A);
  b(benchInox,x,y+h-.047,z,w-.026,.074,d-.016,0,A);
  for(const end of [-1,1]){
   const Z=z+end*(hz-.026);
   b(relayEnamel,x,y+h*.523,Z,w-.033,h*.886,.041,0,A);
   b(M.black,x-f*.10,y+1.175,Z+end*.031,.553,.619,.016,0,A);
   for(let j=0;j<7;j++)b(benchInox,x-f*.10,y+.919+j*.080,Z+end*.045,.527,.018,.019,0,A);
   for(const X of [x-f*.308,x+f*.328])b(benchInox,X,y+1.58,Z+end*.036,.043,2.52,.027,0,A);
  }
  for(let i=0;i<n;i++){
   const Z=z-hz+(i+.5)*pitch,D=pitch-.085;
   for(const side of [-1,1]){
    front(benchInox,.026,1.609,Z+side*(D*.496),.071,2.694,.035);
    if(!low||i%2===0)for(const Y of [.43,.77,1.135,1.508,1.90,2.242,2.592])
     front(M.black,.067,Y,Z+side*(D*.494),.009,.030,.018);
   }
   // JANUS BAIES 03 · Alternating compute, storage and blanking modules with distinct face heights.
   const order=(i%3===0?[.37,.29,.26,.23,.36,.19]:i%3===1?[.25,.39,.39,.25,.23,.19]:[.30,.26,.32,.34,.31,.16]);
   let Y=.365;
   for(let j=0;j<order.length;j++){
    const H=order[j],mid=Y+H*.5;
    front(M.black,-.006,mid,Z,.052,H-.011,D*.934);
    front(j===2?galvWeather:relayEnamel,.019,mid,Z,.035,H-.032,D*.845);
    // JANUS BAIES 04 · Replace blank rectangles with intake slots in each dense module.
    if(j===0||j===2||j===4){
     front(M.black,.041,mid,Z+.031,.014,H*.57,D*.526);
     const slats=low?3:5;
     for(let q=0;q<slats;q++)
      front(benchInox,.051,mid+H*(-.23+(q+.5)*.46/slats),Z+.031,.013,.012,D*.493);
    }
    // JANUS BAIES 05 · Hot-swap grips and captive screws, all behind the aisle clearance.
    for(const side of [-1,1]){
     front(benchInox,.054,mid,Z+side*D*.352,.062,.047,.067);
     if(!low||j%2===0)front(M.iron,.050,mid+H*.28,Z+side*D*.405,.022,.021,.022);
    }
    // JANUS BAIES 06 · Recessed status lights on the chassis, no extra point lights.
    front(M.black,.046,mid-.036,Z-D*.248,.022,.045,.089);
    front((i+j)%5===0?M.amber:M.cyan,.059,mid-.036,Z-D*.248,.017,.016,.047);
    Y+=H+.054;
   }
   // JANUS BAIES 07 · Patch panel ports and short patch leads seated in both sockets.
   front(M.black,.028,2.527,Z,.046,.16,D*.853);
   for(let q=0;q<(low?5:8);q++){
    const k=low?5:8,zz=Z+D*(-.342+(q+.5)*.684/k);
    front(benchInox,.054,2.551,zz,.029,.047,.054);
    front(M.black,.073,2.551,zz,.013,.026,.034);
   }
   if(i%2===0)for(const q of [-1,1]){
    const zz=Z+q*.17,C=F+f*.079,material=q<0?M.blue:M.red;
    for(const [Y,P] of [[2.55,zz],[2.419,zz+.132]]){
     front(benchInox,.058,Y,P,.032,.049,.048);
     front(M.black,.079,Y,P,.012,.024,.027);
    }
    for(const [u,v] of [[[C,y+2.55,zz],[C+f*.060,y+2.489,zz+.064]],[[C+f*.060,y+2.489,zz+.064],[C+f*.034,y+2.420,zz+.128]],[[C+f*.034,y+2.420,zz+.128],[C,y+2.419,zz+.132]]])pipe(material,u,v,.013,.013,A);
   }
   // JANUS BAIES 08 · Actual power and data drops run from chassis glands to tray.
   if(i%2===0){
    const U=x-f*.34;
    for(const v of [-.125,.125]){
     const zz=Z+v;
     pipe(benchInox,[x,y+h-.054,zz],[x,y+h+.083,zz],.063,.063,A);
     const pts=[[x,y+h+.059,zz],[x,y+3.59,zz],[x-f*.097,y+3.86,zz],[U,y+4.087,zz]];
     for(let j=1;j<pts.length;j++)pipe(v<0?M.black:M.red,pts[j-1],pts[j],.028,.028,A);
    }
   }
  }
 }
 function dataRack(x,y,z,w,h,d,facing=1,clad=false){
  const n=Math.max(1,Math.round(d/(low?1.18:.99)));
  b(M.black,x,y+h*.51,z,w*.87,h*.95,d-.06);
  const north=z>26,origin=x-facing*(clad?.34:.32);
  if(north&&!clad){
   b(relayEnamel,origin,y+h+.709,z,.281,.191,d-.13);
   b(benchInox,origin,y+h+.808,z,.299,.055,d-.10);
   for(const atZ of [z-d*.333,z,z+d*.331]){
    b(benchInox,origin,y+h+.571,atZ,.407,.071,.082);
    pipe(M.iron,[origin,y+h+.62,atZ],[origin,y+h+.691,atZ],.040);
   }
   for(const v of [-1,1])b(thresholdSteel,origin,y+h+.714,z+v*(d*.5-.043),.313,.215,.062);
   poly(M.black,[[origin,y+h+.791,z],[origin,3.55,z],[origin+.13,3.77,z],[x+.61,4.059,z],[x+.61,4.369,z]],.052);
   b(relayEnamel,x+.61,4.420,z,.309,.124,.343);
  }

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
     const top=north?(clad?4.102:y+h+.699):y+h+.79;
     poly(k===0?M.black:M.red,[[x,y+h-.04,zz],[x,y+h+.35,zz],[x-facing*.12,y+h+.55,zz],[origin,top,zz]],.036);
     if(north)pipe(benchInox,[origin,top-.037,zz],[origin,top+.033,zz],.061);

    }
   }
  }
 }
 function westCrane(){
  const X=-67,Z=28;
  // 01: four trolley wheels bear on the beam flanges, with side plates and axles.
  for(const side of [-1,1]){
   const z=Z+side*.396;
   b(hoistCoat,X,9.525,z,1.36,.35,.095);
   for(const u of [-.47,.47]){
    pipe(M.black,[X+u,9.516,z-side*.148],[X+u,9.516,z-side*.062],.111);
    pipe(benchInox,[X+u,9.516,z-side*.048],[X+u,9.516,z+side*.073],.049);
   }
  }
  b(M.iron,X,9.227,Z,1.04,.23,.87);
  // 02: enclosed geared motor, ribs and a cable drum below the beam.
  pipe(hoistCoat,[X-.63,9.051,Z],[X+.61,9.051,Z],.246);
  for(const u of [-.63,.61])pipe(benchInox,[X+u-.026,9.051,Z],[X+u+.026,9.051,Z],.264);
  for(const u of [-.52,-.41,-.30,-.19])pipe(benchInox,[X+u,9.051,Z],[X+u+.025,9.051,Z],.255);
  b(M.iron,X-.37,9.248,Z+.364,.324,.126,.212);
  // 03: a single, twin-fall line meets the sheave cheeks of the block.
  for(const u of [-.183,.183]){
   pipe(M.black,[X+u,8.860,Z],[X+u,7.043,Z],.023);
   for(const side of [-1,1])pipe(benchInox,[X+u,7.047,Z+side*.090],[X+u,7.047,Z+side*.125],.066);
  }
  for(const side of [-1,1])b(hoistCoat,X,7.04,Z+side*.113,.52,.245,.065);
  b(M.iron,X,6.91,Z,.35,.079,.236);
  // 04: safety shackle joins the block to the original four-leg sling apex.
  const link=new T.TorusGeometry(.105,.029,5,low?10:16);
  at(X,Z).add(link,benchInox,matrix([X,6.765,Z],[0,Math.PI/2,0]));link.dispose();
  pipe(benchInox,[X,6.78,Z-.118],[X,6.78,Z+.118],.037);
 }
 function westRelayCabinet(o){
  const {x,z,height:h,hx,hz}=o,y=o.y||0,w=2*hz;
  // 06: plinth and dressed steel casing, kept inside the existing collider.
  b(M.black,x,y+.087,z,2*hx,.174,w);
  b(relayEnamel,x-.037,y+h*.528,z,2*hx-.077,h*.925,w-.01);
  b(benchInox,x-.009,y+h-.032,z,2*hx-.028,.064,w);
  const F=x+hx-.139;
  for(const side of [-1,1]){
   const Z=z+w*.248*side;
   b(M.black,F,y+h*.52,Z,.065,2.22,1.230);
   b(relayEnamel,F+.047,y+h*.52,Z,.092,2.155,1.175);
   // 07: separate recessed grilles, cabinet hinges and sealed fasteners.
   for(const yy of [.376,2.187]){
    b(M.black,F+.098,y+yy,Z,.018,.269,.864);
    for(let i=0;i<5;i++)b(benchInox,F+.119,y+yy-.089+i*.044,Z,.018,.018,.839);
   }
   for(const yy of [.55,1.91])b(benchInox,F+.105,y+yy,Z+side*.557,.048,.193,.054);
   for(const k of [-.464,.464])for(const yy of [.267,2.444])pipe(M.iron,[F+.086,y+yy,Z+k],[F+.112,y+yy,Z+k],.027);
  }
  // 08: meter and distinct status rail; the mission drives the same relay ID.
  b(M.black,F+.100,y+1.647,z-.517,.035,.448,.687);
  b(M.cyan,F+.117,y+1.708,z-.517,.012,.219,.508);
  b(M.glass,F+.130,y+1.708,z-.517,.016,.228,.521);
  for(let i=0;i<4;i++)b(benchInox,F+.126,y+1.478,z-.729+i*.142,.018,.062,.060);
  const q=new T.Mesh(new T.BoxGeometry(.020,.035,.30),M.alert.clone());
  q.position.set(F+.139,y+1.305,z-.514);region('hangar').group.add(q);
  const hinge=new T.Group();hinge.name='JANUS / levier du relais ouest';
  hinge.position.set(F+.110,y+1.175,z+.588);region('hangar').group.add(hinge);
  b(M.black,F+.106,y+1.387,z+.588,.036,.552,.327);
  for(const [from,to,r,mat] of [[[0,0,-.071],[0,0,.071],.068,M.iron],[[0,0,0],[.111,.268,0],.031,benchInox],[[.111,.268,-.056],[.111,.268,.056],.054,M.red]]){
   const g=limb(from,to,r,r,8);hinge.add(new T.Mesh(g,mat));
  }
  controls.set('relais-ouest',{q,hinge,done:false,powered:false,available:false,travel:.64});
  // 09: upper glands route both runs into a wall-fixed trunk, under the existing deck.
  b(M.iron,-91.76,y+4.275,z+.31,.236,.273,3.54);
  b(benchInox,-91.624,y+4.279,z+.31,.068,.196,3.47);
  for(const v of [-1.32,-.46,.63,1.78])b(benchInox,-91.75,y+4.107,z+v,.315,.09,.092);
  for(const v of [-.81,-.55,.55,.81]){
   pipe(benchInox,[x,y+h-.027,z+v],[x,y+h+.095,z+v],.085);
   poly(v<0?M.red:M.black,[[x,y+h+.066,z+v],[x,y+3.26,z+v],[x-.12,y+3.55,z+v],[-91.66,y+3.71,z+v],[-91.66,y+4.14,z+v]],.055);
  }
  poly(galvWeather,[[-91.70,y+4.248,z+2.01],[-91.70,y+4.248,z+2.53],[-91.73,y+4.465,z+2.68],[-91.73,y+5.88,z+2.68]],.070);
  // 10: task light and its support/feed mounted to the existing wall, not midair.
  b(relayEnamel,-91.774,y+3.268,z,.25,.251,.448);
  b(M.iron,-91.29,y+3.28,z,.89,.135,.18);
  b(relayEnamel,-90.88,y+3.206,z,.376,.204,.701);
  b(courtClear,-90.88,y+3.088,z,.255,.033,.529);
  poly(M.black,[[-91.674,y+3.36,z],[-91.674,y+3.96,z],[-91.674,y+4.14,z]],.029);
  lights.push({x:-90.89,y:y+3.035,z,color:0xffc18c,intensity:47,distance:11,accent:true});
 }
 function eastRelayCabinet(o){
  const {x,z,y,height:h,hx,hz}=o,w=hz*2,d=hx*2;
  const yy=y||0;
  const F=x-d*.439;
  if(!remodel){
  // Same object footprint and interaction origin as the original breaker.
  b(M.black,x,yy+.075,z,d,.15,w);
  b(M.rust,x+.145,yy+h*.53,z,d*.53,h*.89,w*.982);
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
  }
  const hinge=new T.Group();hinge.name='JANUS / levier du relais est';hinge.position.set(F-.213,yy+1.27,z+.51);root.add(hinge);
  for(const [a,end,r,mat] of [[[0,0,-.055],[0,0,.055],.074,M.iron],[[0,0,0],[-.18,.27,0],.033,M.steel],[[-.18,.27,-.031],[-.18,.27,.031],.059,M.red]]){
   const geo=limb(a,end,r,r,8);hinge.add(new T.Mesh(geo,mat));
  }
  const q=new T.Mesh(new T.BoxGeometry(.032,.036,w*.76),M.alert.clone());q.position.set(F-.157,yy+.146,z);root.add(q);
  controls.set('relais-est',{q,hinge,done:false,powered:false,available:false});
  lights.push({x:F-.7,y:2.96,z:z+.77,color:0xffae69,intensity:57,distance:11,accent:true});
 }
 function serverEntryDesk(o){
  const {x,z,hx,hz}=o,w=2*hx,d=2*hz;
  // 01. Folded service bench, anchored inside the same authored footprint.
  for(const u of [-.409,.409])for(const v of [-.431,.431]){
   b(M.iron,x+w*u,.457,z+d*v,.111,.89,.103);
   b(benchInox,x+w*u,.024,z+d*v,.199,.043,.184);
   bolt(x+w*u,.048,z+d*v,.023,.24);
  }
  for(const v of [-.43,.43])b(M.iron,x,.207,z+d*v,w*.87,.111,.088);
  b(benchInox,x,.923,z,w,.135,d);
  b(M.black,x,.993,z,w*.884,.019,d*.891);
  b(relayEnamel,x,.999,z,w*.870,.013,d*.863);
  // 02. Recessed ventilated diagnostics rack and latching lower panels.
  const A=x+w*.42,Z=z-d*.278;
  b(M.black,x,.499,Z,w*.81,.744,d*.330);
  for(const v of [-1,1])b(relayEnamel,x,.509,Z+v*d*.157,w*.792,.743,.039);
  for(let i=0;i<4;i++){
   const Y=.276+i*.132;
   b(relayEnamel,A,Y,Z,.078,.115,d*.282);
   for(const v of [-.115,.115])b(benchInox,A+.049,Y,Z+v*d,.028,.039,.096);
   for(let j=0;j<4;j++)b(M.black,A+.043,Y,z+(j-1.5)*.043-d*.281,.012,.017,.024);
   b(i===1?M.amber:M.cyan,A+.051,Y,Z+.076,.012,.014,.026);
  }
  // 03. Dual glazing, graphite backs and bolted articulated monitor arms.
  for(const [off,H] of [[-.25,1.435],[.245,1.394]]){
   const zz=z+d*off;
   b(benchInox,x-.352,1.030,zz,.254,.067,.201);
   pipe(M.iron,[x-.352,1.063,zz],[x-.352,H-.056,zz],.039);
   pipe(benchInox,[x-.356,H-.056,zz],[x-.230,H-.056,zz],.031);
   b(M.black,x-.200,H,zz,.100,.444,.746);
   b(relayEnamel,x-.147,H,zz,.021,.417,.712);
   b(M.black,x-.133,H,zz,.014,.363,.650);
   b(M.glass,x-.117,H,zz,.018,.349,.639);
   for(let i=0;i<5;i++){
    const zz2=zz-.259+i*.101;
    b(i%3===0?M.blue:M.cyan,x-.121,H-.061+(i%2)*.027,zz2,.010,.082+.05*(i%2),.058);
   }
   b(M.cyan,x-.119,H+.117,zz,.009,.014,.486);
  }
  // 04. Low-profile key caps, touchpad and keyboard tray fixed to the top.
  b(M.iron,x+.259,1.030,z+.089,.342,.050,.709);
  for(let row=0;row<4;row++)for(let key=0;key<(low?8:11);key++){
   b(key===2&&row===0?M.blue:relayEnamel,x+.149+row*.069,1.061,z-.195+key*(low?.078:.058),.045,.012,.041);
  }
  b(M.black,x+.205,1.021,z+.635,.226,.030,.222);
  // 05. Routed power and data under the top, no wires across the player route.
  const cz=z-d*.355;
  b(M.iron,x-.437,.811,cz,.141,.227,.221);
  for(const [off,H,v] of [[-.25,1.435,-.066],[.245,1.394,.066]]){
   const zz=z+d*off;
   pipe(benchInox,[x-.248,H-.111,zz],[x-.287,H-.111,zz],.029);
   poly(v<0?M.black:M.blue,[[x-.279,H-.111,zz],[x-.372,H-.112,zz],[x-.395,1.039,zz],[x-.467,.952,zz],[x-.467,.927,cz+v],[x-.466,.805,cz+v]],.016);
   pipe(benchInox,[x-.466,.805,cz+v],[x-.466,.717,cz+v],.029);
  }
 }
 function serverEntryFixtures(){
  sectionOverride='atelier';
  // 06. Existing 4 m apron opening takes steel reveals, without narrowing the span.
  for(const z of [25.937,30.063]){
   b(relayEnamel,40.31,1.96,z,.835,3.87,.105);
   b(benchInox,40.72,1.96,z,.058,3.87,.125);
   for(const y of [.29,1.26,2.24,3.41])pipe(M.iron,[40.683,y,z],[40.759,y,z],.033);
   b(galvWeather,40.35,.143,z,.82,.286,.127);
  }
  // 07. Recessed stainless sill and wheel-rated drainage, kept just above deck.
  b(M.black,40.17,.014,28,.76,.019,3.87);
  for(let i=0;i<5;i++){
   const z=26.49+i*.755;
   b(thresholdSteel,40.17,.024,z,.717,.014,.726);
   for(const u of [-.30,.30])bolt(40.17+u,.032,z,.023,.21);
  }
  b(M.black,41.28,.016,28,.238,.022,3.82);
  for(let i=0;i<23;i++)b(thresholdSteel,41.28,.028,26.24+i*.16,.226,.014,.053);
  // 08. Braced lintel light and feeds follow the overhead route, never the walkway.
  b(M.iron,40.38,4.145,28,.846,.239,4.21);
  // Access to the cable runs remains possible through the split metal soffit.
  for(const x of [41.38,42.82,44.26,45.70,47.14]){
   for(const z of [27.041,28.959])b(relayEnamel,x,4.346,z,1.399,.069,1.843);
   b(benchInox,x,4.381,28,1.426,.073,.098);
  }
  for(const z of [26.108,29.892])b(M.iron,44.98,4.298,z,7.40,.119,.133);
  for(const x of [41.99,44.83,47.64])b(benchInox,x,4.310,28,.084,.085,3.722);

  for(const side of [-1,1]){
   const Z=28+1.32*side;
   b(relayEnamel,40.70,3.955,Z,.45,.144,.802);
   b(courtClear,40.70,3.873,Z,.227,.028,.591);
   poly(M.black,[[40.66,4.032,Z],[40.78,4.106,Z],[40.78,4.106,28]],.024);
   for(const u of [-.26,.26])b(benchInox,40.704,3.877,Z+u,.453,.030,.037);
  }
  b(relayEnamel,40.73,4.102,28,.352,.218,.348);
  lights.push({x:41.02,y:3.765,z:28,color:0xe8ecf1,intensity:45,distance:11,accent:true});
  // 09. Adapt the 3 m opening into the first server aisle, with coated jambs and guide lights.
  for(const side of [-1,1]){
   const X=52+side*1.537;
   b(relayEnamel,X,1.73,26,.101,3.433,.758);
   b(benchInox,X,1.73,26.39,.109,3.44,.09);
   b(M.black,X,1.06,26.440,.136,.222,.064);
   b(M.cyan,X,1.06,26.474,.062,.105,.018);
  }
  b(M.iron,52,3.56,26,3.183,.219,.787);
  b(benchInox,52,3.52,26.422,2.936,.143,.073);
  // 10. Capped, clamped trunk across the same opening, tied into the existing ceiling run.
  b(relayEnamel,52,4.007,26,3.438,.165,.191);
  for(const x of [50.52,51.57,52.62,53.51])b(benchInox,x,4.000,26,.060,.218,.241);
  pipe(galvWeather,[52,4.007,26],[52,4.235,26],.072);
  poly(M.iron,[[52,4.233,26],[52,4.233,25.39],[52,3.996,25.03],[52,3.927,25.0]],.057);
  sectionOverride=null;
 }
 function secondServerLink(){
  sectionOverride='atelier';
  // JANUS LIAISON 01 · Fixed three-metre reveal frames the north hall without a new door.
  for(const side of [-1,1]){
   const X=60+side*1.562;
   b(relayEnamel,X,1.695,30,.127,3.376,.718);
   for(const z of [29.617,30.366])b(benchInox,X,1.702,z,.131,3.405,.080);
   b(galvWeather,X,.146,30,.141,.286,.731);
   for(const y of [.377,1.656,2.973])pipe(M.iron,[X,y,29.571],[X,y,29.534],.031);
  }
  b(relayEnamel,60,3.502,30,3.246,.239,.707);
  b(benchInox,60,3.446,29.599,3.091,.122,.098);
  // JANUS LIAISON 02 · Segmented steel sill with a visible compressible expansion joint.
  b(M.black,60,.014,30,2.976,.021,1.13);
  for(let i=0;i<5;i++){
   const x=58.824+i*.588;
   b(thresholdSteel,x,.025,30,.565,.017,1.066);
   for(const z of [29.60,30.40])bolt(x,.033,z,.021,.19);
  }
  // JANUS LIAISON 03 · Screened access cabinet fixed to the corridor wall, clear of the opening.
  const C=62.65,Q=29.66;
  b(benchInox,C,1.378,Q,.505,.814,.151);
  b(relayEnamel,C,1.372,Q-.123,.449,.754,.124);
  b(M.black,C,1.566,Q-.192,.279,.196,.026);
  b(M.cyan,C,1.570,Q-.209,.192,.075,.013);
  b(M.glass,C,1.57,Q-.214,.204,.085,.014);
  for(let i=0;i<3;i++)b(thresholdSteel,C-.078+i*.079,1.364,Q-.211,.031,.053,.022);
  poly(M.iron,[[C,1.758,Q-.11],[C,2.71,Q-.11],[C,3.029,Q-.107],[C-.29,3.328,Q-.084],[C-.29,3.77,Q-.083]],.031);
  for(const y of [2.068,2.786,3.477])b(benchInox,C-(y>3.4?.29:0),y,Q-.058,.149,.063,.151);
  // JANUS LIAISON 04 · Task strips sit flush under the lintel and follow existing light tones.
  for(const x of [59.24,60.76]){
   b(M.iron,x,3.397,29.943,.719,.072,.227);
   b(M.white,x,3.352,29.942,.575,.024,.142);
  }
  lights.push({x:60,y:3.307,z:30.09,color:0xe9eff5,intensity:38,distance:11,accent:true});
  // JANUS LIAISON 05 · Flush maintenance chase, kept to the wall side of the main corridor.
  for(const [x,w] of [[64.44,4.88],[70.19,5.92],[76.47,5.80]]){
   b(M.black,x,.018,29.29,w,.019,.459);
   for(const shift of [-.239,.239])b(thresholdSteel,x,.030,29.29+shift,w,.013,.028);
   const count=low?8:11;
   for(let j=0;j<count;j++){
    const X=x+w*((j+.5)/count-.5);
    b(thresholdSteel,X,.032,29.29,w/count-.023,.016,.421);
    b(M.black,X,.042,29.29,.120,.008,.038);
   }
  }
  // JANUS LIAISON 06 · Rectangular extraction supply under the roof, with flanged sections.
  const D=54.77,Y=4.165;
  for(const [Z,length] of [[38.5,2.62],[41.18,2.65],[43.86,2.66],[46.65,2.86],[49.58,2.99]]){
   b(relayEnamel,D,Y,Z,.472,.345,length);
   for(const t of [-1,1]){
    b(benchInox,D,Y,Z+t*(length*.5-.041),.517,.394,.071);
   }
  }
  for(const z of [38.33,42.84,46.94,50.34]){
   b(benchInox,D,3.998,z,.638,.059,.093);
   for(const x of [D-.287,D+.287])pipe(M.iron,[x,4.018,z],[x,4.49,z],.024);
  }
  // JANUS LIAISON 07 · Angled returns feed grilles above the end racks, out of walking height.
  for(const z of [37.46,49.94]){
   b(M.iron,D,4.049,z,.414,.487,.671);
   b(relayEnamel,D,3.783,z,.581,.112,.726);
   for(let i=0;i<8;i++)b(thresholdSteel,D,3.717,z-.267+i*.076,.477,.027,.039);
   for(const dx of [-.245,.245])pipe(benchInox,[D+dx,3.74,z],[D+dx,3.704,z],.027);
  }
  // JANUS LIAISON 08 · Visible chilled supply terminates into a bolted distribution head.
  const V=37.13;
  for(const v of [0,.34]){
   for(const y of [1.459,2.345,3.379]){
    pipe(benchInox,[53.51,y,V+v],[53.51,y+.053,V+v],.165);
    b(thresholdSteel,53.79,y+.027,V+v,.339,.080,.101);
   }
   pipe(galvWeather,[54.285,3.96,V+v],[54.368,3.96,V+v],.156);
   b(relayEnamel,54.45,3.963,V+v,.174,.289,.292);
  }
  // JANUS LIAISON 09 · Data trunk hung off cross rails between the doorway and east passage.
  for(const [x,w] of [[63.7,6.35],[70.12,6.42],[76.52,6.40]]){
   b(relayEnamel,x,4.015,29.31,w,.171,.293);
   b(benchInox,x,3.927,29.31,w,.053,.329);
   for(const off of [-2.46,0,2.46]){
    b(thresholdSteel,x+off,3.951,29.31,.078,.147,.418);
    pipe(M.iron,[x+off,4.038,29.31],[x+off,4.48,29.31],.026);
   }
  }
  // JANUS LIAISON 10 · The existing east portal gains junction boxes and an illuminated reveal.
  for(const z of [25.952,30.048]){
   b(relayEnamel,79.897,1.761,z,.478,3.512,.084);
   b(benchInox,79.641,1.768,z,.061,3.495,.102);
   b(M.iron,79.601,1.18,z,.084,.337,.119);
   b(M.cyan,79.55,1.176,z,.018,.120,.055);
  }
  b(M.iron,79.87,3.674,28,.527,.236,4.16);
  b(courtClear,79.874,3.541,28,.191,.027,2.815);
  sectionOverride=null;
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
    for(const k of [-.142,0,.142])poly(k===0?M.black:M.red,[[U+k,4.17,Z-(Z>26?6.381:6.82)],[U+k,4.17,Z+(Z>26?6.381:6.78)]],.032);
    if(Z>26)for(const e of [-1,1])b(thresholdSteel,U,4.144,Z+6.423*e,.563,.141,.076);

    // JANUS BAIES 09 · Captive tray ends and straps keep the service runs tied to the ceiling.
    if(Z<26){
     for(const zEnd of [Z-6.435,Z+6.435]){
      b(galvWeather,U,4.130,zEnd,.577,.147,.079);
      for(const s of [-1,1])pipe(benchInox,[U+s*.222,4.141,zEnd-.051],[U+s*.222,4.141,zEnd+.051],.028);
     }
     for(const zz of [Z-4.1,Z-.8,Z+2.55,Z+5.41]){
      b(benchInox,U,4.209,zz,.481,.024,.081);
      for(const v of [-.248,.248])b(benchInox,U+v,4.157,zz,.043,.125,.085);
     }
    }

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
    // JANUS BAIES 10 · Insulated supply and return get real flange pairs and seated saddles.
    if(z<26){
     for(const yy of [1.566,2.215,3.287]){
      pipe(relayEnamel,[X,yy,Z],[X,yy+.203,Z],.145);
      for(const atY of [yy-.021,yy+.201])pipe(benchInox,[X,atY,Z],[X,atY+.041,Z],.164);
     }
     for(const yy of [2.364,3.391]){
      b(benchInox,X+.173,yy+.04,Z,.251,.082,.268);
      pipe(M.iron,[X+.121,yy+.039,Z],[X+.280,yy+.039,Z],.041);
     }
     pipe(M.blue,[X,2.564,Z],[X,2.625,Z],.132);
     pipe(benchInox,[X+.81,3.96,Z],[X+.87,3.96,Z],.159);
     b(relayEnamel,X+.918,3.96,Z,.150,.327,.357);
    }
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
  const X=1.48,Y=1.00,start=-30.7,end=-41.35;
  // JANUS NORD 01 · Removable steel deck sections with staggered panel seams.
  const drains=[-31.62,-33.40,-35.20,-37.00,-38.80,-40.60];
  b(M.black,0,.009,-36.03,2.093,.021,11.67);
  for(let i=0;i<8;i++){
   const Z=-31.01-i*1.436;
   for(const side of [-1,1]){
    const shift=side>0&&i!==0?.142:0;
    const lo=Z-shift-.691,hi=Z-shift+.691;
    let a=lo;
    for(const cut of drains.slice().reverse()){
     if(cut+.092<=a||cut-.092>=hi)continue;
     const b1=Math.max(a,cut-.092);
     if(b1-a>.04)b(thresholdSteel,side*.517,.025,(a+b1)/2,1.015,.026,b1-a);
     a=Math.min(hi,cut+.092);
    }
    if(hi-a>.04)b(thresholdSteel,side*.517,.025,(a+hi)/2,1.015,.026,hi-a);
    for(const zOff of [-.54,.54])if(drains.every(k=>Math.abs(k-Z+shift-zOff)>.122))bolt(side*.903,.037,Z-shift+zOff,.024,.20);
   }
  }
  // JANUS NORD 02 · Inset transverse drainage bands, not the former protruding grates.
  for(const z of drains){
   b(M.black,0,.020,z,2.105,.021,.164);
   for(const side of [-1,1])b(thresholdSteel,0,.033,z+side*.083,2.104,.014,.026);
   for(let j=0;j<20;j++)b(thresholdSteel,-.995+j*.104,.035,z,.045,.009,.139);
  }
  // JANUS NORD 03 · Tapered skirting and non-glare guide marks at service points only.
  for(const x of [-1.104,1.104]){
   b(thresholdSteel,x,.039,-36.04,.080,.047,11.64);
   for(const z of [-30.70,-34.42,-36.81,-39.62,-41.37]){
    b(M.black,x,.066,z,.063,.010,.223);
    b(hoistCoat,x,.071,z,.042,.008,.141);
   }
  }
  // JANUS NORD 04 · Ceiling is a fitted, removable metal system rather than one sheet.
  b(M.iron,0,3.966,-36,3.93,.115,11.88);
  for(let i=0;i<7;i++){
   const z=-30.88-i*1.701;
   for(const x of [-.988,.988])b(relayEnamel,x,3.897,z,1.930,.074,1.653);
   b(thresholdSteel,0,3.864,z,.066,.059,1.650);
   for(const x of [-1.892,1.892])b(M.iron,x,3.861,z,.093,.076,1.679);
  }
  // JANUS NORD 05 · Gasketed work luminaires bolted to their existing ceiling crossbars.
  for(const z of [-31.33,-34.26,-37.22,-40.12]){
   b(M.black,0,3.79,z,3.86,.14,.245);
   b(thresholdSteel,0,3.723,z,3.82,.046,.277);
   for(const x of [-1.35,1.35])b(benchInox,x,3.696,z,.290,.046,.296);
   b(relayEnamel,0,3.669,z,.492,.151,.366);
   b(M.black,0,3.581,z,.419,.038,.303);
   b(M.white,0,3.562,z,.351,.023,.237);
   for(const x of [-.217,.217])b(benchInox,x,3.602,z,.039,.087,.313);
   lights.push({x:0,y:3.47,z,color:0xe9e0d1,intensity:38,distance:7.7,accent:true});
  }
  // JANUS NORD 06 · Portal trim and floor sill frame the open entry to the ring.
  for(const x of [-1.941,1.941]){
   b(relayEnamel,x,1.66,-41.81,.128,3.23,.404);
   b(benchInox,x,1.661,-42.029,.146,3.223,.049);
   b(M.iron,x,.123,-41.821,.149,.246,.433);
  }
  b(M.iron,0,3.44,-41.82,3.86,.151,.421);
  b(thresholdSteel,0,3.377,-41.802,3.74,.060,.415);
  b(courtClear,0,3.336,-41.816,1.53,.022,.129);
  for(let i=0;i<6;i++)b(thresholdSteel,-1.558+i*.624,.026,-41.859,.599,.023,.592);
  if(!remodel){
  // JANUS NORD 07 · Flanged coolant pipe, bolted feet and fitted insulation sleeves.
  pipe(M.rust,[X,Y,start-.46],[X,Y,end+.46],.398);
  for(const z of [-32.7,-37.9])pipe(pink,[X,Y,z-.21],[X,Y,z+.21],.402);
  pipe(galvWeather,[1.66,.362,start],[1.66,.362,end],.088);
  pipe(M.black,[1.86,.42,start],[1.86,.42,end],.073);
  for(const z of [-31.68,-34.24,-36.92,-39.62,-41.0]){
   pipe(M.iron,[X,Y,z-.095],[X,Y,z+.095],.452);
   for(const j of [-.078,.078])pipe(thresholdSteel,[X,Y,z+j-.027],[X,Y,z+j+.027],.468);
   for(let i=0;i<(low?6:8);i++){
    const a=2*Math.PI*i/(low?6:8),xx=X+.429*Math.cos(a),yy=Y+.429*Math.sin(a);
    pipe(M.steel,[xx,yy,z-.126],[xx,yy,z+.124],.024);
   }
   b(masonry,1.56,.091,z,.76,.184,.57);
   b(thresholdSteel,1.56,.196,z,.716,.058,.503);
   for(const dx of [-.271,.271])for(const dz of [-.177,.177])bolt(1.56+dx,.223,z+dz,.032);
   for(const k of [-.25,.25])pipe(galvWeather,[X+k,.207,z],[X+k*.55,.71,z],.085);
  }
  for(const z of [start,end]){
   const k=z===start?-1:1;
   const path=new T.CatmullRomCurve3([[X,Y,z+.49*k],[X,Y+.021,z+.217*k],[X+.055,Y+.263,z+.052*k],[X+.206,Y+.527,z],[X+.444,Y+.699,z],[X+.546,Y+.722,z]].map(v=>new T.Vector3(...v)));
   const elbow=new T.TubeGeometry(path,low?13:22,.395,low?10:15,false);
   at(X,z).add(elbow,M.rust);elbow.dispose();
   pipe(thresholdSteel,[1.811,1.71,z],[2.015,1.72,z],.403);
   b(M.iron,1.968,1.72,z,.154,.865,.878);
  }
  }
  // JANUS NORD 08 · Closed tray ends, real braces and cables turning into wall entries.
  const cableX=-1.52;
  b(M.black,cableX,3.54,-36,.54,.11,11.3);
  for(const side of [-1,1])b(galvWeather,cableX+side*.267,3.51,-36,.035,.117,11.29);
  for(const z of [-31.58,-33.40,-35.28,-37.32,-39.16,-40.99]){
   pipe(M.iron,[-1.95,3.15,z],[-1.245,3.53,z],.045);
   b(thresholdSteel,-1.59,3.524,z,.71,.108,.096);
   b(relayEnamel,-1.912,3.178,z,.111,.256,.291);
   pipe(M.steel,[-1.851,3.157,z-.084],[-1.819,3.157,z-.084],.028);
  }
  for(const z of [-30.52,-41.43]){
   b(relayEnamel,-1.64,3.533,z,.657,.255,.223);
   pipe(galvWeather,[-1.64,3.648,z],[-1.64,3.892,z],.081);
  }
  for(const off of [-.154,-.048,.060,.155])poly(off===.060?M.black:M.red,[[cableX+off,3.55,-30.60],[cableX+off,3.55,-41.35]],.030);
  // JANUS NORD 09 · Wall junction boxes have recessed meters, fitted doors and cable glands.
  for(const [z,y] of [[-33.12,1.29],[-39.47,1.54]]){
   b(relayEnamel,-1.776,y,z,.221,.63,.54);
   b(M.black,-1.668,y,z,.057,.600,.505);
   b(relayEnamel,-1.624,y,z,.053,.552,.469);
   b(M.black,-1.589,y+.128,z-.021,.022,.163,.265);
   b(M.cyan,-1.576,y+.127,z-.021,.012,.075,.161);
   b(M.glass,-1.568,y+.125,z-.021,.014,.102,.190);
   for(const Z of [z-.179,z+.178])pipe(thresholdSteel,[-1.608,y-.203,Z],[-1.575,y-.203,Z],.027);
   pipe(benchInox,[-1.589,y-.155,z+.169],[-1.562,y-.038,z+.169],.027);
   for(const k of [-.143,0,.142]){
    pipe(thresholdSteel,[-1.763,y+.267,z+k],[-1.763,y+.382,z+k],.055);
    poly(k===0?M.black:M.red,[[-1.763,y+.348,z+k],[-1.763,2.93,z+k],[-1.71,3.20,z+k],[-1.49,3.55,z-.26+k]],.032);
   }
  }
  // JANUS NORD 10 · Preserve the existing glazed service leaf, with a proper frame and hinges.
  const Xdoor=-1.85,Zdoor=-35.59;
  b(M.iron,Xdoor,1.31,Zdoor,.19,2.56,1.54);
  b(relayEnamel,Xdoor+.113,1.31,Zdoor,.053,2.43,1.41);
  b(M.black,Xdoor+.142,1.87,Zdoor,.021,.69,1.05);
  b(M.glass,Xdoor+.159,1.87,Zdoor,.023,.60,.978);
  for(const u of [-.52,.52])b(thresholdSteel,Xdoor+.165,1.87,Zdoor+u,.035,.692,.055);
  for(const y of [1.525,2.212])b(thresholdSteel,Xdoor+.166,y,Zdoor,.037,.053,1.084);
  for(const y of [.455,1.454,2.258])pipe(benchInox,[Xdoor+.160,y-.102,Zdoor+.695],[Xdoor+.160,y+.102,Zdoor+.695],.048);
  b(M.iron,Xdoor+.162,1.080,Zdoor-.484,.034,.287,.287);
  pipe(benchInox,[Xdoor+.164,1.08,Zdoor-.49],[Xdoor+.265,1.08,Zdoor-.49],.032);
  pipe(benchInox,[Xdoor+.265,1.08,Zdoor-.49],[Xdoor+.265,1.08,Zdoor-.27],.030);
  sectionOverride=null;
 }
 function ringService(){
  sectionOverride='anneau';
  // JANUS ANNEAU 01 · Meter-aligned grey concrete with a unique wear atlas and staggered pours.
  const breaks=[-58.6,-55.255,-54.825,-47.505,-47.035,-42.0];
  for(const j of [0,2,4])b(ringEntry,0,.002,(breaks[j]+breaks[j+1])*.5,34,.031,breaks[j+1]-breaks[j]);
  const drain=(x,z,w,d)=>{
   b(M.black,x,.008,z,w,.018,d);
   for(const g of [-.5,.5])b(thresholdSteel,x,.019,z+g*(d-.035),w,.019,.036);
   const n=Math.ceil(w/(low?.31:.23));
   for(let i=0;i<n;i++)b(thresholdSteel,x+w*((i+.5)/n-.5),.020,z,.068,.015,d-.052);
  };
  // JANUS ANNEAU 02 · Full-width recessed drains with flush steel lips and plated side closures.
  for(const [z,d] of [[-47.27,.47],[-55.04,.43]]){
   drain(0,z,33.928,d);
   for(const X of [-16.94,16.94])b(thresholdSteel,X,.018,z,.079,.025,d);
  }
  // JANUS ANNEAU 03 · Movement joints at the apron border use real narrow metal edging.
  for(const x of [-16.968,16.968])for(const [lo,hi] of [[-58.58,-55.30],[-54.79,-47.55],[-47.00,-42.01]]){
   b(thresholdSteel,x,.020,(lo+hi)/2,.083,.018,hi-lo);
   for(let z=lo+.25;z<hi-.15;z+=1.07)bolt(x,.030,z,.021,.23);
  }
  b(thresholdSteel,0,.023,-42.072,4.05,.021,.132);
  // JANUS ANNEAU 04 · Low-profile route guides only at service crossings and not a painted grid.
  for(const x of [-11.4,11.4]){
   for(const [z,d] of [[-46.14,1.42],[-49.82,3.83],[-53.58,2.24],[-56.75,2.54]])line(x,z,.075,d,hoistCoat,.023);
   for(const z of [-47.75,-51.72,-55.36]){
    b(M.black,x,.022,z,.227,.028,.226);
    b(benchInox,x,.036,z,.184,.023,.174);
    b(M.cyan,x,.050,z,.113,.013,.112);
   }
  }
  for(const side of [-1,1]){
   const X=side*9.52,Z=-51.27;
   // JANUS ANNEAU 05 · Cast feet and anchor plates within the original equipment footprints.
   b(ringFloor,X,.208,Z,1.61,.415,1.62);
   b(thresholdSteel,X,.431,Z,1.593,.102,1.593);
   for(const dx of [-.671,.671])for(const dz of [-.646,.646]){
    b(M.iron,X+dx,.494,Z+dz,.219,.069,.203);
    bolt(X+dx,.533,Z+dz,.058,.64);
   }
   // JANUS ANNEAU 06 · Folded corner uprights and removable sectioned covers on the same core.
   b(M.iron,X,3.044,Z,1.210,5.151,1.262);
   b(relayEnamel,X,4.769,Z,1.437,.762,1.477);
   b(thresholdSteel,X,5.691,Z,1.552,.134,1.567);
   for(const dx of [-.648,.648])for(const dz of [-.676,.676]){
    b(thresholdSteel,X+dx,3.077,Z+dz,.086,5.149,.113);
   }
   for(const [y,h] of [[.958,.669],[1.943,.955],[4.023,1.097],[5.277,.623]]){
    b(relayEnamel,X,y,Z+.658,1.257,h,.069);
    for(const dx of [-.522,.522])b(M.iron,X+dx,y,Z+.701,.042,h*.85,.045);
   }
   // JANUS ANNEAU 07 · Recessed fin banks behind slotted intake, bolted at the column face.
   b(M.iron,X,2.943,Z+.650,1.273,.850,.097);
   b(M.black,X,2.943,Z+.709,1.176,.762,.049);
   for(let i=0;i<(low?7:10);i++)b(thresholdSteel,X,2.613+i*(low?.104:.076),Z+.744,1.103,.035,.063);
   for(const v of [-.551,.551])for(const yy of [2.609,3.267])pipe(M.steel,[X+v,yy,Z+.728],[X+v,yy,Z+.764],.031);
   // JANUS ANNEAU 08 · Protected inspection meter and status lights set into the new door.
   b(M.black,X,1.344,Z+.708,.604,.438,.137);
   b(relayEnamel,X,1.348,Z+.788,.532,.366,.058);
   b(M.black,X,1.392,Z+.824,.373,.163,.025);
   b(M.cyan,X,1.391,Z+.838,.265,.064,.013);
   b(M.glass,X,1.389,Z+.848,.285,.081,.017);
   for(const k of [-.155,0,.155])b(M.iron,X+k,1.242,Z+.830,.057,.048,.041);
   // JANUS ANNEAU 09 · Armoured conduits land in a bolted channel off the central walkway.
   const pole=side*9.98;
   for(const off of [-.29,-.09,.12,.31]){
    const x=pole+off;
    poly(off===-.09?M.black:M.red,[[x,2.70,-51.75],[x,.60,-51.75],[x,.243,-52.10],[x,.119,-52.61],[x,.114,-53.12]],.056);
    pipe(benchInox,[x,.152,-52.17],[x,.123,-52.31],.080);
   }
   b(M.iron,pole,.050,-55.15,1.135,.070,4.17);
   for(const z of [-53.43,-54.17,-54.91,-55.65,-56.39,-57.13]){
    b(thresholdSteel,pole,.086,z,1.111,.036,.711);
    for(const dx of [-.430,.430])bolt(pole+dx,.103,z,.034,.22);
    b(M.black,pole,.106,z,.156,.014,.053);
   }
   // The existing inner cross-channel remains clear for crossing.
   grat(side*6.86,0,-59.29,6.41,.63,'x');
   line(side*6.70,-59.72,5.96,.053,M.yellow,.021);
   // JANUS ANNEAU 10 · Column lighting supported by anchored armatures, with a neutral task beam.
   b(M.iron,X,5.272,Z+.746,.682,.247,.161);
   b(relayEnamel,X,5.344,Z+.966,.397,.169,.398);
   b(benchInox,X,5.268,Z+1.104,.546,.152,.358);
   b(M.white,X,5.172,Z+1.106,.371,.038,.232);
   lights.push({x:X,y:5.054,z:Z+1.642,color:0xe9ebeb,intensity:53,distance:14,accent:true});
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
  for(const [x,z,r] of [[-8.3,-50.1,1.91],[7.2,-48.4,1.26],[-6.3,-55.99,1.3],[3.3,-56.23,1.74]])puddle(x,z,r,.41);
  sectionOverride=null;
 }
 function inspectionDeck(){
  sectionOverride='portique';
  if(remodel){
   for(const z of [-93.85,-87.56])for(const side of [-1,1])light(side*6.66,10.63,z,0xdce5f1,83,18);
  }else{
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
  }
  grat(0,6.015,-87.1,39.76,.38,'x');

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
  for(const [x,z] of QUAY_CASES)trunk(x,0,z,1.13,.77,.77);
  sectionOverride='sas';
  for(const z of [65.6,71.8]){
   if(!remodel){
   for(const x of [-1.75,1.75]){b(M.steel,x,1.55,z,.31,3.1,.43);b(M.black,x,1.54,z-.24,.26,2.78,.075);b(M.white,x,1.52,z-.285,.091,2.51,.026);}
   b(M.iron,0,3.12,z,3.64,.32,.49);}
   light(0,2.96,z,0xb7d2fa,25,11);grat(0,0,z,3.5,.35,'x');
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
  // The straight deck ends at z=36. The apron now lights from its supported beam, not floating heads.
  for(const z of [-20,-6,9,23]){light(-2,4.24,z,0xffc18c,32,13);light(2,4.24,z,0xffc18c,30,13);}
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
  // The travelling beam keeps its footprint; westCrane owns the only hoist and cable system.
  b(galvWeather,-65,9.60,28,48,.47,.43);
  for(const y of [9.365,9.835])b(hoistCoat,-65,y,28,48,.076,.65);
  for(const x of [-88.86,-41.14])b(M.iron,x,9.61,28,.26,.61,.89);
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
 // Janus annular gate, above the retracted leaf. The two skins match
 // their real collision envelopes and leave the lift pocket in between.
 function annularGateHead(){
  const {z,halfw,sill,cap,top,skinCentre,skinHalf,capHalf}=ANNULAR_HEAD;
  const depth=2*skinHalf;
  // H63 01 · The two bearing cheeks enclose the sliding-leaf pocket.
  for(const s of [-1,1])b(firewallSteel,0,(sill+cap)*.5,z+s*skinCentre,halfw*2,cap-sill,depth);
  // H63 02 · A bonded concrete head ties the two tall wall spans together.
  b(firewallConcrete,0,(cap+top)*.5,z,halfw*2,top-cap,capHalf*2);
  for(const s of [-1,1])b(firewallPatch,0,8.52,z+s*(capHalf-.015),3.94,1.98,.034);
  for(const s of [-1,1]){
   const F=z+s*(skinCentre+skinHalf);
   const A=(mat,X,Y,W,H,D,r=0)=>b(mat,X,Y,F+s*.025,W,H,D,r);
   // H63 03 · An exposed folded lower lintel sits on the existing door head.
   A(M.iron,0,sill+.122,4.14,.239,.142);
   A(thresholdSteel,0,sill+.232,3.98,.059,.089);
   // H63 04 · End plates spread the load into the existing wall pilasters.
   for(const X of [-2.021,2.021]){
    A(M.iron,X,6.037,.294,2.84,.113);
    A(firewallSteel,X,6.08,.177,2.70,.117);
    for(const Y of [4.96,5.79,6.50,7.19])
     b(M.steel,X,Y,F+s*.091,.058,.058,.023);
   }
   // H63 05 · Removable gear-access leaves have real hinges and handles.
   for(const X of [-.90,.90]){
    A(M.black,X,5.785,1.615,1.36,.097);
    b(firewallSteel,X,5.786,F+s*.071,1.498,1.214,.041);
    for(const Y of [5.36,6.23])b(M.steel,X-.618,Y,F+s*.089,.095,.089,.035);
    b(M.steel,X+.504,5.762,F+s*.104,.074,.285,.054);
   }
   // H63 06 · Pressure equalization through recessed, visibly angled fins.
   A(M.black,0,6.871,3.10,.571,.096);
   for(const Y of [6.591,7.152])b(M.iron,0,Y,F+s*.068,3.11,.072,.054);
   for(let j=0;j<4;j++)b(M.iron,0,6.694+j*.103,F+s*.066,2.982,.048,.045);
   // H63 07 · Independent cable ends terminate at small junction boxes.
   for(const X of [-1.76,1.76]){
    b(M.black,X,5.211,F+s*.114,.235,.355,.091);
    b(M.rust,X,5.197,F+s*.168,.178,.276,.028);
    pipe(M.black,[X,5.38,F+s*.112],[X,6.63,F+s*.112],.038);
    for(const Y of [5.49,6.54])b(M.steel,X,Y,F+s*.116,.11,.08,.102);
   }
   // H63 08 · Narrow warm-white fixture and a physical glare guard.
   A(M.iron,0,4.69,1.85,.185,.179);
   b(M.amber,0,4.663,F+s*.128,1.60,.044,.035);
   b(M.steel,0,4.775,F+s*.132,1.78,.057,.105);
   lights.push({x:0,y:4.54,z:F+s*.26,color:0xffe6be,intensity:25,distance:7,accent:true});
   // H63 09 · Attachments fix the two upper face plates into the cast cap.
   for(const X of [-1.57,-.52,.52,1.57]){
    b(M.iron,X,7.65,z+s*(capHalf+.013),.151,.222,.082);
    b(M.steel,X,7.67,z+s*(capHalf+.063),.053,.066,.027);
   }
  }
  // H63 10 · Segmented roof flashing aligns with the neighbouring wall caps.
  for(const X of [-1.40,0,1.40]){
   b(M.iron,X,top-.10,z,1.383,.168,capHalf*2+.042);
   b(firewallSteel,X,top-.043,z,1.345,.077,capHalf*2+.081);
  }
 }

 function makeDoor(d){
  const {centre:x,fixed:z,width:w,height:h}=d,a=new Assembly(),g=new T.Group();g.position.set(x,0,z);root.add(g);g.name='JANUS / vantail '+d.id;
  b(M.rust,0,h*.52,0,w,h,.25,0,a);
  for(let i=1;i<=4;i++)b(M.steel,0,h*i/5,0,w-.06,.063,.32,0,a);
  for(const u of [-w*.40,w*.40])b(M.yellow,u,h*.51,.155,.095,h*.88,.028,0,a);
  const inspectionDoor=d.id==='sas'||d.id==='quai';
  // SAS HD 09 · A bottom seal, guides and service access move with the doors.
  if(inspectionDoor){
   b(M.black,0,.100,0,w-.058,.107,.296,0,a);
   for(const u of [-w*.463,w*.463]){
    b(sasSatin,u,h*.52,0,.123,h*.85,.311,0,a);
    for(const y of [h*.242,h*.748])b(M.black,u,y,0,.144,.146,.348,0,a);
   }
   for(const side of [-1,1]){
    b(sasCoated,0,h*.68,side*.138,.81,.356,.054,0,a);
    b(sasSatin,0,h*.68,side*.183,.723,.278,.043,0,a);
    b(M.iron,.178,h*.68,side*.215,.128,.077,.032,0,a);
   }
  }
  a.build(g);for(const it of a.items)it.geometry.dispose();a.items.length=0;
  b(M.iron,x,h+.19,z,w+.62,.36,.61);for(const s of [-1,1])b(M.steel,x+s*(w/2+.117),h*.52,z,.233,h+.32,.53);
  doors.set(d.id,{g,h,open:d.open?1:0,target:d.open?1:0});g.position.y=(d.open?1:0)*(h+.36);g.visible=!d.open;
  b(M.concrete,x,h+.68,z,w+.45,.86,.63);b(M.rust,x,h+.695,z+.34,w+.35,.63,.1);
  for(const k of [-.32,-.11,.11,.32])b(M.black,x+w*k,h+.68,z+.40,.078,.28,.036);
  // SAS HD 10 · Fixed starter housings with service grilles and rails behind the threshold.
  if(inspectionDoor){
   for(const k of [-1,1]){
    const X=x+k*(w*.5+.132);
    b(sasCoated,X,h+.464,z+.206,.492,.267,.392);
    b(sasSatin,X,h+.477,z+.416,.411,.207,.061);
    for(let j=0;j<5;j++)b(M.black,X,h+.401+j*.036,z+.453,.299,.013,.013);
    b(M.iron,X,.098,z,.315,.174,.548);
    for(const t of [-.184,.184])bolt(X,.177,z+t,.031);
    b(M.iron,X,h*.555,z-.297,.137,h*.84,.112);
   }
  }
 }
 let daylight;
 function build(obstacles){
  const sunDirection=directionToSun(sun),hangar=AREAS.find(a=>a.id==='hangar');
  daylight?.dispose();
  const clear=obstacles.filter(o=>o.kind!=='verrière JANUS'&&o.kind!=='versant JANUS');
  daylight=mountDaylightBays(T,root,planNorthlights(hangar,m04HangarRoofPlan,m04HangarLantern,sunDirection,clear),{low,sunDirection,dustStrength:.024,groundStrength:.51,name:'JANUS · lumière filtrée par les lanterneaux',radius:22,maxActive:low?2:3});
  ground();for(const o of obstacles)detail(o);architecture();entranceDetails();courtSystems();westCourtLink();shopSystems();serverServices();serverEntryFixtures();secondServerLink();nordMaintenance();ringService();inspectionDeck();archiveNiche();
  buildStationFabric({T,M,remodel,masonry,pink,enamel,low,b,pipe,light,region,
   select:id=>{sectionOverride=id;}});
  for(const s of OBJECTIVE_STATIONS)if(s.id.startsWith('stab-')){
   const x=s.x,z=s.z,y=s.y;
   cabinet(x,y,z,.52,1.43,.46,{paint:M.iron,button:s.id,sides:1,yaw:0});
  }
  for(const d of DOORS)makeDoor(d);
  sectionOverride='anneau';annularGateHead();sectionOverride=null;
  const batches=[...regions.values(),...racksByHall.values(),{a:hangarRacks,group:hangarRackGroup}];
  if(packed){
   pieces=batches.reduce((n,r)=>n+r.a.count,0);
   tasks.push(loadJanusModels({T,batches,low,region,hangarRackGroup,metal:M.rust,masonry,models})
     .then(count=>{triangles+=count;}));
   return;
  }
  for(const {a,group} of batches){
   pieces+=a.items.length;
   for(const mesh of a.build(group)){bake?.(group,mesh,lights);triangles+=((mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3);}
   for(const it of a.items)it.geometry.dispose();a.items.length=0;
  }
 }
 function openPortal(x,y,z,{charge=3.2,hold=2.2}={}){
  const fx=createElectricPortal(T,{height:3.6,low,webgpu}),group=fx.group;
  group.position.set(x,y,z);root.add(group);portals.push({fx,group,charge,hold,t:0,closing:false});
 }
 function update(t,dt,camera){runoff.update(t);daylight?.update(camera);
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
  // Both east doorways span z=26…30 at x=40 and x=80. Project their
  // shared sightlines back to the viewer, with clearance for the frames.
  const relayHidden=zone==='cour'&&camera.isPerspectiveCamera&&!camera.isArrayCamera&&p.y>0&&p.y<4.2
   &&Math.abs(p.z-28)>2.6+.12*(40-p.x);
  const regionKey=(zone??'all')+':'+Number(rearOutside)+':'+Number(solidSas)+':'+Number(relayHidden);
  if(lastRegion!==regionKey){
   lastRegion=regionKey;const set=visibleFrom[zone];
   for(const [id,r] of regions)r.group.visible=(!set||set.includes(id))&&!(rearOutside&&(zone==='maintenance'?id==='cour':id==='maintenance'))&&!(solidSas&&id==='cour')&&!(relayHidden&&id==='relais-est');
  }
  // Never cull an exterior facade or use these single-view portal checks in XR.
  let westVisible=true,eastVisible=true,quayVisible=true;
  const singleView=low&&camera.isPerspectiveCamera&&!camera.isArrayCamera;
  if(singleView){
   camera.updateWorldMatrix(true,false);
   viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   viewerFrustum.setFromProjectionMatrix(viewProjection,camera.coordinateSystem);
  }
  models.cull?.(singleView?viewerFrustum:null);
  if(singleView&&zone==='cour'&&p.y>.30&&p.y<4.20&&p.x> -39.1&&p.x<39.1){
   westVisible=viewerFrustum.intersectsBox(windowLeft);eastVisible=viewerFrustum.intersectsBox(windowRight);
   quayVisible=viewerFrustum.intersectsBox(windowSouth);
  }
  hangarRackGroup.visible=westVisible;
  if(models.atelier)models.atelier.visible=eastVisible;
  if(models.quai)models.quai.visible=quayVisible;
  if(models.horizon)models.horizon.visible=!(singleView&&p.y>0&&p.y<3.6&&(zone==='atelier'||zone==='relais-est'||zone==='maintenance'));
  const insideHall=zone==='atelier'&&p.x<79.5&&p.y<4.2;
  for(const [key,r] of racksByHall)r.group.visible=eastVisible&&(!insideHall||(key==='nord'?p.z>=25.8:p.z<=30.3));
  for(const d of doors.values()){d.open+=Math.sign(d.target-d.open)*Math.min(Math.abs(d.target-d.open),Math.max(0,dt)*1.7);d.g.position.y=d.open*(d.h+.36);d.g.visible=d.open<.97;}
  power+=(targetPower-power)*(1-Math.exp(-dt*2.7));
  for(const {beam,opacity} of reactorFX){beam.visible=power>.015;if(beam.material.transparent)beam.material.opacity=opacity*power*(.90+.10*Math.sin(t*5+opacity));}
  illuminate(t,dt,p,zone);
  for(let i=portals.length-1;i>=0;i--){const o=portals[i];o.t+=dt;const end=o.charge+o.hold,closingAge=o.t>=end?o.t-end:null;
   if(closingAge!==null&&!o.closing){o.closing=true;onPortalClose(o.group.position);}
   o.group.lookAt(p.x,o.group.position.y,p.z);o.fx.update(t,{age:o.t,closingAge});
   if(closingAge!==null&&closingAge>=PORTAL_CLOSE_SECONDS){o.fx.dispose();portals.splice(i,1);}
  }
  for(const d of controls.values()){
   const progress=Math.max(0,Math.min(1,d.progress??0));
   d.q.material.color.setHex(d.done||d.powered?0x59d0cb:progress>0?0xf0af42:d.available?0xffba70:0x9a3227);
   if(d.hinge){const travel=d.travel??.98,target=d.done||d.powered?-travel:progress>0?-travel*(.2+.65*progress):d.available?-.19:0;d.hinge.rotation.z+=(target-d.hinge.rotation.z)*Math.min(1,dt*4.5);}
  }
 }
 return {root,sun,M,openPortal,get ready(){return Promise.all(tasks);},build,update,setDoor(id,v){const d=doors.get(id);if(d)d.target=v?1:0;},
  setPower(id,v){const d=controls.get(id);if(d)d.powered=!!v;},setProgress(id,v){const d=controls.get(id);if(d)d.progress=Math.max(0,Math.min(1,v));},breach(v){targetPower=v;},
  markDone(id,v=true){const d=controls.get(id);if(d)d.done=!!v;},
  setAvailable(list){const set=new Set(list);for(const [id,d]of controls)d.available=set.has(id);},
  blockingDoors:()=>[...doors].filter(([,d])=>(d.h+.36)*d.open<2).map(([id])=>id),
  shadowSignature:()=>String(lastRegion)+':'+Array.from(doors.values(),d=>Math.round(d.open*24)).join(','),
  stats:()=>({technicalFloor:technical.stats(),independent:true,sequences:SEQUENCES.length,regions:regions.size,pieces,triangles:Math.round(triangles),lightPool:pools.length,portals:portals.length,doors:Object.fromEntries([...doors].map(([k,v])=>[k,v.open]))})};
}
