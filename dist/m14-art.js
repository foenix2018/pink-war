import {prepareN14Residual} from './m14-residual-authored.js?v=1';
import {auditN14Authored} from './m14-authored-audit.js';
import {attachM14YardBlender} from './m14-yard-blender.js';
import {createM14PhotoKit,skipObsoleteRockSamples} from './m14-hf-surfaces.js?v=1';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {makeM14LightRefreshGate} from './m14-light-refresh.js';
import {createTechnicalFloorKit,isTechnicalRoom,technicalBounds} from './campaign-technical-floor.js?v=1';
import {cutJanusRect} from './m08-junctions.js';
import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {ridge14,ease} from './campaign-massif-sculpt.js?v=cretes-1';
import {replacesM14Furniture,attachM14FinalRooms} from './m14-final-rooms.js';
import {OLD_CONSERVATION_FURNITURE,attachM14Conservation} from './m14-conservation-room.js?v=hf-v1';
import {LAB_PREP,preparationRoomCollisions} from './m14-preparation-room.js';
import {LAB_ANALYSIS,analysisRoomCollisions} from './m14-analysis-room.js';
import {OLD_COMPUTE_FURNITURE,COMPUTE_ROOM,computeRoomCollisions} from './m14-compute-room.js';
import {OLD_FIBRE_FURNITURE,attachM14Fibre} from './m14-fibre-room.js?v=hf-v1';
import {AEGIS_BRIEFING,OLD_BRIEFING_FURNITURE,aegisBriefingCollisions,attachBriefingMap} from './m14-coordination.js';
import {AEGIS_RADIO,OLD_RADIO_FURNITURE,aegisRadioCollisions} from './m14-transfer-room.js';
import {PINK_SUPERVISION_DESK,pinkSupervisionCollisions} from './m14-supervision-room.js';
import {createM14ArchiveRacks,planM14ArchiveRacks} from './m14-archive-racks.js';
import {createM14LabBenches,selectM14LabBenches} from './m14-lab-benches.js?v=hf-v1';
import {createM14LabStructure,planM14LabStructure} from './m14-wall-structure.js';
import {createM14WallDisplays,planM14WallDisplays} from './m14-wall-displays.js';
import {createM14Chairs,planM14Chairs} from './m14-desk-chairs.js?v=hf-v1';
import {createM14ResearchPods} from './m14-research-pods.js';
import {createAdminDevice} from './m14-admin-dispatch.js';
import {hardwareDisplay} from './hardware-display.js';
import {createM14BadgeDesk} from './m14-admin-badge.js';
import {createM14AdminDoors,createM14ResearchDoors,createM14ArchiveDoors,createM14NetworkDoors} from './m14-admin-doors.js';
import {campaignInstanceSectors} from './campaign-render-sectors.js';
import {automaticStage} from './campaign-zone-progression.js';
import {m14HighRailFixtures} from './infrastructure-shot-collisions.js';
import {attachServerCableLooms} from './server-cable-looms.js';
import {planM14Furniture,renderFurnitureList} from './m14-room-props.js';
import {createM14Source,SOURCE_M14} from './m14-local-atmosphere.js?v=1';
import {attachM14SpireMassing} from './m14-spire-massing.js';
import {attachM14YardWallFolds,planM14YardWallFolds} from './m14-yard-wall-folds.js';
import {attachM14YardShelters} from './m14-yard-shelters.js';
import {renderM14SectorCrowns} from './m14-sector-crowns.js';
import {applyExteriorAtmosphere,gradeExteriorRock} from './campaign-exterior-profiles.js?v=1';
import {renderCoreChamber} from './m14-core-chamber.js';
import {CONVERGENCE_SKY,paintConvergenceDepth} from './m14-convergence-depth.js';
import {sectorDoor,sectorCeiling,PAD_LIGHTS} from './m14-sector-plates.js';
import {renderLiftAtrium} from './m14-lift-atrium.js';
import {activatePhysicalShaft} from './m14-lift-pweis-render.js?v=1';
import {M14_FLOORS,m14FloorRect,m14Surface} from './m14-floor-spec.js';
import {loadM15Scans} from './m15-scan-materials.js';
import {auditRenderedArchitecture} from './campaign-architecture-audit.js';
import {renderCampaignSpaces} from './campaign-space-render.js';
import {createPatrolFleet,animatePatrolRotors} from './patrol-fleet.js';
import {railDetail,pipeDetail,renderInfrastructure} from './infrastructure-detail.js';
import {liftCabinParts} from './lift-cabin-parts.js';
import {createConvergenceMachine} from './m14-convergence-machine.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {dressMechanical} from './mechanical-props.js';
import {dressServiceEquipment,dressServerRack} from './late-service-equipment.js';
import {coverGeometry,coverDetail,facadeTrim} from './late-chapter-architecture.js';
import {createObjectiveStation,tickObjectiveStations} from './physical-objectives.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m14-layout.js?v=pweis-lift-1';
import {createM14EntrySas,ENTRY_SAS} from './m14-entry-sas.js';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM14Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false,spatialBudget=false,tightMobileBatches=false,loadHeroTexture}={}){
 const low=quality==='low',compact=low||(mobile&&quality!=='high'),root=new T.Group();root.name='M14 — Tour de convergence';scene.add(root);
 scene.background=new T.Color(0x20233c);scene.fog=new T.FogExp2(0x393747,.0026);applyExteriorAtmosphere(T,scene,14);
 const sun=new T.DirectionalLight(0x99b9e7,1.4);sun.position.set(-80,110,-75);scene.add(sun,new T.HemisphereLight(0x9bbde5,0x38332d,1.28));
 let seed=213;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const photoKit=createM14PhotoKit(T,{compact});
 const yardFallback=new T.Group();yardFallback.name='M14 / équipements d’origine en secours';root.add(yardFallback);const yardBatch=new Map();let yardCapturing=false;
 const mats={},geo={},batch=new Map(),textures=[],markers=new Map(),gens=new Map(),falls=[],fires=[],beacons=[],civil=[];let shieldDome=null,orbA=null,orbB=null,radio=null;
 // Tileable authored surface maps: independent albedo, roughness and tangent-space normal.
 const surfaceSets={};
 function surface(kind){const N=compact?512:1024,H=new Float32Array(N*N),R=new Float32Array(N*N),base=new Float32Array(N*N),pi=Math.PI*2;
  const sample=(x,y)=>H[((y+N)%N)*N+(x+N)%N];const hash=(x,y,k)=>{let n=Math.imul(x+37*k,374761393)+Math.imul(y+71*k,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};const noise=(u,v,f,k)=>{const x=u*f,y=v*f,a=Math.floor(x),b=Math.floor(y),dx=x-a,dy=y-b,tx=dx*dx*(3-2*dx),ty=dy*dy*(3-2*dy),h=(i,j)=>hash((i%f+f)%f,(j%f+f)%f,k);return (h(a,b)*(1-tx)+h(a+1,b)*tx)*(1-ty)+(h(a,b+1)*(1-tx)+h(a+1,b+1)*tx)*ty;};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,u=x/N,v=y/N,grain=rnd()-.5,stain=Math.sin(pi*(u*3+v))*Math.cos(pi*(v*2-u)),mottle=Math.sin(pi*(u*9+v*5))*Math.sin(pi*(v*7-u*2)),wet=Math.max(0,stain*.7+mottle*.3-.12);
   let h=grain*.18+mottle*.13+stain*.1,c=150+grain*26+mottle*17+stain*21,rough=.8;
   if(kind==='road'){h=grain*.34+mottle*.13;c=92+grain*38+mottle*10-stain*12;rough=.78-wet*.44;}
   if(kind==='steel'){h=grain*.08+Math.sin(pi*u*55)*.037;c=174+grain*14+Math.sin(pi*u*55)*7+stain*15;rough=.55-wet*.2;}
   if(kind==='concrete'){const seam=Math.min(u,1-u,v,1-v)<.007?1:0;const crack=Math.abs(Math.sin(pi*(u*2+v*.98))+.16*Math.sin(pi*v*13))<.017&&stain>.12?1:0;h-=seam*.3+crack*.15;c-=seam*24+crack*24;rough=.86-wet*.22;}
   if(kind==='grate'){const gx=Math.min((u*8)%1,1-(u*8)%1),gy=Math.min((v*8)%1,1-(v*8)%1),rib=(gx<.095||gy<.095);h=rib?.34:-.28;c=rib?178:53;rough=rib?.54:.85;}
   if(kind==='rock'){h=grain*.25+mottle*.35+stain*.28;c=115+grain*25+mottle*26+stain*24;rough=.92-wet*.22;}
   const macro=noise(u,v,4,5),med=noise(u,v,16,7),fine=noise(u,v,64,9),micro=noise(u,v,128,11),run=noise(u,(v*.25)%1,32,13);
   if(kind==='concrete'){const pits=fine>.78?.24:0,streak=Math.max(0,run-.55)*2;c=122+(macro-.5)*66+(med-.5)*40+(fine-.5)*28-streak*43-pits*70;h=(med-.5)*.33+(micro-.5)*.24-pits;rough=.87-streak*.22;const seam=Math.min(u,1-u,v,1-v)<.006;if(seam){c*=.48;h-=.27;}}
   if(kind==='steel'){const panel=Math.min(u,1-u,v,1-v)<.012,brushing=Math.sin(u*N*.63)*.023,oxidation=Math.max(0,macro+med*.35-.82);c=145+(macro-.5)*45+(med-.5)*19+brushing*180-oxidation*130;h=(fine-.5)*.08+brushing-(panel?.13:0);rough=.38+oxidation*.64+(fine-.5)*.08;if(panel)c*=.45;}
   if(kind==='road'){const aggregate=Math.pow(fine,2),puddle=macro>.65&&med>.4;c=66+aggregate*68+(micro-.5)*26+(med-.5)*36-(puddle?20:0);h=(fine-.5)*.42+(micro-.5)*.26;rough=puddle?.19:.83;}
   if(kind==='rock'){const layers=Math.sin((v+med*.13)*Math.PI*18),cleft=Math.max(0,.25-med)*1.6;c=83+(macro-.5)*90+(fine-.5)*50+layers*18-cleft*55;h=(macro-.5)*.7+(med-.5)*.5+layers*.20+(micro-.5)*.17;rough=.9-cleft*.25;}
   // Keep fractures in the final physical maps (not the preliminary values overwritten above).
   if(kind==='concrete'){const vein=Math.abs(Math.sin(pi*(2*u+2*v+(med-.5)*.35))),fracture=Math.max(0,1-vein/.028)*Math.max(0,Math.min(1,(macro-.48)*4));const spall=Math.max(0,(fine-.82)*3)*Math.max(0,(med-.54)*2);h-=fracture*.28+spall*.16;c-=fracture*43+spall*36;rough+=fracture*.08;}
   H[i]=h;R[i]=Math.max(.12,Math.min(.98,rough));base[i]=Math.max(22,Math.min(225,kind==='grate'?c:(c*.76+({road:85,concrete:124,steel:145,rock:99}[kind]||130)*.24)));
  }
  function map(mode){const c=document.createElement('canvas');c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,k=i*4;let red,green,blue;if(mode==='normal'){const dx=(sample(x+1,y)-sample(x-1,y))*.9,dy=(sample(x,y+1)-sample(x,y-1))*.9,len=Math.hypot(dx,dy,1);red=128-dx/len*127;green=128+dy/len*127;blue=128+127/len;}else if(mode==='rough'){red=green=blue=R[i]*255;}else{red=base[i];green=base[i]*(kind==='rock'?.99:1);blue=base[i]*(kind==='steel'?1.055:1.02);}im.data[k]=red;im.data[k+1]=green;im.data[k+2]=blue;im.data[k+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;if(mode==='color')t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
  return surfaceSets[kind]={map:map('color'),normalMap:map('normal'),roughnessMap:map('rough')};
 }
 const concrete=surface('concrete'),steel=surface('steel'),asphalt=surface('road');
 const skippedRockTexels=skipObsoleteRockSamples(rnd,compact),grate=surface('grate');
 function mat(n,c,r=.75,m=.1,t=null){return mats[n]=new T.MeshStandardMaterial({color:c,roughness:t?1:r,metalness:m,...(t||{}),normalScale:new T.Vector2(m>.45?.42:n==='rock'?.72:.58,m>.45?.42:n==='rock'?.72:.58)});}
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.025,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.025);mat('water',0x265575,.22,.015);mat('ceramic',0xd4e3e7,.66,0);mat('redPaint',0x7d2539,.54,.48,steel);mat('yellowPaint',0xd7a23e,.52,.30,steel);mat('copper',0x89694a,.38,.78,steel);mat('polymer',0x293d4b,.75,.07);mat('puddle',0x435365,.18,.015);
 const scanMaterials=loadM15Scans(T,{concrete:[mats.concrete],road:[mats.road],rust:[mats.rust,mats.paint,mats.redPaint,mats.yellowPaint],steel:[mats.steel,mats.dark],grate:[mats.grate],ceramic:[mats.ceramic]},{compact});
 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.65,roughness:.24,metalness:0,toneMapped:false});
 gradeExteriorRock(T,14,mats.rock,mats.rockDark,mats.wetRock);
 const geology=createGeologicalSurface(T,14,{compact});textures.push(geology.texture);
 geology.bind(mats.rock);geology.bind(mats.rockDark);geology.bind(mats.wetRock,{wet:true});
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,compact?10:12);geo.rock=new T.IcosahedronGeometry(1,compact?1:2);{const p=geo.rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*12.7+y*8.9+z*5.4)+.09*Math.cos(x*23.2-y*17.1+z*13.7);p.setXYZ(i,x*f,y*f,z*f);}geo.rock.computeVertexNormals();}geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=new T.ConeGeometry(1,1,7);geo.sphere=new T.SphereGeometry(1,12,8);
 const tmp=new T.Object3D();function push(g,m){const key=g+'|'+m+'|'+Math.floor(tmp.position.x/64)+'|'+Math.floor(tmp.position.z/64)+'|'+Math.floor(tmp.position.y/32);const target=yardCapturing?yardBatch:batch;if(!target.has(key))target.set(key,[]);tmp.updateMatrix();target.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>{let g='box';if(['concrete','rock','road','grate','steel','dark'].includes(m)&&Math.max(w,h,d)>5){const bucket=n=>{const k=Math.max(1,Math.round(n/2.5));return k<=4?k:Math.round(k/3)*3;};const W=bucket(w),H=bucket(h),D=bucket(d);g='boxUV-'+W+'-'+H+'-'+D;if(!geo[g]){const b=new T.BoxGeometry(1,1,1),uv=b.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4),u=f<2?D:W,v=f<2?H:f<4?D:H;uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);}geo[g]=b;}}inst(g,m,x,y,z,w,h,d,0,ry,0);};
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);(yardCapturing?yardFallback:root).add(o);return o;}
 // Diegetic signs: distinct faction emblems, condensed readable labels, small technical metadata.

 // Actual signage: painted aluminium face, gasket, housing, fasteners and wall brackets.
 // Preserve authored wording, pose and scale; the common physical sign renderer owns the design.
 function sign(text,x,y,z,w=4,h=1,color='#a7e8ff',opts={}){
  const scope=opts.faction==='ordre'?'ORDRE / SECTEUR 14':opts.faction==='aegis'?'AEGIS / SECTEUR 14':/ORDRE|HELIX|JANUS/i.test(text)?'INFRASTRUCTURE / SECTEUR 14':'VESPER / SECTEUR 14';
  const board=createMapInfoPanel(T,{title:String(text),subtitle:opts.sub||'',sector:scope,width:w,height:h,low:compact,style:'physical',wear:.40});
  board.position.set(x,y,z);board.rotation.y=opts.yaw||0;root.add(board);board.traverse(o=>{if(o.isMesh&&o.material?.map)textures.push(o.material.map);});return board;
 }

 let mountedSignCount=0,ceilingFixtureCount=0;
 function mounted(p){
  const g=createMapInfoPanel(T,{title:p.title,subtitle:p.sub,sector:'CONVERGENCE / M14',width:p.w,height:p.h,family:p.family,low:compact,style:'physical',wear:.27});
  g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw||0;root.add(g);mountedSignCount++;
  g.traverse(o=>{const m=o.material;if(!m?.map)return;m.side=T.FrontSide;m.emissiveMap=m.map;m.emissive.setHex(0xffffff);m.emissiveIntensity=.33;textures.push(m.map);});
 }
 const mount=(p)=>box(p.x,p.y,p.z,p.w,p.h,p.d,'steel',p.yaw||0);
 function railPlaque({x,y,z,yaw,title,sub,w=2.83,family='occupation'}){
  const nx=Math.sin(yaw),nz=Math.cos(yaw);
  box(x,y,z,w+.18,.53,.18,'steel',yaw);
  mounted({x:x+nx*.127,y,z:z+nz*.127,yaw,title,sub,w,h:.37,family});
 }
 const lightSources=[],lightPool=Array.from({length:compact?3:5},()=>{const l=new T.PointLight(0xffffff,0,20,2);root.add(l);return l;});
 const lightRefresh=makeM14LightRefreshGate();
 function light(x,y,z,color,energy=18,range=18){const l={position:new T.Vector3(x,y,z),color,intensity:energy,distance:range};lightSources.push(l);return l;}
 function updateLights(t,p){
  const x=p?.x??-103,y=(p?.elevation??4)+1.5,z=p?.z??76;
  if(lightRefresh.shouldSelect(t,x,y,z,lightSources.length)){
   const selected=lightSources.map(l=>({l,d:Math.hypot(l.position.x-x,l.position.y-y,l.position.z-z)})).filter(a=>a.d<a.l.distance+12).sort((a,b)=>a.d-b.d).slice(0,lightPool.length);
   lightPool.forEach((l,i)=>{const a=selected[i]?.l;l.userData.source=a||null;if(a){l.position.copy(a.position);l.color.setHex(a.color);l.distance=a.distance;}});
  }
  lightPool.forEach(l=>{l.intensity=l.userData.source?.intensity||0;});
 }

 function rail(a,b){renderInfrastructure(railDetail(a,b,{compact}),{box,beam});}

 const Y=L.Y,pods=[],water=[],coreParts=[];
 const entrySas=createM14EntrySas(T,root,mats);
 mounted({title:'SAS DE LA TOUR',sub:'LECTURE D’ACCÈS / CONVERGENCE',family:'occupation',x:ENTRY_SAS.x,y:ENTRY_SAS.y+4.615,z:ENTRY_SAS.z+.916,w:3.20,h:.37});
 // Physical neon tube, support profile, electrical endcaps and metal clips.
 function tube(a,b,col='pink'){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize();if(A.distanceTo(B)<.35)return;
 beam([a[0],a[1]-.15,a[2]],[b[0],b[1]-.15,b[2]],.13,'dark','cyl');beam(A.clone().addScaledVector(v,.12).toArray(),B.clone().addScaledVector(v,-.12).toArray(),.055,col,'cyl');
 for(const t of [0,.5,1]){const x=A.clone().lerp(B,t);beam(x.clone().addScaledVector(v,-.075).toArray(),x.clone().addScaledVector(v,.075).toArray(),.10,'steel','cyl');}const m=A.clone().lerp(B,.5);light(m.x,m.y,m.z,col==='blue'?0x49cfff:col==='warm'?0xffb56a:0xff278c,22,12);}
 function pipe(a,b,r=.3){renderInfrastructure(pipeDetail(a,b,r,{compact}),{box,beam});}

 // Vertical complex: every playable deck and ramp is built from authoritative layout.
 const ring=(x,y,z,r,t,m='steel',n=64)=>{const o=mesh(new T.TorusGeometry(r,t,6,n),mats[m],x,y,z);o.rotation.x=Math.PI/2;return o;};
 const floorLoader=new T.TextureLoader(),floorReads=[],floorBatches=new Map();
 let floorLoaded=0,floorFailed=0;
 function floorScan(name,kind,res,isColour=false){
  let complete;floorReads.push(new Promise(resolve=>{complete=resolve;}));
  const map=floorLoader.load('./assets/'+name+'_'+kind+'_'+res+'.jpg',()=>{floorLoaded++;complete();},undefined,()=>{floorFailed++;complete();});
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=isColour?T.SRGBColorSpace:T.NoColorSpace;map.anisotropy=compact?2:5;textures.push(map);return map;
 }
 for(const [name,v] of Object.entries(M14_FLOORS)){
  const maps={map:floorScan(v.scan,'diff',v.diff,true),roughnessMap:floorScan(v.scan,'rough',v.rough)};
  if(!compact)maps.normalMap=floorScan(v.scan,v.normal,v.diff);
  mat(name,v.tint,.94,v.metal??0,maps);
 }
 const technical=createTechnicalFloorKit(T,root,{low:compact});
 function floorTop(f,y){
  const k=m14Surface(f.id),tile=M14_FLOORS[k].tile;if(!floorBatches.has(k))floorBatches.set(k,{pos:[],uv:[],idx:[]});
  const t=floorBatches.get(k),i=t.pos.length/3;
  for(const [x,z] of [[f.x1,f.z1],[f.x1,f.z2],[f.x2,f.z2],[f.x2,f.z1]]){t.pos.push(x,y+.006,z);t.uv.push(x/tile,-z/tile);}
  t.idx.push(i,i+1,i+2,i,i+2,i+3);
 }
 function deck(f){const {x,z,w,d,height:y}=f;const grounded=L.GROUNDED.includes(f.id)||L.TERRACES.some(t=>t.id===f.id);box(x,y-.42,z,w,.84,d,L.TERRACES.some(t=>t.id===f.id)?'rock':'concrete');const top=m14FloorRect(f,L.DECKS);
  if(isTechnicalRoom('14',f.id)){
   const room=L.ROOMS.find(r=>r.id===f.id),inner=room?{id:f.id,x:room.x,z:room.z,w:room.w-.48,d:room.d-.48}:{...top,id:f.id},b=technicalBounds(inner);
   technical.add(f.id,inner,{y:y+.008,clamp:technicalBounds(top),details:['lab','data','locks','pink'].includes(f.id)});
   for(const p of cutJanusRect(top,b))floorTop({...p,id:f.id},y);
  }else floorTop(top,y);
  // Chamfered understructure creates the rounded architectural silhouette without phantom floor.
  const radius=Math.min(w,d)*.49;if(!grounded&&w>25&&d>25){const skirt=mesh(new T.CylinderGeometry(radius,radius*.83,7,24),mats.dark,x,y-4.1,z);skirt.scale.x=w/(2*radius);skirt.scale.z=d/(2*radius);for(let i=0;i<20;i++){const a=i*Math.PI/10,xx=x+Math.cos(a)*w*.46,zz=z+Math.sin(a)*d*.46;box(xx,y-2.4,zz,.7,3.3,.7,'steel');box(xx,y-1.4,zz,.48,.3,.48,'warm');}}
  for(const q of [-1,1]){box(x+q*(w/2-.2),y-.65,z,.38,.40,d,'steel');box(x,y-.65,z+q*(d/2-.2),w,.40,.38,'steel');if(!grounded&&f.id!=='core'){for(const k of [-1,1]){const xx=x+q*w*.34,zz=z+k*d*.34;const base=-55;box(xx,(base+y-7)/2,zz,2.6,y-7-base,2.6,'dark');box(xx,y-8,zz,4.2,1.1,4.2,'steel');}}}

 }
 for(const f of L.DECKS)deck(f);
 for(const [name,{pos,uv,idx}] of floorBatches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const o=mesh(g,mats[name],0,0,0);o.receiveShadow=true;o.name='M14 / sol '+name;
 }
 for(const r of L.RAMPS){const w=r.x2-r.x1,d=r.z2-r.z1,x=(r.x1+r.x2)/2,z=(r.z1+r.z2)/2,mid=(r.y0+r.y1)/2,g=new T.BoxGeometry(w,.8,d,1,1,Math.ceil(d/3)),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+L.rampHeight(r,x+p.getX(i),z+p.getZ(i))-mid);const uv=g.attributes.uv,tile=M14_FLOORS.serviceFloor.tile,ratio=Math.hypot(d,r.y1-r.y0)/d;for(let i=0;i<uv.count;i++){if(g.attributes.normal.getY(i)<.9)continue;uv.setXY(i,p.getX(i)/tile,-p.getZ(i)*ratio/tile);}g.computeVertexNormals();mesh(g,mats.serviceFloor,x,mid-.4,z);for(let j=0;j<d;j+=5){const zz=r.z1+j,yy=L.rampHeight(r,x,zz),base=L.terrainHeight(x,zz);if(yy-base>2){box(x,(yy+base)/2-.5,zz,1.4,yy-base-1,1.4,'dark');box(x,yy-1.0,zz,w,.4,.65,'steel');}}}
 for(const r of [...L.UPPER_RAILS,...L.SLOPE_RAILS]){const a=[r.x,r.y0,r.z],b=[r.b,r.y1,r.d];rail(a,b);renderInfrastructure(m14HighRailFixtures(a,b),{box,beam});}
 const adminDoors=createM14AdminDoors(T,root,mats,L.ROOMS.find(r=>r.id==='admin'));
 const researchDoors=createM14ResearchDoors(T,root,mats,L.ROOMS.find(r=>r.id==='lab'));
 const archiveDoors=createM14ArchiveDoors(T,root,mats,L.ROOMS.find(r=>r.id==='data'));
 const networkDoors=createM14NetworkDoors(T,root,mats,L.ROOMS.find(r=>r.id==='locks'));
 // Keep the existing traversals; the leaves are retained in their pockets.
 for(const r of L.ROOMS){
  const y=r.height;box(r.x,y+r.h+.18,r.z,r.w+.5,.36,r.d+.5,'dark');
  for(let k=-r.w/2+2;k<r.w/2;k+=5)box(r.x+k,y+r.h-.24,r.z,.23,.35,r.d,'steel');
  const door=sectorDoor(r);
  if(r.id==='admin'||r.id==='lab')door.signs.forEach((s,i)=>mounted({...s,z:door.mount.z+(i===0?1:-1)*.64,yaw:i===0?door.mount.yaw:door.mount.yaw+Math.PI}));
  else if(r.id==='locks')door.signs.forEach((s,i)=>mounted({...s,z:door.mount.z+(i===0?1:-1)*.642}));
  else if(r.id==='data')door.signs.forEach((s,i)=>mounted({...s,x:door.mount.x+(i===0?-1:1)*.64}));
  else{mount(door.mount);door.signs.forEach(mounted);}
  const ceiling=sectorCeiling(r);ceilingFixtureCount+=ceiling.length;
  for(const c of ceiling){
   box(c.x,c.y,c.z,c.w,c.h,c.d,c.m);
   if(c.m==='blue'||c.m==='warm'){light(c.x,c.y-.23,c.z,c.m==='blue'?0x71d2ff:0xffae6c,29,12);registerCampaignFixture(root,{position:[c.x,c.y,c.z],color:c.m==='blue'?0x71d2ff:0xffae6c,size:[c.w,c.h,c.d],kind:'ceiling'});}
  }
 }
 const sectorCrowns=renderM14SectorCrowns(T,root,mats);
 // Render actual solid walls rather than near-invisible glass shells.
 for(const p of L.WALLS){const {x,z,y,w,d,h}=p;box(x,y+h/2,z,w,h,d,'concrete');box(x,y+.24,z,w+.035,.38,d+.035,'dark');box(x,y+h-.24,z,w+.04,.28,d+.04,'steel');}
 // Functional equipment, no random objects in the path.
 geo.profiledCover=coverGeometry(T);
 const foldedWalls=new Set(planM14YardWallFolds(L.WALLS).map(p=>p.type));
 for(const wall of L.WALLS)if(!foldedWalls.has(wall.id))facadeTrim(box,wall,{compact});
 const yardWallFolds=attachM14YardWallFolds(T,root,L.WALLS,mats);
 const serverLooms=attachServerCableLooms(T,root,14,L,{compact:compact});
 const rackPlan=planM14ArchiveRacks(L.PROPS);
 const rackIds=new Set(rackPlan.racks.map(p=>p.id));
 const archiveRacks=createM14ArchiveRacks(T,root,rackPlan,serverLooms.root,{compact});
 const authoredSpaces=L.chapterSpaces(),roomPlan=planM14Furniture(authoredSpaces),roomFurnitureIds=new Set(roomPlan.map(p=>p.id));
 const pinkRoom=authoredSpaces.shelters.find(p=>p.room==='pink');
 const isPinkFixture=(x,y,z)=>pinkRoom&&Math.abs(x-pinkRoom.x)<.001&&Math.abs(z-pinkRoom.z)<.001&&y>pinkRoom.y+2.9&&y<pinkRoom.y+3.33;
 renderCampaignSpaces({...authoredSpaces,furniture:authoredSpaces.furniture.filter(p=>!roomFurnitureIds.has(p.id))},{
  box:(x,y,z,w,h,d,m)=>box(x,y,z,w,h,d,m==='warm'&&isPinkFixture(x,y,z)?'white':m),beam,sign,compact,floors:L.FLOORS,
  light:(x,y,z,color,energy,range)=>light(x,y,z,isPinkFixture(x,y,z)?0xcfe8ff:color,energy,range)
 });
 const deskChairs=createM14Chairs(T,root,mats,planM14Chairs(roomPlan),{photoKit});
 const wallDisplays=createM14WallDisplays(T,root,mats,planM14WallDisplays(authoredSpaces,L.WALLS),{compact});
 const labStructure=createM14LabStructure(T,root,mats,planM14LabStructure(L.ROOMS.find(r=>r.id==='lab'),L.WALLS,authoredSpaces));
 const opticalPlan=roomPlan.find(p=>p.type==='controlcore');
 const dispatchPlan=roomPlan.find(p=>p.room==='admin'&&p.type==='dispatch');
 const labBenchPlans=selectM14LabBenches(roomPlan);
 const roomFurniture=renderFurnitureList(T,roomPlan.filter(p=>p!==dispatchPlan&&p!==opticalPlan&&p.id!==OLD_RADIO_FURNITURE&&p.id!==OLD_BRIEFING_FURNITURE&&p.id!==OLD_FIBRE_FURNITURE&&p.id!==OLD_COMPUTE_FURNITURE&&p.id!==OLD_CONSERVATION_FURNITURE&&!replacesM14Furniture(p.id)&&!labBenchPlans.includes(p)),{geo,mats,mesh});
 const labFallbacks=labBenchPlans.map(p=>{
  const fallback=new T.Group();fallback.name='Secours / '+p.type;root.add(fallback);
  const props=renderFurnitureList(T,[p],{geo,mats,mesh:(g,m,x,y,z)=>{
   const o=new T.Mesh(g,m);o.position.set(x,y,z);fallback.add(o);return o;
  }});
  return {plan:{...p,fallback},dispose(){props.dispose();fallback.removeFromParent();}};
 });
 const labBenches=createM14LabBenches(T,root,labFallbacks.map(a=>a.plan),{photoKit});
 const dispatchFallback=new T.Group();root.add(dispatchFallback);
 const dispatchNative=renderFurnitureList(T,dispatchPlan?[dispatchPlan]:[],{geo,mats,mesh:(g,m,x,y,z)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);dispatchFallback.add(o);return o;
 }});
 const dispatchDesk=dispatchPlan?createAdminDevice(T,root,mats,'dispatch',dispatchPlan,dispatchFallback):null;
 const opticalFallback=new T.Group();root.add(opticalFallback);
 const opticalNative=renderFurnitureList(T,opticalPlan?[opticalPlan]:[],{geo,mats,mesh:(g,m,x,y,z)=>{
  const o=new T.Mesh(g,m);o.position.set(x,y,z);opticalFallback.add(o);return o;
 }});
 const opticalDesk=opticalPlan?createAdminDevice(T,root,mats,'optical',opticalPlan,opticalFallback):null;
 const operatorFallback=new T.Group();operatorFallback.name='Secours / poste opérateur PINK';root.add(operatorFallback);
 for(const p of pinkSupervisionCollisions()){
  const b=new T.Mesh(new T.BoxGeometry(p.hx*2,p.height,p.hz*2),mats.dark);
  b.position.set(p.x,p.y+p.height/2,p.z);operatorFallback.add(b);
 }
 const operatorDesk=createAdminDevice(T,root,mats,'operator',PINK_SUPERVISION_DESK,operatorFallback);
 const radioFallback=new T.Group();radioFallback.name='Secours / transmissions AEGIS';root.add(radioFallback);
 for(const p of aegisRadioCollisions()){
  const b=new T.Mesh(new T.BoxGeometry(p.hx*2,p.height,p.hz*2),mats.dark);
  b.position.set(p.x,p.y+p.height/2,p.z);radioFallback.add(b);
 }
 const radioDesk=createAdminDevice(T,root,mats,'radio',AEGIS_RADIO,radioFallback);
 const briefingFallback=new T.Group();briefingFallback.name='Secours / coordination AEGIS';root.add(briefingFallback);
 for(const p of aegisBriefingCollisions()){
  const b=new T.Mesh(new T.BoxGeometry(p.hx*2,p.height,p.hz*2),mats.dark);
  b.position.set(p.x,p.y+p.height/2,p.z);briefingFallback.add(b);
 }
 const briefingDesk=createAdminDevice(T,root,mats,'briefing',AEGIS_BRIEFING,briefingFallback);
 let briefingMap;
 briefingDesk.ready.then(ok=>{if(ok&&!disposed)briefingMap=attachBriefingMap(T,root);});
 const fibreRoom=attachM14Fibre(T,root,{compact,photoKit});
 const computeFallback=new T.Group();computeFallback.name='Secours / salle de calcul';root.add(computeFallback);
 for(const p of computeRoomCollisions()){
  const b=new T.Mesh(new T.BoxGeometry(p.hx*2,p.height,p.hz*2),mats.dark);
  b.position.set(p.x,p.y+p.height/2,p.z);computeFallback.add(b);
 }
 const computeDesk=createAdminDevice(T,root,mats,'compute',COMPUTE_ROOM,computeFallback,{compact});
 const analysisFallback=new T.Group();analysisFallback.name='Secours / banc d’analyses';root.add(analysisFallback);
 for(const p of analysisRoomCollisions()){
  const b=new T.Mesh(new T.BoxGeometry(p.hx*2,p.height,p.hz*2),mats.dark);
  b.position.set(p.x,p.y+p.height/2,p.z);analysisFallback.add(b);
 }
 const analysisBench=createAdminDevice(T,root,mats,'analysis',LAB_ANALYSIS,analysisFallback);
 const prepFallback=new T.Group();prepFallback.name='Secours / préparation des échantillons';root.add(prepFallback);
 for(const p of preparationRoomCollisions()){
  const b=new T.Mesh(new T.BoxGeometry(p.hx*2,p.height,p.hz*2),mats.dark);
  b.position.set(p.x,p.y+p.height/2,p.z);prepFallback.add(b);
 }
 const prepBench=createAdminDevice(T,root,mats,'prep',LAB_PREP,prepFallback);
 const conservationRoom=attachM14Conservation(T,root,{compact,photoKit});
 const finalRooms=attachM14FinalRooms(T,root);
 const researchPods=createM14ResearchPods(T,root,mats,L.PROPS);
 const watchDisplays=[],networkDisplays=new Map();
 const watchTexture=hardwareDisplay(T,'adminWatch');
 for(const p of L.PROPS){const {x,y,z,w,d,h,material:k}=p;if(k==='gate'){yardCapturing=true;try{dressMechanical(p,{box,cyl,beam,compact});}finally{yardCapturing=false;}continue;}if(dressMechanical(p,{box,cyl,beam,compact}))continue;
  if(k==='pod')continue;
  else if(k==='rack'){if(!rackIds.has(p.id))dressServerRack(p,{box,cyl,beam,compact});}
  else if(k==='gate'){box(x,y+1.65,z,w,3.3,d,'dark');for(const q of [-1,1]){box(x+q*1.6,y+1.7,z+.8,.25,3.2,.3,'steel');tube([x+q*1.6,y+.3,z+1],[x+q*1.6,y+3,z+1],'pink');}}
  else if(k==='cover'){const height=Math.min(h,1.56);inst('profiledCover','concrete',x,y,z,w,height,d);coverDetail(box,x,y,z,w,height,d,{compact});}
  else{for(const q of [-1,1])box(x+q*1.45,y+.48,z,.65,.95,d*.78,'dark');box(x,y+1.02,z,w,.16,d,'steel');if(k==='desk'){box(x,y+1.65,z-.65,w*.46,.89,.18,'dark');watchDisplays.push([x,y+1.65,z-.552,w*.41,.75]);}
  else{box(x,y+1.65,z-.65,w*.63,1.05,.18,'dark');const channel=p.id==='locks-prop--1--1'?'lock-a':p.id==='locks-prop-1--1'?'lock-c':null;
   box(x,y+1.65,z-.53,w*.57,.88,.035,channel?'dark':'blue');
   if(channel)networkDisplays.set(channel,{x,y:y+1.65,z:z-.508,w:w*.56,h:.86});}for(let j=0;j<9;j++)box(x-w*.34+j*w*.085,y+1.13,z+.35,.12,.03,.28,'rubber');}
 }

 const watchGeo=new T.PlaneGeometry(1,1);
 const watchMat=new T.MeshBasicMaterial({map:watchTexture,color:watchTexture?0xd4e5ee:0x334959,toneMapped:false});
 const watchBatch=new T.InstancedMesh(watchGeo,watchMat,watchDisplays.length),watchPose=new T.Object3D();
 watchBatch.name='M14 / écrans de surveillance intégrés';watchBatch.userData.noWorldShadow=true;
 for(const [i,[x,y,z,w,h]] of watchDisplays.entries()){
  watchPose.position.set(x,y,z);watchPose.scale.set(w,h,1);watchPose.updateMatrix();watchBatch.setMatrixAt(i,watchPose.matrix);
 }
 watchBatch.instanceMatrix.needsUpdate=true;root.add(watchBatch);

 // Detailed industrial families with bounded dimensions and physical subcomponents.
 geo.chamfer=new T.BoxGeometry(1,1,1,4,4,4);{const p=geo.chamfer.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)),c=v.clone().clampScalar(-.42,.42),a=v.sub(c).normalize().multiplyScalar(.08).add(c);p.setXYZ(i,a.x,a.y,a.z);}geo.chamfer.computeVertexNormals();}
 const rounded=(x,y,z,w,h,d,m)=>inst('chamfer',m,x,y,z,w,h,d);
 yardCapturing=true;
 for(const p of L.EQUIPMENT){const {x,y,z,w,d,h,material:k}=p;if(dressServiceEquipment(p,{box:rounded,cyl,beam,compact}))continue;if(dressMechanical(p,{box:rounded,cyl,beam,compact}))continue;const B=(a,b,c,ww,hh,dd,m='steel')=>rounded(x+a,y+b,z+c,ww,hh,dd,m);
  const C=(a,b,c,r,hh,m='steel')=>cyl(x+a,y+b,z+c,r,hh,m);for(const q of [-1,1])for(const v of [-1,1])B(q*w*.36,.12,v*d*.34,.30,.24,.34,'rubber');
  if(k==='coolant'){C(0,1.1,0,.95,1.9,'steel');C(0,.24,0,1.03,.25,'dark');C(0,2.06,0,1.03,.18,'dark');C(0,2.3,0,.27,.30,'steel');for(const q of [-1,1]){C(q*1.28,1.0,0,.19,1.65,'copper');B(q*1.28,1.95,0,.44,.16,.38,'steel');}B(0,1.1,1.0,.85,.43,.10,'dark');B(0,1.1,1.07,.71,.32,.035,'blue');}
  else if(k==='generator'||k==='transformer'){B(0,.82,0,3.05,1.35,2.4,'dark');B(0,1.6,0,2.8,.30,2.2,'steel');for(let i=0;i<9;i++){B(-1.2+i*.30,.85,1.23,.12,1.12,.11,'steel');}for(const q of [-1,1]){C(q*.82,1.97,0,.20,.60,'ceramic');for(let i=0;i<5;i++)C(q*.82,1.74+i*.11,0,.28,.06,'ceramic');C(q*.82,2.27,0,.08,.16,'copper');}B(0,.72,1.29,.61,.34,.07,'yellowPaint');}
  else if(k==='antenna'){C(0,.26,0,1.0,.36,'dark');C(0,1.0,0,.20,1.65,'steel');const dish=mesh(new T.SphereGeometry(1.05,24,12,0,Math.PI*2,0,Math.PI*.36),mats.steel,x,y+1.65,z);dish.rotation.x=Math.PI*.26;dish.scale.set(1, .50,1);for(const q of [-1,1])beam([x+q*.71,y+1.82,z],[x,y+2.28,z+.32],.07,'steel','cyl');B(0,2.27,.32,.24,.24,.29,'dark');}
  else if(k==='barrier'){B(0,.18,0,3.1,.3,1.9,'concrete');for(const q of [-1,1]){B(q*1.22,.81,0,.44,1.22,.46,'steel');B(q*1.22,1.48,0,.31,.12,.31,'warm');}for(let i=0;i<5;i++)B(-1.1+i*.55,.76,0,.50,.24,.16,i%2?'dark':'yellowPaint');}
  else if(k==='utility'){B(0,1.05,0,2.7,1.85,1.65,'dark');B(0,1.06,.84,2.45,1.63,.08,'steel');B(0,1.1,.90,.035,1.60,.04,'dark');for(const q of [-1,1]){B(q*.18,1.05,.95,.06,.25,.05,'rubber');for(let i=0;i<6;i++)B(q*.68,.54+i*.085,.91,.68,.035,.035,'dark');}}
  else{B(0,.83,0,3.05,1.4,2.35,'dark');for(const q of [-1,1]){B(q*1.30,.82,0,.17,1.5,2.4,'steel');B(0,1.29,q*1.19,2.95,.13,.055,'yellowPaint');for(let j=0;j<6;j++)B(-1.1+j*.44,.80,q*1.20,.075,.86,.065,'steel');}B(0,1.53,0,3.05,.16,2.35,'steel');}
 }
 yardCapturing=false;
 // The existing coolant pot carries a flanged pressure-relief outlet on its cap.
 const [ventX,ventY,ventZ]=SOURCE_M14.at;
 cyl(ventX,ventY-.035,ventZ,.23,.095,'steel');
 cyl(ventX,ventY+.010,ventZ,.156,.013,'dark');
 for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])cyl(ventX+Math.cos(a)*.193,ventY+.024,ventZ+Math.sin(a)*.193,.023,.024,'copper');
 const localAtmosphere=createM14Source(T,root,SOURCE_M14.at,{compact});
 let coolantLive=true;
 const yardShelters=attachM14YardShelters(T,L.EQUIPMENT,{mats,mesh,beam,box});
 // The existing consoles now have visible housings, cable connectors, fasteners and panel seams.
 for(const p of L.PROPS){const {x,y,z,w,d,material:k}=p;
  if(k==='pod')continue;
  else if(k==='rack'){for(const q of [-1,1]){box(x+q*.95,y+3.19,z,1.52,.13,2.35,'steel');for(let i=0;i<4;i++)box(x+q*.95,y+3.28,z-.65+i*.42,1.15,.04,.085,'rubber');for(let i=0;i<6;i++)box(x+q*.95+.48,y+.40+i*.42,z+1.38,.055,.10,.035,'rubber');}}
  else if(k==='desk'||k==='terminal'){rounded(x,y+1.18,z-.57,w*.67,.18,.28,'dark');for(const q of [-1,1]){box(x+q*w*.30,y+1.16,z+.40,.19,.08,.20,'dark');box(x+q*w*.30,y+1.22,z+.40,.12,.045,.13,'green');}pipe([x+w*.32,y+.14,z-.9],[x+w*.32,y+1.0,z-.9],.045);}
 }
 // Central monumental tower. The huge central core, ribs, technical panels and illuminated rings are modelled, not painted.
 const sx=35,sz=-83;
 const spireMassing=attachM14SpireMassing(T,root,mats,{compact});
 // The tower mark sits against cable ribs, not in front of the cylinder silhouette.
 const badgeZ=sz+10.91;
 for(const dx of [-3.35,3.35])beam([sx+dx,64,sz+9.34],[sx+dx,64,badgeZ],.26,'steel');
 box(sx,64,badgeZ,8.05,2.08,.54,'dark');
 mounted({title:'ORDRE',sub:'TOUR DE CONVERGENCE',x:sx,y:64,z:badgeZ+.307,w:7.80,h:1.75,family:'occupation'});
 // Central lift cabin: two open landings and an animated cage between them.
 const lift=new T.Group();lift.name='Ascenseur central / cage';lift.position.set(35,44,-125);lift.rotation.y=Math.PI/2;root.add(lift);
 const atrium=renderLiftAtrium(T,{root,mats,geo,inst,box,cyl,beam,sign,light,compact});
 for(const q of [-1,1])for(const k of [-1,1]){const o=new T.Mesh(geo.box,mats.steel);o.position.set(q*4,2.5,k*4);o.scale.set(.12,5,.12);lift.add(o);}
 // Moving cabin hardware remains on the original 8m deck. Leave both access
 // faces clear; rails and mechanisms follow the original animation.
 const cabinGroups=new Map();
 for(const p of liftCabinParts()){if(!cabinGroups.has(p.m))cabinGroups.set(p.m,[]);cabinGroups.get(p.m).push(p);}
 for(const [m,parts] of cabinGroups){
  const o=new T.InstancedMesh(geo.box,mats[m],parts.length),pose=new T.Object3D();
  parts.forEach((p,i)=>{pose.position.set(p.x,p.y,p.z);pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();o.setMatrixAt(i,pose.matrix);});
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.receiveShadow=true;lift.add(o);
 }
 // Fixed guide rails sit outside the west/east walking lane.
 for(const q of [-1,1]){
  box(35,57,-125+q*4.22,.19,30,.14,'steel');
  for(let y=44;y<=70;y+=4)box(35,y,-125+q*4.36,.36,.15,.36,'dark');
 }
 const lp=new T.Mesh(new T.BoxGeometry(8,.3,8),mats.grate);lp.position.y=-.15;lift.add(lp);const lc=new T.Mesh(new T.BoxGeometry(8,.22,8),mats.dark);lc.position.y=5;lift.add(lc);
 const coreChamber=renderCoreChamber(T,{root,mats,box,beam,light,compact});
 // Brain chamber / holographic core, segmented gantry and cooling circuits.
 const bx=105,bz=-134,by=68;box(bx,by+.4,bz,11,.8,8,'dark');ring(bx,by+1.1,bz,3.3,.25,'steel');
 const convergenceMachine=createConvergenceMachine(T,root,mats,{compact});
 const noMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 for(let j=0;j<=12;j++){const a=j*Math.PI/12;for(const q of [-1,1]){const b=(j+1)*Math.PI/12;if(j<12)beam([bx+5*Math.cos(a),by+1+8*Math.sin(a),bz+q*3.8],[bx+5*Math.cos(b),by+1+8*Math.sin(b),bz+q*3.8],.23,'steel');if(j%3===0)beam([bx+5*Math.cos(a),by+1+8*Math.sin(a),bz-3.8],[bx+5*Math.cos(a),by+1+8*Math.sin(a),bz+3.8],.16,'steel');}}
 light(bx,by+5,bz,0xff288f,35,15);
 box(bx,by+.47,bz+4.02,3.68,.54,.145,'steel');
 mounted({title:'NOYAU CONVERGENCE',sub:'INTERFACE PINK',x:bx,y:by+.47,z:bz+4.13,w:3.47,h:.38,family:'occupation'});
 railPlaque({x:113.2,y:56.83,z:-72,yaw:Math.PI,title:'PALIER DE TRANSIT',sub:'VERS BAIE AEGIS'});
 // Recessed edge lights keep the H readable without luminous circles on the floor.
 for(const [x,z] of PAD_LIGHTS){cyl(x,8.046,z,.21,.091,'dark');cyl(x,8.095,z,.138,.047,'steel');cyl(x,8.124,z,.079,.023,'warm');}
 for(const q of [-1,1])box(105+q*2,8.03,120,.35,.05,4,'white');box(105,8.03,120,4,.05,.35,'white');
 railPlaque({x:132,y:8.83,z:115,yaw:-Math.PI/2,title:'HÉLIPORT AEGIS',sub:'QUAI D’EXTRACTION',family:'aegis'});
 const ax=117,az=132;const hull=(pts,y,depth,m)=>{const sh=new T.Shape();pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();const o=mesh(new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:.09,bevelSize:.12,bevelSegments:2}),mats[m],ax,y,az);o.rotation.x=-Math.PI/2;};
 hull([[-1.5,-4],[-2,1],[-1,4],[1,4],[2,1],[1.5,-4]],8.8,1.2,'dark');inst('sphere','glass',ax,10.1,az+1.9,1.25,.55,1.55);
 for(const q of [-1,1]){hull([[q*1,-2],[q*6,-2.5],[q*6,0],[q*2,2]],9.1,.30,'steel');cyl(ax+q*4.8,9.55,az-.5,1.22,.65,'dark');cyl(ax+q*4.8,9.91,az-.5,.96,.12,'steel');for(let j=0;j<6;j++){const a=j*Math.PI/3;box(ax+q*4.8+Math.cos(a)*.48,10.01,az-.5+Math.sin(a)*.48,.15,.06,.64,'dark',a);}beam([ax+q*1.1,9,az-2],[ax+q*1.45,8.15,az-2],.18);box(ax+q*1.45,8.10,az,.28,.2,4.8,'rubber');}
 // Deck services fit outside the central walking lanes. They do not alter collision.
 for(const x of [88.8,121.2]){
  for(let z=-67;z<-32;z+=3.8){
   box(x,56.014,z,.34,.018,2.54,'dark');
   box(x+.025,56.026,z,.24,.013,2.31,'grate');
   for(const q of [-1,1])box(x+q*.17,56.024,z,.035,.012,2.53,'steel');
  }
  for(const z of [-64,-39]){
   box(x,56.043,z,.47,.058,.44,'dark');
   box(x,56.077,z,.26,.025,.22,'warm');
  }
 }
 // Work lighting for ground handling is mounted on the existing edge rails.
 for(const [x,z,q] of [[131.77,125,-1],[131.77,139,-1],[78.23,128,1]]){
  box(x,8.17,z,.34,.31,.50,'dark');box(x,9.21,z,.13,2.34,.14,'steel');
  box(x+q*.13,10.43,z,.39,.272,.52,'dark');
  box(x+q*.35,10.39,z,.11,.182,.394,'white');
  light(x+q*1.1,10.22,z,0xc6deff,24,16);
 }
 const dockZ=132;
 // Local handling light is anchored on the right-side railing, not a new stand in the pad.
 box(131.77,8.17,dockZ,.38,.31,.56,'dark');box(131.77,9.22,dockZ,.16,2.32,.16,'steel');
 box(131.53,10.44,dockZ,.48,.30,.64,'dark');box(131.27,10.42,dockZ,.06,.190,.41,'white');
 light(130.9,10.22,dockZ,0xe9ebed,44,20);
 // Mountain silhouettes and atmospheric sunset: soft haze rather than overtexturing.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;const sc=skyCanvas.getContext('2d'),grad=sc.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#11192f');grad.addColorStop(.42,'#29334d');grad.addColorStop(.62,'#76506c');grad.addColorStop(.75,'#ce805e');grad.addColorStop(1,'#343348');sc.fillStyle=grad;sc.fillRect(0,0,1024,512);const skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;textures.push(skyTex);const sky=mesh(new T.SphereGeometry(800,32,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}),0,30,0);

 let photoSky=false, disposed=false;
 const skyTask=new T.TextureLoader().loadAsync(new URL(CONVERGENCE_SKY,import.meta.url).href).then(tex=>{
  if(disposed){tex.dispose();return;}
  tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
  const uv=sky.geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  uv.needsUpdate=true;sky.material.map=tex;sky.material.toneMapped=false;sky.material.needsUpdate=true;
  sky.rotation.y=.72;photoSky=true;
 }).catch(()=>{});
 applyExteriorAtmosphere(T,scene,14,{sky,photo:true});
 sky.userData.noWorldShadow=true;sky.frustumCulled=false;sky.renderOrder=-1000;

 // Ground is a contiguous sculpted mesh with mesa plateaux directly beneath registered walking surfaces.
 const terrain=new T.PlaneGeometry(680,650,compact?160:220,compact?155:210);terrain.rotateX(-Math.PI/2);const pp=terrain.attributes.position,uv=terrain.attributes.uv;
 for(let i=0;i<pp.count;i++){const x=pp.getX(i),z=pp.getZ(i),edge=Math.max(Math.abs(x),Math.abs(z));
  const worked=L.terrainHeight(x,z),mount=ridge14(x,z)*ease(190,245,edge);
  const height=worked+mount;pp.setY(i,height);uv.setXY(i,(x+340)/8,(z+325)/8);}
 terrain.computeVertexNormals();const ground=mesh(terrain,mats.rock,0,0,0);ground.name='Massif / crêtes sèches et ravines';
 // Retaining walls prevent apparent floating slab edges even with the coarse mobile terrain.
 for(const f of [...L.FLOORS.filter(v=>L.GROUNDED.includes(v.id)),...L.TERRACES]){const {x,z,w,d,height:y}=f;box(x,y-2.4,z,w-.12,3.5,d-.12,'concrete');for(const q of [-1,1]){for(let k=-w/2+3;k<w/2-2;k+=5){box(x+k,y-2.8,z+q*(d/2-.15),.38,3.0,.36,'concrete');}for(let k=-d/2+3;k<d/2-2;k+=5){box(x+q*(w/2-.15),y-2.8,z+k,.36,3,.38,'concrete');}}}
 // Planted rock cuts away from the navigable deck; grounded yards use real gravel paving.
 for(const f of L.TERRACES){for(let i=0;i<8;i++){const x=f.x+(rnd()-.5)*f.w,z=f.z+(rnd()-.5)*f.d;if(Math.abs(x-f.x)<4||Math.abs(z-f.z)<4)continue;box(x,f.height+.008,z,.38,.012,.28,'dark');}}

 const mistC=document.createElement('canvas');mistC.width=mistC.height=128;const mc=mistC.getContext('2d'),mg=mc.createRadialGradient(64,64,2,64,64,64);mg.addColorStop(0,'rgba(195,202,224,.58)');mg.addColorStop(1,'rgba(195,202,224,0)');mc.fillStyle=mg;mc.fillRect(0,0,128,128);const mt=new T.CanvasTexture(mistC);textures.push(mt);const mm=new T.SpriteMaterial({map:mt,transparent:true,opacity:.38,depthWrite:false});const mist=[];for(let j=0;j<(compact?18:32);j++){const o=new T.Sprite(mm),x=(rnd()-.5)*430,z=(rnd()-.5)*400,y=-22+rnd()*15;o.position.set(x,y,z);o.scale.set(80+rnd()*45,19+rnd()*10,1);root.add(o);mist.push({o,x,y,z});}
 // Distant surveillance drones; no collision with player path.
 const drones=createPatrolFleet(T,mats,{compact,count:6});drones.forEach(g=>root.add(g));
 const networkControls=new Map();let networkHold=null,pinkCoupled=false,pinkInterrupted=false,radioReady=false,radioSent=false,radioSending=false,evacReached=false;
 let badgeDesk,passageControl,researchScan,archiveCopy,researchHold=false,archiveHold=false;
 for(const it of L.OBJECTIVE_STATIONS){
  if(automaticStage(14,it.id))continue;
  const station=createObjectiveStation(T,root,it,{chapter:14,low:compact});
  markers.set(it.id,{station,r:station.lamp,root:station.root,done:false,active:false});
  if(/^lock-[abc]$/.test(it.id)){
   const device=createAdminDevice(T,root,mats,'network',it,station.root),display=networkDisplays.get(it.id);
   if(display)device.ready.then(ok=>{if(ok)device.mirror(display);});
   networkControls.set(it.id,device);
  }
  if(it.id==='badge')badgeDesk=createM14BadgeDesk(T,root,mats,it,station.root);
  if(it.id==='data-copy')archiveCopy=createAdminDevice(T,root,mats,'archive',it,station.root);
  if(it.id==='lab-scan')researchScan=createAdminDevice(T,root,mats,'research',it,station.root);
  if(it.id==='admin-exit')passageControl=createAdminDevice(T,root,mats,'passage',it,station.root);
 }
 const convergenceDepth=paintConvergenceDepth({box,beam,inst,cyl},{compact});
 let total=0,spatialParts=0;
 for(const [owner,batches]of [[root,batch],[yardFallback,yardBatch]])for(const [key,matrices] of batches){
  const [g,m]=key.split('|'),geoRef=geo[g],mat=mats[m];
  // Fill and glass overdraw go through their original ordering.
  const chunks=(spatialBudget||tightMobileBatches)&&mat&&!mat.transparent?campaignInstanceSectors(matrices,tightMobileBatches?{size:40}:undefined):[matrices];
  if(chunks.length>1)spatialParts+=chunks.length;
  for(const list of chunks){
   const o=new T.InstancedMesh(geoRef,mat,list.length);list.forEach((v,i)=>o.setMatrixAt(i,v));
   o.instanceMatrix.needsUpdate=true;o.receiveShadow=true;o.castShadow=!compact;
   o.computeBoundingSphere();o.updateMatrix();o.matrixAutoUpdate=false;o.name=key;owner.add(o);
   if(owner===root&&mat&&!mat.transparent)o.userData.n14StaticBatch=true;

  }
  total+=matrices.length;
 }
 let blenderResidual=null;const yardBlender=attachM14YardBlender(T,root,L,{compact,fallback:yardFallback});
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,loadHeroTexture,showcase:{x:-100,y:8,z:107}});let liftTarget=44,physicalShaft=null;
 function syncRadio(){radioDesk.setState(radioSent,radioReady,radioSending);briefingDesk.setState(evacReached,radioSent,radioReady);}
 function markDone(id,val=true){const p=markers.get(id);if(p){p.done=val;if(p.station)p.station.setState(val,p.active,{palette:{done:0x74ffb7,active:0x50cfff,idle:0x384c62}});else p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}if(id==='badge')badgeDesk?.setState(val,p?.active);if(id==='badge'||id==='admin-exit'){
   const badge=markers.get('badge')?.done,exit=markers.get('admin-exit');
   dispatchDesk?.setState(exit?.done,false,badge);
   passageControl?.setState(exit?.done,exit?.active,badge);
  }
  if(networkControls.has(id)){
   fibreRoom.setChannel(id.at(-1).toUpperCase(),val);
   const mask=['lock-a','lock-b','lock-c'].reduce((m,key,i)=>m+(markers.get(key)?.done?1<<i:0),0);
   computeDesk.setState(false,false,mask);
  }
  networkControls.get(id)?.setState(val,p?.active,networkHold===id);
  if(id==='data-copy')archiveCopy?.setState(val,p?.active,archiveHold);
  if(id==='lab-scan'){researchPods.setState(val,p?.active||researchHold);researchScan?.setState(val,p?.active,researchHold);wallDisplays.setState(val,researchHold);analysisBench.setState(val,p?.active,researchHold);prepBench.setState(val,p?.active,researchHold);}
  if(id==='lift')liftTarget=val?68:44;if(id==='scan')entrySas.setBypassed(val);
  if(id==='transfer'){radioReady=val;syncRadio();}
  if(id==='upload'){radioSent=val;syncRadio();}
  if(id==='evac'){evacReached=val;syncRadio();}
  // The PINK coupling is a zone objective and has no physical marker.
  if(id==='pink'){pinkCoupled=val;coolantLive=!val;}
  if(id==='disrupt')pinkInterrupted=val;
  if(id==='pink'||id==='disrupt'){
   convergenceMachine.setState(pinkCoupled,pinkInterrupted);
   opticalDesk?.setState(pinkInterrupted,pinkCoupled,false);
   operatorDesk.setState(pinkInterrupted,pinkCoupled,false);
  }}
 return {root,sun,auditArchitecture:()=>auditN14Authored(T,root,L,authoredSpaces,auditRenderedArchitecture),partner,ready:Promise.all([yardBlender.ready,partner.ready,scanMaterials.ready,entrySas.ready,adminDoors.ready,researchDoors.ready,archiveDoors.ready,networkDoors.ready,archiveRacks.ready,researchPods.ready,deskChairs.ready,wallDisplays.ready,labStructure.ready,labBenches.ready,researchScan?.ready,archiveCopy?.ready,...Array.from(networkControls.values(),d=>d.ready),badgeDesk?.ready,dispatchDesk?.ready,passageControl?.ready,opticalDesk?.ready,operatorDesk.ready,radioDesk.ready,briefingDesk.ready,fibreRoom.ready,computeDesk.ready,analysisBench.ready,prepBench.ready,conservationRoom.ready,finalRooms.ready,skyTask]).then(async()=>{blenderResidual=await prepareN14Residual(T,scene,{low:compact});if(blenderResidual&&!blenderResidual.apply())blenderResidual.dispose();physicalShaft=await activatePhysicalShaft(T,root,lift,markers.get('lift')?.root,{floor:mats[m14Surface('core')],concrete:mats.concrete,dark:mats.dark},M14_FLOORS[m14Surface('core')].tile);}),get physicalLift(){return !!physicalShaft;},setPhysicalLift(s){if(s)physicalShaft?.set(s);},liftAudioSource(){if(physicalShaft)return physicalShaft.source();return {x:lift.position.x,y:lift.position.y,z:lift.position.z,moving:Math.abs(liftTarget-lift.position.y)>.06,speed:Math.abs(liftTarget-lift.position.y)*.7};},build(){},setDoor(){},setLine(){},openPortal(){},adapt(){},markDone,setRadioHold(on){if(radioSending===on)return;radioSending=on;syncRadio();},setNetworkHold(id){id=networkControls.has(id)?id:null;if(id===networkHold)return;const previous=networkHold;networkHold=id;for(const key of [previous,id])if(key)markDone(key,markers.get(key)?.done===true);},setArchiveHold(on){if(archiveHold===on)return;archiveHold=on;markDone('data-copy',markers.get('data-copy')?.done===true);},setResearchHold(on){if(researchHold===on)return;researchHold=on;markDone('lab-scan',markers.get('lab-scan')?.done===true);},setResonance(){},setAvailable(ids){for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player){tickObjectiveStations(markers,dt);if(camera)camera.getWorldPosition(sky.position);localAtmosphere.update(t,camera,player,{reduced:!!noMotion?.matches,powered:coolantLive});updateLights(t,player);convergenceMachine.update(dt,!!noMotion?.matches);if(!physicalShaft)lift.position.y+=(liftTarget-lift.position.y)*Math.min(1,dt*.7);for(let i=0;i<drones.length;i++){const a=t*.14+i*Math.PI/3;drones[i].position.set(35+Math.cos(a)*72,80+i*3,-83+Math.sin(a)*63);drones[i].rotation.y=-a;animatePatrolRotors(drones[i],t);}mist.forEach((m,i)=>m.o.position.set(m.x+Math.sin(t*.08+i)*9,m.y,m.z));partner.update(t,dt,camera,{pulse:0});},stats:()=>({physicalShaft:physicalShaft?.stats()??{active:false},blenderResidual:blenderResidual?.report??null,blenderTowerEquipment:yardBlender.stats(),hf:{...photoKit.stats(),skippedRockTexels,scanSets:scanMaterials.stats()},technicalFloor:technical.stats(),lightRefresh:lightRefresh.stats(),entrySas:entrySas.stats(),adminDoors:adminDoors.stats(),researchDoors:researchDoors.stats(),archiveDoors:archiveDoors.stats(),networkDoors:networkDoors.stats(),archiveRacks:archiveRacks.stats(),researchPods:researchPods.stats(),deskChairs:deskChairs.stats(),wallDisplays:wallDisplays.stats(),labStructure:labStructure.stats(),labBenches:labBenches.stats(),researchScan:researchScan?.stats(),archiveCopy:archiveCopy?.stats(),networkControls:Object.fromEntries(Array.from(networkControls,([key,d])=>[key,d.stats()])),badgeDesk:badgeDesk?.stats(),dispatchDesk:dispatchDesk?.stats(),passageControl:passageControl?.stats(),opticalSupervision:opticalDesk?.stats(),supervisionWorkstation:operatorDesk.stats(),aegisRadio:radioDesk.stats(),aegisBriefing:briefingDesk.stats(),fibreRoom:fibreRoom.stats(),computeRoom:computeDesk.stats(),analysisBench:analysisBench.stats(),prepBench:prepBench.stats(),conservationRoom:conservationRoom.stats(),finalRooms:finalRooms.stats(),watchDisplays:watchDisplays.length,spatialParts,serverCables:serverLooms.stats,roomFurniture,localAtmosphere:localAtmosphere.stats(),spireMassing:spireMassing.stats,yardWallFolds,yardShelters:yardShelters.stats,sectorCrowns:sectorCrowns.stats,photoSky,convergenceDepth,mountedSignCount,ceilingFixtureCount,padLights:PAD_LIGHTS.length,floorMaterials:floorBatches.size,objectiveStations:markers.size,floorLoaded,floorFailed,revision:'m14-convergence-chamber-v1',atrium,coreChamber,convergenceMachine:convergenceMachine.stats(),roomsAdded:authoredSpaces.rooms.length,sheltersAdded:authoredSpaces.shelters.length,doorsAdded:authoredSpaces.doors.length,unresolvedSpaces:authoredSpaces.omitted,instances:total,batchCount:batch.size,colliders:L.buildCollisions().length,platforms:L.FLOORS.length,ramps:L.RAMPS.length,props:L.PROPS.length+L.EQUIPMENT.length,grounded:L.GROUNDED.length,terraces:L.TERRACES.length}),dispose(){if(disposed)return;disposed=true;physicalShaft?.dispose();blenderResidual?.dispose();yardBlender.dispose();technical.dispose();serverLooms.dispose();roomFurniture.dispose();dispatchNative.dispose();dispatchDesk?.dispose();opticalNative.dispose();opticalDesk?.dispose();operatorDesk.dispose();for(const b of operatorFallback.children)b.geometry.dispose();operatorFallback.removeFromParent();radioDesk.dispose();for(const b of radioFallback.children)b.geometry.dispose();radioFallback.removeFromParent();briefingDesk.dispose();briefingMap?.dispose();fibreRoom.dispose();computeDesk.dispose();for(const b of computeFallback.children)b.geometry.dispose();computeFallback.removeFromParent();analysisBench.dispose();for(const b of analysisFallback.children)b.geometry.dispose();analysisFallback.removeFromParent();prepBench.dispose();for(const b of prepFallback.children)b.geometry.dispose();prepFallback.removeFromParent();conservationRoom.dispose();finalRooms.dispose();for(const b of briefingFallback.children)b.geometry.dispose();briefingFallback.removeFromParent();passageControl?.dispose();watchGeo.dispose();watchMat.dispose();localAtmosphere.dispose();spireMassing.dispose();sky.geometry.dispose();sky.material.map?.dispose();sky.material.dispose();scanMaterials.dispose();entrySas.dispose();adminDoors.dispose();researchDoors.dispose();archiveDoors.dispose();networkDoors.dispose();archiveRacks.dispose();researchPods.dispose();deskChairs.dispose();wallDisplays.dispose();labStructure.dispose();labBenches.dispose();photoKit.dispose();for(const a of labFallbacks)a.dispose();researchScan?.dispose();archiveCopy?.dispose();for(const d of networkControls.values())d.dispose();badgeDesk?.dispose();sectorCrowns.dispose();yardShelters.dispose();convergenceMachine.dispose();partner.dispose();root.removeFromParent();sun.removeFromParent();}};
}

