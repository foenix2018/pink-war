import {makeThermalVisual} from './m15-thermal-render.js?v=1';
import {auditN15Authored} from './m15-authored-audit.js';
import {createM15PhotoKit} from './m15-hf-materials.js?v=1';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {attachOrigine} from './m15-origine.js?v=103-architecture';
import {createStationR2} from './m15-materials-r2.js';
import {createTechnicalFloorKit,isTechnicalRoom} from './campaign-technical-floor.js?v=1';
import {attachTalus,createTalusPlan,talusMask} from './pw-talus.js?v=1';
import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {snowDrift} from './campaign-massif-sculpt.js?v=cretes-1';
import {createNeriticSurface} from './neritic-surface.js?v=pw-water-2';
import {roomWallPlan,renderM15RoomWalls} from './m15-room-walls.js';
import {buildAlpinePosts,isAlpineWindow} from './m15-alpine-posts.js';
import {OBSERVATION_WALL,observationWindow} from './m15-observation-window.js';
import {ARCHIVE_READING,attachArchiveReading} from './m15-archive-reading.js?v=hf-v1-100-blender';
import {campaignInstanceSectors} from './campaign-render-sectors.js';
import {automaticStage} from './campaign-zone-progression.js';
import {renderFurnitureList} from './m14-room-props.js';
import {planLateRooms} from './m15-m20-room-program.js';
import {createM15Source} from './m15-local-atmosphere.js?v=1';
import {attachM15GlacierDome} from './m15-glacier-observatory.js';
import {attachM15EntryPortals} from './m15-entry-portals.js';
import {isM15ServiceFacade,attachM15ServiceFacades} from './m15-service-facades.js';
import {applyExteriorAtmosphere,gradeExteriorRock,createBeddingGrade,CAMPAIGN_EXTERIORS} from './campaign-exterior-profiles.js?v=1';
import {createC01Facade} from './m15-facade-c01.js?v=ciel';
import {createBlueLab} from './m15-blue-lab.js?v=99-clinical';
import {buildAlpineStation,alpineActualHeight} from './m15-alpine-station.js';
import {Assembly,matrix} from './geo.js';
import {createFamilyMemory} from './m15-family-memory.js?v=99-clinical-archive-v2';
import {mountV103Architecture} from './m15-v103-architecture.js';
import {isV103Opened} from './m15-v103-architecture-spec.js';
import {mountN15Clinical} from './m15-clinical-v102.js?v=102b';
import {createTranscendance} from './m15-transcendance.js?v=99-clinical';
import {PINK_MASSIF_SKY,paintMountainTrailDepth,trailScreeTintPlan} from './m15-mountain-trail-depth.js';
import {mountainRoomDoor,mountainCeiling,trailWayfinding} from './m15-fixed-plaques.js';
import {renderTrailStops} from './m15-trail-shelters.js';
import {M15_DRIVEWAYS,M15_GRAVEL_TILE,M15_ROOM_FLOORS,m15TrailSamples} from './m15-floor-spec.js';
import {auditRenderedArchitecture} from './campaign-architecture-audit.js';
import {spacePlan,renderM15Spaces} from './m15-spaces.js?v=103';
import {galleryPlan,renderGallery} from './m15-gallery.js';
import {facadePlan,renderFacadeBay} from './m15-facades.js';
import {M15_WATER,createCascadeGeometry,poolOutline} from './m15-cascade.js';
import {renderExtractionDetail} from './m15-extraction-detail.js';
import {interiorPlan,renderInteriorBay,resonanceFrame} from './m15-interior.js';
import {loadM15Scans} from './m15-scan-materials.js';
import {m15RockPlan,mountainTint,distantRelief,coniferGeometry,m15WorldCollisions} from './m15-environment.js?v=cretes-1-103';
import {fillWorldRadiance} from './world-material-response.js';
import {createPatrolFleet,animatePatrolRotors} from './patrol-fleet.js';
import {createN16PatrolImpostors as createDistantPatrols} from './n16-patrol-impostors.js';
import {railDetail,pipeDetail,renderInfrastructure} from './infrastructure-detail.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {dressScientific} from './scientific-props.js';
import {dressMechanical} from './mechanical-props.js';
import {dressServiceEquipment,dressServerRack} from './late-service-equipment.js';
import {coverGeometry,coverDetail,facadeTrim} from './late-chapter-architecture.js';
import {createObjectiveStation,tickObjectiveStations} from './physical-objectives.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m15-layout.js?v=103';
import {createIndustrialDoor} from './industrial-door.js';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM15Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false,spatialBudget=false,renderer=null,patrolLOD=false,loadHeroTexture,surfaceBake=null}={}){
 const low=quality==='low',compact=low||(mobile&&quality!=='high'),root=new T.Group();root.name='M15 — Les quatre enfants / massif PINK';scene.add(root);
 scene.background=new T.Color(0x151c33);scene.fog=new T.FogExp2(0x627690,.0029);applyExteriorAtmosphere(T,scene,15);
 const photoKit=createM15PhotoKit(T,{compact});
 const atelier=attachOrigine(T,root,{compact,distanceCull:spatialBudget&&compact}),stationR2=createStationR2(T,scene,{compact});let fallbackKey='';
 const radiance=fillWorldRadiance(T,root,{cool:0xb0ccf4,warm:0xffac78,low:compact});
 const sun=new T.DirectionalLight(0xffe6d0,1.90);sun.position.set(-145,95,-160);scene.add(sun,new T.HemisphereLight(0xb9d7ff,0x3c4656,1.32));
 let seed=213;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mats={},geo={},batch=new Map(),textures=[],markers=new Map(),gens=new Map(),falls=[],fires=[],beacons=[],civil=[];let shieldDome=null,orbA=null,orbB=null,radio=null;
 // Tileable authored surface maps: independent albedo, roughness and tangent-space normal.
 const surfaceSets={};
 function surface(kind){const N=['road','concrete'].includes(kind)?256:compact?512:1024,H=new Float32Array(N*N),R=new Float32Array(N*N),base=new Float32Array(N*N),pi=Math.PI*2;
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
 const baked=surfaceBake?.compact===compact&&surfaceBake?.sets&&surfaceBake?.textures?.length===15?surfaceBake:null;
 if(baked){seed=baked.seed;textures.push(...baked.textures);}
 const concrete=baked?.sets.concrete||surface('concrete'),steel=baked?.sets.steel||surface('steel'),asphalt=baked?.sets.road||surface('road'),rock=baked?.sets.rock||surface('rock'),grate=baked?.sets.grate||surface('grate');
 function mat(n,c,r=.75,m=.1,t=null){return mats[n]=new T.MeshStandardMaterial({color:c,roughness:t?1:r,metalness:m,...(t||{}),normalScale:new T.Vector2(m>.45?.42:n==='rock'?.72:.58,m>.45?.42:n==='rock'?.72:.58)});}
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02,rock);mat('rockDark',0x46525b,.98,.02,rock);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.025,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.025);mat('water',0x265575,.22,.015);mat('ceramic',0xd4e3e7,.66,0);mat('redPaint',0x7d2539,.54,.48,steel);mat('yellowPaint',0xd7a23e,.52,.30,steel);mat('copper',0x89694a,.38,.78,steel);mat('polymer',0x293d4b,.75,.07);mat('snow',0xd8e3ec,.93,0);mat('ice',0x8fb6d0,.24,.12);mat('puddle',0x435365,.18,.015);
 mat('labFloor',0xadc2d0,.86,.025,concrete);mat('archiveFloor',0xb6aaa0,.95,.01,concrete);
 mat('stasisFloor',0x6f879c,.9,.025,concrete);mat('reactorFloor',0x8795a1,.87,.2,steel);
 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.65,roughness:.24,metalness:0,toneMapped:false});
 // Institutional finishes: only the interior faces of documented annexes get these.
 mat('wallEnamel',0xc4d2d7,.72,.035);mat('wallClinical',0xb7d2df,.68,.035);
 mat('wallBlueGrey',0x667f8b,.8,.07);mat('wallFibre',0xb0a38b,.95,.02);
 mat('wallLaminate',0x716352,.87,.02);mat('wallTrim',0x555459,.73,.11);
 mat('wallPanelGraphite',0x445462,.78,.23);mat('wallWorkshop',0x525b60,.68,.51);
 mat('wallCement',0x7d8790,.86,.05);
 gradeExteriorRock(T,15,mats.rock,mats.rockDark,mats.wetRock);
 const geology=createGeologicalSurface(T,15,{compact});textures.push(geology.texture);
 stationR2.bind(mats.rock,'rock',{metalness:0,normal:.98,color:0x9ca5ad});stationR2.bind(mats.rockDark,'rock',{metalness:0,normal:.98,color:0x747c82});geology.bind(mats.wetRock,{wet:true});
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,compact?10:12);geo.rock=new T.IcosahedronGeometry(1,compact?1:2);{const p=geo.rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*12.7+y*8.9+z*5.4)+.09*Math.cos(x*23.2-y*17.1+z*13.7);p.setXYZ(i,x*f,y*f,z*f);}geo.rock.computeVertexNormals();}geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=coniferGeometry(T,{compact});geo.snowBough=coniferGeometry(T,{compact,snow:true});geo.sphere=new T.SphereGeometry(1,12,8);
 const tmp=new T.Object3D();function push(g,m){const key=g+'|'+m+'|'+Math.floor(tmp.position.x/64)+'|'+Math.floor(tmp.position.z/64)+'|'+Math.floor(tmp.position.y/32)+(fallbackKey?'|'+fallbackKey:'');if(!batch.has(key))batch.set(key,[]);tmp.updateMatrix();batch.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>{let g='box';if(['concrete','rock','road','grate','steel','dark'].includes(m)&&Math.max(w,h,d)>5){const bucket=n=>{const k=Math.max(1,Math.round(n/2.5));return k<=4?k:Math.round(k/3)*3;};const W=bucket(w),H=bucket(h),D=bucket(d);g='boxUV-'+W+'-'+H+'-'+D;if(!geo[g]){const b=new T.BoxGeometry(1,1,1),uv=b.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4),u=f<2?D:W,v=f<2?H:f<4?D:H;uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);}geo[g]=b;}}inst(g,m,x,y,z,w,h,d,0,ry,0);};
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);if(fallbackKey){o.userData.m15OwnedGeometry=true;atelier.tag(fallbackKey,o);}return o;}
 // Diegetic signs: distinct faction emblems, condensed readable labels, small technical metadata.

 // Actual signage: painted aluminium face, gasket, housing, fasteners and wall brackets.
 // Preserve authored wording, pose and scale; the common physical sign renderer owns the design.
 function sign(text,x,y,z,w=4,h=1,color='#a7e8ff',opts={}){
  const scope=opts.faction==='ordre'?'ORDRE / SECTEUR 15':opts.faction==='aegis'?'AEGIS / SECTEUR 15':/ORDRE|HELIX|JANUS/i.test(text)?'INFRASTRUCTURE / SECTEUR 15':'VESPER / SECTEUR 15';
  const board=createMapInfoPanel(T,{title:String(text),subtitle:opts.sub||'',sector:scope,width:w,height:h,low:compact,style:'physical',family:opts.family,wear:opts.wear??.58});
  board.position.set(x,y,z);board.rotation.y=opts.yaw||0;root.add(board);board.traverse(o=>{if(o.isMesh&&o.material?.map)textures.push(o.material.map);});return board;
 }

 let mountedSignCount=0,ceilingFixtureCount=0;
 function mounted(p){
  const g=createMapInfoPanel(T,{title:p.title,subtitle:p.sub,sector:'SITE PINK / M15',width:p.w,height:p.h,family:p.family,low:compact,style:'physical',wear:.31});
  g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw||0;root.add(g);mountedSignCount++;
  g.traverse(o=>{const m=o.material;if(!m?.map)return;m.side=T.FrontSide;m.emissiveMap=m.map;m.emissive.setHex(0xffffff);m.emissiveIntensity=.33;textures.push(m.map);});
 }
 const mount=(p)=>box(p.x,p.y,p.z,p.w,p.h,p.d,'steel',p.yaw||0);
 const lightSources=[],lightPool=Array.from({length:compact?3:5},()=>{const l=new T.PointLight(0xffffff,0,20,2);root.add(l);return l;});function light(x,y,z,color,energy=18,range=18){const l={position:new T.Vector3(x,y,z),color,intensity:energy,distance:range};lightSources.push(l);return l;}let lastLight=-10;function updateLights(t,p){if(t-lastLight>.18||t<lastLight){lastLight=t;const x=p?.x??-103,y=(p?.elevation??4)+1.5,z=p?.z??76;const selected=lightSources.map(l=>({l,d:Math.hypot(l.position.x-x,l.position.y-y,l.position.z-z)})).filter(a=>a.d<a.l.distance+12).sort((a,b)=>a.d-b.d).slice(0,lightPool.length);lightPool.forEach((l,i)=>{const a=selected[i]?.l;l.userData.source=a||null;if(a){l.position.copy(a.position);l.color.setHex(a.color);l.distance=a.distance;}});}lightPool.forEach(l=>{l.intensity=l.userData.source?.intensity||0;});}
 function rail(a,b){renderInfrastructure(railDetail(a,b,{compact}),{box,beam});}

 const Y=L.Y,pods=[],water=[],coreParts=[];
 // Physical neon tube, support profile, electrical endcaps and metal clips.
 function tube(a,b,col='pink'){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize();if(A.distanceTo(B)<.35)return;
 beam([a[0],a[1]-.15,a[2]],[b[0],b[1]-.15,b[2]],.13,'dark','cyl');beam(A.clone().addScaledVector(v,.12).toArray(),B.clone().addScaledVector(v,-.12).toArray(),.055,col,'cyl');
 for(const t of [0,.5,1]){const x=A.clone().lerp(B,t);beam(x.clone().addScaledVector(v,-.075).toArray(),x.clone().addScaledVector(v,.075).toArray(),.10,'steel','cyl');}const m=A.clone().lerp(B,.5);light(m.x,m.y,m.z,col==='blue'?0x49cfff:col==='warm'?0xffb56a:0xff278c,22,12);}
 function pipe(a,b,r=.3){renderInfrastructure(pipeDetail(a,b,r,{compact}),{box,beam});}

 // Vertical complex: every playable deck and ramp is built from authoritative layout.
 const glass=new T.MeshPhysicalMaterial({color:0x6eb9db,roughness:.19,metalness:.10,transparent:true,opacity:.30,depthWrite:false,side:T.DoubleSide});
 const ring=(x,y,z,r,t,m='steel',n=64)=>{const o=mesh(new T.TorusGeometry(r,t,6,n),mats[m],x,y,z);o.rotation.x=Math.PI/2;return o;};
 // All exterior walking surfaces are the mountain heightfield itself. No platform meshes.
 // Thin, flush interior floors only, with physical walls, equipment and overhead architecture.
 const technical=createTechnicalFloorKit(T,root,{low:compact});
 for(const r of L.ROOMS){
  if(isTechnicalRoom('15',r.id)){stationR2.floor(technical.add(r.id,r,{y:r.height+.022,details:r.id!=='pods'}),r.id);continue;}
  const k=M15_ROOM_FLOORS[r.id],g=new T.PlaneGeometry(r.w,r.d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r.w/k.tile,uv.getY(i)*r.d/k.tile);
  const o=mesh(g,mats[k.material],r.x,r.height+.018,r.z);o.rotation.x=-Math.PI/2;o.name=r.id+' / dalle intérieure affleurante';
 }

 // Glass-walled offices, labs and data galleries. Doorways remain open.
 for(const r of L.ROOMS){
  const y=r.height;
  if(r.id!=='pods'){
   box(r.x,y+r.h+.18,r.z,r.w+.5,.36,r.d+.5,'dark');
   for(let k=-r.w/2+2;k<r.w/2;k+=5)box(r.x+k,y+r.h-.24,r.z,.23,.35,r.d,'steel');
  }
  const door=mountainRoomDoor(r);mount(door.housing);door.signs.forEach(mounted);
  const ceiling=mountainCeiling(r);ceilingFixtureCount+=ceiling.length;
  for(const c of ceiling){
   box(c.x,c.y,c.z,c.w,c.h,c.d,c.m);
   if(c.m==='blue'||c.m==='warm'){light(c.x,c.y-.23,c.z,c.m==='blue'?0x71d2ff:0xffae6c,29,12);registerCampaignFixture(root,{position:[c.x,c.y,c.z],color:c.m==='blue'?0x71d2ff:0xffae6c,size:[c.w,c.h,c.d],kind:'ceiling'});}
  }
 }
 // Opaque structural walls match the original full-height collision volumes.
 for(const p of [...L.WALLS,...L.ACCESS_JAMBS]){const {x,z,y,w,d,h}=p;box(x,y+h/2,z,w,h,d,'concrete');
  box(x,y+.24,z,w+.035,.38,d+.035,'dark');box(x,y+h-.24,z,w+.04,.28,d+.04,'steel');
 }
 const accessDoor=createIndustrialDoor(T,root,L.ACCESS_DOOR,{low:compact,materials:{steel:mats.steel,dark:mats.dark,paint:mats.yellowPaint}});
 let thermalVisual=null;const thermalReady=makeThermalVisual(T,root).then(v=>thermalVisual=v);
 box(-110,11.96,90,4.74,.61,.54,'steel');
 for(const q of [-1,1])mounted({title:q===1?'SAS B2 / CONTRÔLE ORDRE':'SORTIE DU SAS',sub:'LABORATOIRE PINK',x:-110,y:11.96,z:90+q*.308,yaw:q===1?0:Math.PI,w:3.64,h:.44,family:q===1?'restricted':'escape'});
 const authoredSpaces=spacePlan(),roomPlans=planLateRooms(authoredSpaces,15),dressedIds=new Set(roomPlans.map(f=>f.id));
 const partition=authoredSpaces.walls.find(w=>w.id===OBSERVATION_WALL),bay=observationWindow(partition);
 const observationGlass=new T.MeshPhysicalMaterial({color:0x9ac4d6,roughness:.16,metalness:.05,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide});
 let observationPaneGeometries=[];
 for(const a of bay.bands)box(a.x,a.y,bay.z,a.w,a.h,partition.d,'concrete');
 for(const y of [bay.bottom,bay.top])box(bay.x,y,bay.z,bay.w+.12,.096,.335,'dark');
 for(const x of bay.frameX)box(x,bay.y,bay.z,.080,bay.h,.328,'steel');
 for(const seg of bay.paneWidths){
  const g=new T.PlaneGeometry(seg.w,bay.h-.083);
  observationPaneGeometries.push(g);
  mesh(g,observationGlass,seg.x,bay.y,bay.z).name='PINK / baie d’observation renforcée';
 }
 box(bay.x,bay.bottom-.061,bay.z,bay.w+.16,.073,.40,'steel');
 const nativeOriginalWalls=authoredSpaces.originalWalls||authoredSpaces.walls;
 renderM15Spaces({...authoredSpaces,walls:nativeOriginalWalls.filter(w=>w.id!==OBSERVATION_WALL&&!isAlpineWindow(w)&&!isV103Opened(w.id)),furniture:authoredSpaces.furniture.filter(f=>!dressedIds.has(f.id))},{box,beam,sign,light,compact});
 // Hidden source instances retain the exact preexisting Blender residual's
 // material/geometry counts. They no longer render or collide.
 fallbackKey='v103-hidden-original';
 renderM15Spaces({...authoredSpaces,walls:nativeOriginalWalls.filter(w=>isV103Opened(w.id)),doors:[],furniture:[],rooms:[],shelters:[]},{box,beam,sign,light,compact});
 fallbackKey='';
 const wallFinishes={},panels=roomWallPlan(authoredSpaces.rooms,L.WALLS,authoredSpaces.walls);for(const r of authoredSpaces.rooms){fallbackKey=r.id;Object.assign(wallFinishes,renderM15RoomWalls(panels.filter(f=>f.room===r.id),{box,compact}));}fallbackKey='';
 const alpinePosts=buildAlpinePosts(T,authoredSpaces,{mats,mesh,box,beam,light});
 const renderRooms=list=>renderFurnitureList(T,list,{geo,mats,mesh});
 const roomFurniture=renderRooms(roomPlans.filter(p=>!Object.hasOwn(ARCHIVE_READING,p.id)));
 const archiveReading=attachArchiveReading(T,root,roomPlans,renderRooms,{steelSurface:mats.steel,photoKit,distanceCull:spatialBudget&&compact,...(mobile?{downloadConcurrency:4,fetchTimeout:12000,phaseTimeout:18000}:{})});
 // Suspended lights with separate working and storage colour temperatures.
 for(const p of roomPlans.filter(p=>Object.hasOwn(ARCHIVE_READING,p.id)&&!ARCHIVE_READING[p.id].ceiling)){
  for(const dx of [-.67,.67])beam([p.x+dx,p.y+4.4,p.z],[p.x+dx,p.y+2.95,p.z],.034,'steel','cyl');
  box(p.x,p.y+2.94,p.z,1.72,.13,.255,'dark');
  box(p.x,p.y+2.87,p.z,1.60,.034,.176,'white');
  const storage=p.id.startsWith('archives-suite-1-'),transfer=p.id.startsWith('archives-suite-3-'),labBay=p.room==='lab';
  const dataBay=p.room==='data',technical=p.room==='destruct',podAnnex=p.room==='pods';
  const optics=p.id.startsWith('lab-suite-1-'),clean=p.id.startsWith('lab-suite-2-'),observing=p.id.startsWith('lab-suite-3-');
  light(p.x,p.y+2.79,p.z,podAnnex?0xd4e7ff:technical?0xffe6c6:dataBay?0xc2e4ff:transfer?0xb5e3f5:observing?0xbddeef:clean?0xe7f5fa:optics?0xb7d2ef:labBay?0xdfeeff:storage?0xd4eafa:0xf7dfb3,podAnnex?22:technical?19:dataBay?20:transfer?21:observing?15:optics?18:labBay?25:storage?13:17,5.6);
 }
 // Wall service spine in the chemistry bay: conduits terminate in the mounted panel.
 {const edge=L.ROOMS.find(r=>r.id==='lab'),x=edge.x-edge.w/2+.306,y=edge.height,z=-34.15;
  box(x+.025,y+1.18,z,.052,.40,7.05,'steel');
  box(x+.058,y+1.31,z,.031,.047,6.93,'dark');
  box(x+.061,y+1.065,z,.032,.039,6.93,'dark');
  box(x+.105,y+1.54,z,.195,.634,.960,'dark');
  box(x+.212,y+1.625,z,.025,.278,.724,'steel');
  box(x+.228,y+1.641,z,.015,.202,.637,'polymer');
  for(const [dz,h,key] of [[-.19,.063,'blue'],[.04,.061,'green'],[.237,.038,'warm']])box(x+.238,y+1.639,z+dz,.012,h,.117,key);
  beam([x+.068,y+1.86,z],[x+.068,y+4.4,z],.05,'dark','cyl');
  for(const dh of [2.26,3.10,4.03])box(x+.043,y+dh,z,.129,.054,.096,'steel');
 }
 // Optical room wall services: the panel feeds sockets on a wall raceway.
 {const edge=L.ROOMS.find(r=>r.id==='lab'),x=edge.x-edge.w/2+.306,y=edge.height,z=-9.855;
  box(x+.024,y+.96,z,.049,.26,7.23,'dark');
  box(x+.053,y+1.034,z,.024,.044,7.19,'steel');
  box(x+.090,y+1.27,z,.178,.59,.78,'dark');
  box(x+.182,y+1.292,z,.024,.156,.333,'steel');
  for(const dz of [-.11,0,.11])box(x+.198,y+1.302,z+dz,.012,.030,.044,'blue');
  for(const dz of [-2.95,2.95]){
   box(x+.098,y+.965,z+dz,.123,.22,.262,'steel');
   for(const v of [-.058,.058])box(x+.165,y+.966,z+dz+v,.016,.073,.060,'dark');
  }
  beam([x+.065,y+1.564,z],[x+.065,y+4.4,z],.05,'dark','cyl');
  for(const h of [2.08,3.09,4.01])box(x+.043,y+h,z,.124,.048,.083,'steel');
 }
 // Cleanable service lining fixed into the solid east wall, away from the door.
 {const edge=L.ROOMS.find(r=>r.id==='lab'),x=edge.x+edge.w/2-.304,y=edge.height,z=-34.15;
  box(x-.029,y+2.08,z,.066,2.52,6.80,'dark');
  for(const dz of [-2.26,0,2.26])box(x-.069,y+2.078,z+dz,.032,2.43,2.202,'ceramic');
  box(x-.104,y+2.34,z,.087,.134,6.71,'steel');
  box(x-.15,y+2.34,z,.025,.048,6.64,'dark');
  box(x-.096,y+1.543,z,.110,.481,.649,'dark');
  box(x-.157,y+1.607,z,.021,.185,.411,'steel');
  for(const dz of [-.107,0,.107])box(x-.173,y+1.602,z+dz,.015,.045,.055,'green');
  for(const dz of [-2.82,2.82])box(x-.125,y+2.34,z+dz,.115,.171,.149,'steel');
  beam([x-.104,y+1.79,z],[x-.104,y+4.4,z],.038,'dark','cyl');
 }
 // Archive workroom service rails, fastened to each exterior wall.
 for(const side of [-1,1]){
  const edge=L.ROOMS.find(r=>r.id==='archives'),x=edge.x+side*(edge.w/2-.304),y=edge.height,z=side<0?-112.65:-87.35;
  const px=d=>x-side*d,mat=side<0?'dark':'steel';
  for(const yy of [.88,1.30])box(px(.05),y+yy,z,.104,.085,7.23,mat);
  for(const dz of [-3.45,-1.73,0,1.73,3.45])box(px(.103),y+1.09,z+dz,.052,.553,.080,'steel');
  box(px(.067),y+1.64,z,.134,.457,.65,'dark');
  box(px(.142),y+1.680,z,.022,.137,.323,'steel');
  for(const dz of [-.099,0,.099])box(px(.156),y+1.686,z+dz,.012,.035,.038,side<0?'warm':'blue');
  beam([px(.068),y+1.864,z],[px(.068),y+4.4,z],.05,'dark','cyl');
 }
 // Ceiling trays connect the cabinet tops to a wall riser without crossing headroom.
 for(const i of [0,1]){
  const id='data-suite-'+i,shelf=authoredSpaces.rooms.find(r=>r.id===id);
  const rows=roomPlans.filter(p=>p.id.startsWith(id+'-furn-'));
  const [a,b]=rows.slice().sort((u,v)=>u.z-v.z),edge=L.ROOMS.find(r=>r.id==='data');
  const x=edge.x-edge.w/2+.306,y=shelf.y,z=shelf.z,rx=a.x-.54,top=y+3.46;
  const min=a.z-.39,max=b.z+.39,l=max-min;
  for(const dx of [-.21,.21])box(rx+dx,top,(min+max)/2,.068,.103,l,'steel');
  for(let j=0;j<=12;j++)box(rx,top-.026,min+l*j/12,.474,.045,.059,'steel');
  for(const t of [0,.5,1]){
   const zz=min+l*t;
   for(const dx of [-.18,.18])beam([rx+dx,top,zz],[rx+dx,y+4.40,zz],.025,'dark','cyl');
  }
  for(const row of rows){
   const spec=ARCHIVE_READING[row.id],plugZ=row.z-.15*Math.cos(spec.yaw);
   for(const d of [-.063,.0,.063]){
    beam([row.x+d,y+2.092,plugZ],[row.x+d,y+2.80,plugZ],.024,i?'blue':'dark','cyl');
    beam([row.x+d,y+2.80,plugZ],[rx+d,top+.018,plugZ],.024,i?'blue':'dark','cyl');
    beam([rx+d,top+.018,plugZ],[rx+d,top+.018,z],.024,i?'blue':'dark','cyl');
   }
  }
  box((rx+x)/2,top-.040,z,rx-x+.08,.078,.44,'steel');
  for(const d of [-.075,0,.075])beam([rx,top+.019,z+d],[x+.110,top+.019,z+d],.029,i?'blue':'copper','cyl');
  box(x+.078,y+1.80,z,.146,3.54,.50,'dark');
  for(const zz of [z-.175,z+.175])box(x+.158,y+1.82,zz,.029,3.46,.038,'steel');
  box(x+.175,y+1.64,z,.101,.443,.377,'steel');
  box(x+.237,y+1.705,z,.030,.181,.227,'dark');
  for(const d of [-.057,0,.057])box(x+.257,y+1.702,z+d,.012,.032,.026,i?'blue':'warm');
 }
 // Six small supports tie the storage room's closed cable tray to its ceiling.
 {const edge=L.ROOMS.find(r=>r.id==='data'),x=edge.x+edge.w/2-.304,y=edge.height,z=-112.645;
  const rows=roomPlans.filter(p=>p.id.startsWith('data-suite-2-furn-'));
  const [a,b]=rows.slice().sort((u,v)=>u.z-v.z),rx=a.x+.49,top=y+3.46;
  box(rx,top,(a.z+b.z)/2,.48,.12,b.z-a.z+.7,'steel');
  for(const zz of [a.z,b.z,z])for(const dx of [-.17,.17])beam([rx+dx,top,zz],[rx+dx,y+4.40,zz],.025,'dark','cyl');
  for(const row of rows){
   const plugZ=row.z-.15*Math.cos(ARCHIVE_READING[row.id].yaw);
   for(const d of [-.045,.045]){
    beam([row.x+d,y+2.093,plugZ],[row.x+d,y+2.92,plugZ],.028,'dark','cyl');
    beam([row.x+d,y+2.92,plugZ],[rx+d,top,plugZ],.028,'copper','cyl');
   }
  }
  box((rx+x)/2,top,z,x-rx+.11,.11,.39,'steel');
  box(x-.094,y+1.79,z,.181,3.54,.48,'dark');
  for(const dz of [-.13,.13])box(x-.192,y+1.69,z+dz,.02,.036,.049,'warm');
 }
 // Supervision receives a single diegetic display, not another objective or wall sign.
 const screenCanvas=document.createElement('canvas');screenCanvas.width=576;screenCanvas.height=192;
 const screenCtx=screenCanvas.getContext('2d');
 screenCtx.fillStyle='#06141e';screenCtx.fillRect(0,0,576,192);
 screenCtx.fillStyle='#c2dae8';screenCtx.font='bold 17px sans-serif';screenCtx.fillText('PINK  /  SUPERVISION',18,27);
 screenCtx.strokeStyle='#264b5e';screenCtx.beginPath();screenCtx.moveTo(18,42);screenCtx.lineTo(558,42);screenCtx.stroke();
 const pts=[[72,89],[142,74],[203,110],[120,146],[246,142],[300,86]];
 screenCtx.lineWidth=2;screenCtx.strokeStyle='#5b9ab2';
 for(const [a,b] of [[0,1],[0,3],[1,2],[2,3],[2,4],[2,5],[4,5]]){
  screenCtx.beginPath();screenCtx.moveTo(...pts[a]);screenCtx.lineTo(...pts[b]);screenCtx.stroke();
 }
 pts.forEach(([x,y],i)=>{screenCtx.fillStyle=i===4?'#efb782':'#7ed7e5';screenCtx.fillRect(x-4,y-4,9,9);});
 screenCtx.fillStyle='#c0d0d5';screenCtx.font='13px monospace';
 for(const [i,name] of ['CALCUL','DISTRIBUTION','ARCHIVES','LIAISON'].entries()){
  const y=70+i*26;screenCtx.fillText(name,337,y);screenCtx.fillStyle='#386070';screenCtx.fillRect(468,y-7,83,4);
  screenCtx.fillStyle=i===3?'#dfab65':'#65cad2';screenCtx.fillRect(468,y-7,40+i*8,4);screenCtx.fillStyle='#c0d0d5';
 }
 screenCtx.fillStyle='#8ba3ae';screenCtx.font='10px monospace';screenCtx.fillText('SCHÉMA LOCAL · MODES SERVICE',18,177);
 const supervisionMap=new T.CanvasTexture(screenCanvas);supervisionMap.colorSpace=T.SRGBColorSpace;textures.push(supervisionMap);
 const supervisionMat=new T.MeshBasicMaterial({map:supervisionMap,toneMapped:false});
 const supervisionGeometry=new T.PlaneGeometry(3.21,1.07);
 {const edge=L.ROOMS.find(r=>r.id==='data'),x=edge.x+edge.w/2-.304,y=edge.height,z=-90.59;
  box(x-.061,y+2.14,z,.132,1.24,3.38,'dark');
  for(const dz of [-1.04,1.04])box(x-.016,y+2.124,z+dz,.109,1.41,.117,'steel');
  mesh(supervisionGeometry,supervisionMat,x-.137,y+2.14,z).rotation.y=-Math.PI/2;
  beam([x-.054,y+2.77,z],[x-.054,y+4.4,z],.05,'dark','cyl');
  box(x-.071,y+.965,z,.150,.221,3.54,'steel');
 }
 // Machinery services terminate at the equipment and are braced at ceiling height.
 for(const i of [0,1]){
  const id='destruct-suite-'+i,space=authoredSpaces.rooms.find(r=>r.id===id);
  const a=roomPlans.find(p=>p.id===id+'-furn-0'),b=roomPlans.find(p=>p.id===id+'-furn-1');
  const edge=L.ROOMS.find(r=>r.id==='destruct'),x=edge.x-edge.w/2+.306,y=space.y,z=space.z,top=y+3.46,riserZ=z-1.72;
  if(i===0){
   const aa=[a.x+.62,y+1.201,a.z+.203],bb=[b.x+.193,y+1.176,b.z+.046];
   for(const [j,key] of ['steel','copper'].entries()){
    const k=j*.173,xa=aa[0]-k,xb=bb[0]+k;
    beam([xa,aa[1],aa[2]],[xa,top,aa[2]],.071,key,'cyl');
    beam([xa,top,aa[2]],[xa,top,bb[2]],.071,key,'cyl');
    beam([xa,top,bb[2]],[xb,top,bb[2]],.071,key,'cyl');
    beam([xb,top,bb[2]],[xb,bb[1],bb[2]],.071,key,'cyl');
    for(const zz of [aa[2],z,bb[2]])beam([xa,top,zz],[xa,y+4.40,zz],.031,'dark','cyl');
    box((xa+x)/2,top,riserZ+j*.209,xa-x+.05,.102,.107,key);
   }
   box(x+.103,y+1.76,riserZ,.205,3.52,.83,'dark');
   box(x+.213,y+1.575,riserZ,.027,.29,.51,'steel');
   for(const j of [-.106,0,.106])box(x+.234,y+1.64,riserZ+j,.018,.030,.039,'warm');
  }else{
   const rx=a.x-.35,az=a.z-.23,bz=b.z+.207,lo=Math.min(az,bz),hi=Math.max(az,bz);
   box(rx,top,(lo+hi)/2,.301,.104,hi-lo+.38,'steel');
   for(const zz of [lo,z,hi])for(const dx of [-.12,.12])beam([rx+dx,top,zz],[rx+dx,y+4.40,zz],.026,'dark','cyl');
   for(const [row,zz] of [[a,az],[b,bz]])for(const k of [-.055,.055]){
    beam([row.x+k,y+1.211,zz],[row.x+k,y+2.81,zz],.034,'dark','cyl');
    beam([row.x+k,y+2.81,zz],[rx+k,top,zz],.034,'dark','cyl');
   }
   box((rx+x)/2,top,riserZ,rx-x+.081,.107,.323,'steel');
   box(x+.081,y+1.78,riserZ,.161,3.52,.42,'dark');
   box(x+.187,y+1.44,riserZ,.122,.358,.375,'steel');
   for(const k of [-.075,0,.075])box(x+.254,y+1.46,riserZ+k,.019,.036,.035,'warm');
  }
 }
 // Isolation and maintenance have distinct wall stations, not interchangeable terminals.
 {const edge=L.ROOMS.find(r=>r.id==='destruct'),x=edge.x+edge.w/2-.304,y=edge.height;
  const a=roomPlans.find(p=>p.id==='destruct-suite-2-furn-0');
  const z=a.z+.11,riserZ=-110.19,top=y+3.46;
  for(const d of [-.83,0,.83]){
   beam([a.x+d,y+1.238,z],[a.x+d,y+3.02,z],.042,'dark','cyl');
   beam([a.x+d,y+3.02,z],[a.x+d,top,z+.42],.042,'dark','cyl');
  }
  box((a.x+x)/2,top,z+.42,x-a.x+.91,.127,.352,'steel');
  for(const xx of [a.x,x-.30])for(const dd of [-.13,.13])beam([xx,top,z+.42+dd],[xx,y+4.4,z+.42+dd],.027,'dark','cyl');
  box(x-.104,top,(riserZ+z+.42)/2,.208,.114,Math.abs(z+.42-riserZ)+.28,'steel');
  box(x-.099,y+1.86,riserZ,.197,3.54,.48,'dark');
  box(x-.210,y+1.680,riserZ,.112,.622,.600,'yellowPaint');
  box(x-.270,y+1.729,riserZ,.021,.263,.421,'dark');
  for(const dz of [-.122,0,.122])box(x-.287,y+1.732,riserZ+dz,.014,.055,.041,'warm');
  const stationZ=-90.76;
  box(x-.041,y+1.89,stationZ,.086,1.321,3.64,'dark');
  box(x-.093,y+1.89,stationZ,.020,1.228,3.55,'grate');
  for(const yOff of [1.32,2.44])box(x-.115,y+yOff,stationZ,.097,.083,3.65,'steel');
  for(const dz of [-1.4,-.7,0,.7,1.4]){
   box(x-.122,y+1.92,stationZ+dz,.117,.091,.064,'steel');
   const h=.24+.075*((Math.round((dz+1.4)*10))%4);
   beam([x-.135,y+1.89,stationZ+dz],[x-.155,y+1.89-h,stationZ+dz-.125],.039,'steel','cyl');
   box(x-.155,y+1.89-h,stationZ+dz-.125,.078,.115,.096,'yellowPaint');
  }
  box(x-.135,y+2.60,stationZ,.175,.057,2.86,'white');
  light(x-.26,y+2.47,stationZ,0xe6ecf5,16,5.6);
 }
 // Pendant services distinguish surveillance from recovery without altering the stasis hall.
 for(const side of [-1,1]){
  const i=side<0?0:1,room=L.ROOMS.find(p=>p.id==='pods'),row=roomPlans.find(p=>p.id==='pods-suite-'+i+'-furn-0');
  const wx=room.x+side*(room.w/2-.304),y=room.height,z=row.z;
  const px=d=>wx-side*d,rise=row.x+side*.44;
  box(px(.043),y+1.516,z,.089,1.043,3.98,'dark');
  for(const d of [-1.29,0,1.29])box(px(.099),y+1.517,z+d,.029,.948,1.23,'ceramic');
  box(px(.138),y+1.563,z,.079,.139,3.90,'steel');
  for(const d of [-1.52,-.76,0,.76,1.52])box(px(.186),y+1.562,z+d,.039,.096,.164,'dark');
  box((wx+rise)/2,y+4.33,z,Math.abs(wx-rise)+.14,.167,.291,'steel');
  beam([rise,y+4.33,z],[rise,y+2.48,z],.081,'steel','cyl');
  for(const q of [-1,1])box(rise,y+4.39,z+q*.087,.207,.066,.059,'dark');
  box(rise,y+2.451,z,.244,.134,.211,'dark');
  if(side>0){
   beam([rise,y+2.42,z],[rise-side*.15,y+2.161,z+.42],.060,'steel','cyl');
   box(rise-side*.15,y+2.107,z+.42,.112,.321,.61,'dark');
   box(rise-side*.212,y+2.128,z+.42,.019,.212,.50,'polymer');
   for(const d of [-.143,0,.143])box(rise-side*.225,y+2.15,z+.42+d,.012,.031,.087,'blue');
  }else{
   box(rise-side*.155,y+2.419,z,.315,.112,.446,'dark');
   box(rise-side*.155,y+2.357,z,.241,.021,.365,'white');
   light(rise-side*.18,y+2.29,z,0xe5f2ff,12,4.7);
  }
 }
 // The climate sensor lives on the solid cross wall, not in the access opening.
 {const edge=L.ROOMS.find(r=>r.id==='archives'),x=edge.x-edge.w/2+.31,y=edge.height,z=-87.16;
  box(x+.045,y+1.66,z,.105,.515,.547,'dark');
  box(x+.109,y+1.72,z,.034,.203,.331,'steel');
  box(x+.129,y+1.74,z,.014,.028,.107,'blue');
  for(const dz of [-.115,0,.115])box(x+.103,y+1.513,z+dz,.032,.052,.020,'steel');
  beam([x+.065,y+1.905,z],[x+.065,y+4.4,z],.032,'dark','cyl');
  for(const dy of [2.4,3.38,4.14])box(x+.047,y+dy,z,.105,.037,.081,'steel');
 }
 // Functional equipment, no random objects in the path.
 geo.profiledCover=coverGeometry(T);
 for(const wall of L.WALLS)facadeTrim(box,wall,{compact});
 const exteriorBays=facadePlan();for(const p of exteriorBays){if(!isM15ServiceFacade(p))renderFacadeBay(p,{box,beam,compact});}
 const serviceFacades=attachM15ServiceFacades(T,exteriorBays,{mats,mesh});
 const entryPortals=attachM15EntryPortals(T,root,L.ROOMS,mats);
 // Local ventilation ducts, trays and service labels fixed to existing wall segments.
 for(const p of L.WALLS){
  const along=p.w>p.d,len=along?p.w:p.d,side=p.id.includes('-n')?1:-1,y=p.y+p.h-.85;
  const at=(t,h=0)=>[p.x+(along?t:side*.31),y+h,p.z+(along?side*.31:t)];
  beam(at(-len/2+.35),at(len/2-.35),.14,'steel','box');
  beam(at(-len/2+.35,-.34),at(len/2-.35,-.34),.085,'copper','cyl');
  for(let i=0;i<Math.floor(len/3.5);i++){const t=-len/2+1.5+i*3.5;beam(at(t,-.46),at(t,.22),.08,'dark');}
 }
 const interiorBays=interiorPlan();for(const p of interiorBays)renderInteriorBay(p,{box,beam,sign,light,compact});
 const alpine=buildAlpineStation(T,L.ROOMS,{root,mats,box,beam,compact});
 // Roof exhaust units stay seated on the new folded shells.
 for(const r of L.ROOMS.filter(r=>r.id!=='pods')){
  for(const q of [-1,1]){
   const x=r.x+q*r.w*.29,z=r.z-r.d*.25,y=alpineActualHeight(r,x,z);
   for(const dx of [-.65,.65])box(x+dx,y+.11,z,.16,.22,1.35,'dark');
   cyl(x,y+.48,z,.64,.65,'steel');cyl(x,y+.86,z,.72,.10,'dark');
   ring(x,y+.94,z,.56,.055,'steel',compact?16:28);
   for(let j=0;j<(compact?4:6);j++){const a=j*Math.PI/(compact?4:6);beam([x+.53*Math.cos(a),y+.95,z+.53*Math.sin(a)],[x-.53*Math.cos(a),y+.95,z-.53*Math.sin(a)],.027,'steel','cyl');}
   pipe([x,y+.39,z+.62],[x,y+.39,z+2.3],.22);
  }
 }

 for(const p of L.PROPS){fallbackKey=['gate','cover'].includes(p.material)?p.id.split('-prop-')[0]:'';const {x,y,z,w,d,h,material:k}=p;if(dressMechanical(p,{box,cyl,beam,compact}))continue;if(dressScientific(p,{box,cyl,beam,compact}))continue;
  if(k==='pod'){cyl(x,y+.25,z,1.35,.5,'dark');cyl(x,y+3.02,z,1.25,.45,'steel');mesh(new T.CylinderGeometry(1.12,1.12,2.5,24,1,true),glass,x,y+1.62,z);inst('sphere','blue',x,y+2.15,z,.30,.34,.30);cyl(x,y+1.2,z,.32,1.4,'blue');for(const q of [-1,1]){box(x+q*1.13,y+1.6,z,.14,2.8,.14,'steel');tube([x+q*1.0,y+.6,z+.28],[x+q*1.0,y+2.6,z+.28],'blue');}light(x,y+2,z,0x4accff,16,8);}
  else if(k==='rack'){dressServerRack(p,{box,cyl,beam,compact});}
  else if(k==='gate'){
   // Closed security checkpoint cabinet, physically assembled within authored solid.
   box(x,y+.13,z,w,.26,d,'concrete');
   for(const q of [-1,1]){
    box(x+q*(w/2-.14),y+1.65,z,.28,2.95,d*.94,'steel');
    box(x+q*(w/2-.25),y+1.62,z+d*.44,.10,2.84,.12,'gold');
    box(x+q*w*.36,y+1.40,z+d*.45,.45,.56,.14,'dark');
    box(x+q*w*.36,y+1.51,z+d*.48,.30,.22,.025,'red');
   }
   box(x,y+3.09,z,w,.36,d*.94,'dark');
   box(x,y+1.60,z-d*.32,w*.85,2.65,.18,'dark');
   for(let j=0;j<12;j++){box(x,y+.31+j*.225,z+d*.33,w*.84,.206,.11,'steel');box(x,y+.24+j*.225,z+d*.38,w*.80,.025,.025,'dark');}
   sign('CONTRÔLE ORDRE',x,y+2.92,z+d*.48,w*.65,.30,'#fff',{faction:'ordre',sub:'ACCÈS RESTREINT'});
  }
  else if(k==='cover'){const height=Math.min(h,1.56);inst('profiledCover','concrete',x,y,z,w,height,d);coverDetail(box,x,y,z,w,height,d,{compact});}
  else{for(const q of [-1,1])box(x+q*1.45,y+.48,z,.65,.95,d*.78,'dark');box(x,y+1.02,z,w,.16,d,'steel');box(x,y+1.65,z-.65,w*.63,1.05,.18,'dark');box(x,y+1.65,z-.53,w*.57,.88,.035,'blue');for(let j=0;j<9;j++)box(x-w*.34+j*w*.085,y+1.13,z+.35,.12,.03,.28,'rubber');sign(k==='terminal'?'TERMINAL / ORDRE':'CONTRÔLE INTERNE',x,y+1.68,z-.49,w*.57,.76,'#7cdbff');}
 }

 fallbackKey='';
 // Detailed industrial families with bounded dimensions and physical subcomponents.
 geo.chamfer=new T.BoxGeometry(1,1,1,4,4,4);{const p=geo.chamfer.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)),c=v.clone().clampScalar(-.42,.42),a=v.sub(c).normalize().multiplyScalar(.08).add(c);p.setXYZ(i,a.x,a.y,a.z);}geo.chamfer.computeVertexNormals();}
 const rounded=(x,y,z,w,h,d,m)=>inst('chamfer',m,x,y,z,w,h,d);
 for(const p of L.EQUIPMENT){fallbackKey=p.id.split('-yard')[0]+'-yard';const {x,y,z,w,d,h,material:k}=p;if(dressServiceEquipment(p,{box:rounded,cyl,beam,compact}))continue;if(dressMechanical(p,{box:rounded,cyl,beam,compact}))continue;if(dressScientific(p,{box:rounded,cyl,beam,compact}))continue;const B=(a,b,c,ww,hh,dd,m='steel')=>rounded(x+a,y+b,z+c,ww,hh,dd,m);
  const C=(a,b,c,r,hh,m='steel')=>cyl(x+a,y+b,z+c,r,hh,m);for(const q of [-1,1])for(const v of [-1,1])B(q*w*.36,.12,v*d*.34,.30,.24,.34,'rubber');
  if(k==='coolant'){C(0,1.1,0,.95,1.9,'steel');C(0,.24,0,1.03,.25,'dark');C(0,2.06,0,1.03,.18,'dark');C(0,2.3,0,.27,.30,'steel');for(const q of [-1,1]){C(q*1.28,1.0,0,.19,1.65,'copper');B(q*1.28,1.95,0,.44,.16,.38,'steel');}B(0,1.1,1.0,.85,.43,.10,'dark');B(0,1.1,1.07,.71,.32,.035,'blue');}
  else if(k==='generator'||k==='transformer'){B(0,.82,0,3.05,1.35,2.4,'dark');B(0,1.6,0,2.8,.30,2.2,'steel');for(let i=0;i<9;i++){B(-1.2+i*.30,.85,1.23,.12,1.12,.11,'steel');}for(const q of [-1,1]){C(q*.82,1.97,0,.20,.60,'ceramic');for(let i=0;i<5;i++)C(q*.82,1.74+i*.11,0,.28,.06,'ceramic');C(q*.82,2.27,0,.08,.16,'copper');}B(0,.72,1.29,.61,.34,.07,'yellowPaint');}
  else if(k==='antenna'){C(0,.26,0,1.0,.36,'dark');C(0,1.0,0,.20,1.65,'steel');const dish=mesh(new T.SphereGeometry(1.05,24,12,0,Math.PI*2,0,Math.PI*.36),mats.steel,x,y+1.65,z);dish.rotation.x=Math.PI*.26;dish.scale.set(1, .50,1);for(const q of [-1,1])beam([x+q*.71,y+1.82,z],[x,y+2.28,z+.32],.07,'steel','cyl');B(0,2.27,.32,.24,.24,.29,'dark');}
  else if(k==='barrier'){B(0,.18,0,3.1,.3,1.9,'concrete');for(const q of [-1,1]){B(q*1.22,.81,0,.44,1.22,.46,'steel');B(q*1.22,1.48,0,.31,.12,.31,'warm');}for(let i=0;i<5;i++)B(-1.1+i*.55,.76,0,.50,.24,.16,i%2?'dark':'yellowPaint');}
  else if(k==='utility'){B(0,1.05,0,2.7,1.85,1.65,'dark');B(0,1.06,.84,2.45,1.63,.08,'steel');B(0,1.1,.90,.035,1.60,.04,'dark');for(const q of [-1,1]){B(q*.18,1.05,.95,.06,.25,.05,'rubber');for(let i=0;i<6;i++)B(q*.68,.54+i*.085,.91,.68,.035,.035,'dark');}}
  else{B(0,.83,0,3.05,1.4,2.35,'dark');for(const q of [-1,1]){B(q*1.30,.82,0,.17,1.5,2.4,'steel');B(0,1.29,q*1.19,2.95,.13,.055,'yellowPaint');for(let j=0;j<6;j++)B(-1.1+j*.44,.80,q*1.20,.075,.86,.065,'steel');}B(0,1.53,0,3.05,.16,2.35,'steel');}
 }
 fallbackKey='';
 // Only the data-block exterior exhaust emits; never the family or body rooms.
 const ventRoom=L.ROOMS.find(r=>r.id==='data');
 const ventX=ventRoom.x-ventRoom.w*.29,ventZ=ventRoom.z-ventRoom.d*.25,ventY=alpineActualHeight(ventRoom,ventX,ventZ)+.94;
 // Radiused brim and separate downward weather baffle around the existing grille.
 ring(ventX,ventY-.15,ventZ,.70,.043,'dark',compact?16:28);
 for(const q of [-1,1])box(ventX+q*.53,ventY-.20,ventZ,.10,.27,.15,'steel');
 const localAtmosphere=createM15Source(T,root,[ventX,ventY+.04,ventZ],{compact});
 const reducedAtmosphere=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 // The existing consoles and pods now have visible housings, cable connectors, fasteners and panel seams.
 for(const p of L.PROPS){const {x,y,z,w,d,material:k}=p;
  if(k==='pod'){for(const q of [-1,1]){pipe([x+q*1.32,y+.24,z-.55],[x+q*1.32,y+2.84,z-.55],.085);box(x+q*1.22,y+.48,z+.7,.27,.26,.20,'dark');}for(let i=0;i<8;i++){const a=i*Math.PI/4;box(x+Math.cos(a)*1.06,y+.51,z+Math.sin(a)*1.06,.16,.09,.16,'steel');}}
  else if(k==='rack'){for(const q of [-1,1]){box(x+q*.95,y+3.19,z,1.52,.13,2.35,'steel');for(let i=0;i<4;i++)box(x+q*.95,y+3.28,z-.65+i*.42,1.15,.04,.085,'rubber');for(let i=0;i<6;i++)box(x+q*.95+.48,y+.40+i*.42,z+1.38,.055,.10,.035,'rubber');}}
  else if(k==='desk'||k==='terminal'){rounded(x,y+1.18,z-.57,w*.67,.18,.28,'dark');for(const q of [-1,1]){box(x+q*w*.30,y+1.16,z+.40,.19,.08,.20,'dark');box(x+q*w*.30,y+1.22,z+.40,.12,.045,.13,'green');}pipe([x+w*.32,y+.14,z-.9],[x+w*.32,y+1.0,z-.9],.045);}
 }

 // Four individually identified caissons with physical support, valves, glazing and symbolic holograms.
 const archivePods=L.PODS.slice(0,2);
 const glacierDome=attachM15GlacierDome(T,root,mats,{compact});
 const blueLab=createBlueLab(T,{root,light,concrete:mats.concrete,floor:mats.steel,compact});
 const machine=createTranscendance(T,{root,pods:archivePods,compact}),children=new Map(blueLab.states),holographs=[];
 for(const p of archivePods){const {x,y,z}=p;
  const {container:shell,doors,indicatorMat,color}=machine.states.get(p.id);
  // One merged, pose-calibrated volume per scanned silhouette.
  const holoMat=new T.MeshBasicMaterial({color,transparent:true,opacity:.49,depthWrite:false,toneMapped:false});
  const figureParts=new Assembly();
  const figure=new T.Group();figure.position.set(x,y+.93,z+.57);figure.rotation.x=-.36;root.add(figure);
  const body=(xx,yy,zz,w,h,d)=>figureParts.add(geo.sphere,holoMat,matrix([xx,yy,zz],[0,0,0],[w,h,d]),false);
  const link=(a,b,r1,r2)=>figureParts.limb(holoMat,a,b,r1,r2,false);
  const scale=[1,.94,.86,.80][Number(p.id.slice(-1))];figure.scale.setScalar(scale);
  body(0,2.45,0,.27,.34,.25);link([0,2.02,0],[0,2.25,0],.14,.12);
  body(0,1.77,0,.37,.45,.21);body(0,1.17,0,.29,.26,.20);
  link([0,1.22,0],[0,1.64,0],.25,.28);
  for(const q of [-1,1]){
   link([q*.30,1.99,0],[q*.43,1.58,0],.115,.09);body(q*.43,1.58,0,.095,.095,.095);
   link([q*.43,1.58,0],[q*.48,1.18,.06],.09,.065);body(q*.48,1.12,.06,.085,.12,.065);
   link([q*.16,1.16,0],[q*.19,.68,0],.145,.105);body(q*.19,.67,0,.105,.105,.105);
   link([q*.19,.67,0],[q*.19,.19,.025],.105,.075);body(q*.19,.13,.10,.10,.075,.17);
  }
  figureParts.build(figure);for(const q of figureParts.items)q.geometry.dispose();holographs.push({material:holoMat,meshes:figureParts.meshes});
  box(x,y+4.54,z-.36,1.94,.37,.31,'steel');
  mounted({title:p.label,sub:'PHASE ENFANTS',x,y:y+4.54,z:z-.198,w:1.75,h:.29,family:'medical'});
  const podLight=light(x,y+3,z,color,16,7);children.set(p.id,{shell,doors,figure,indicatorMat,podLight,color,open:false});
 }
 // Shared upper manifold: all four individual circuits lead to the PINK archive.
 for(const h of [6.48,6.82])pipe([-46,26+h,-118.8],[-28,26+h,-118.8],.14);
 for(const [i,p] of archivePods.entries()){
  box(p.x,32.7,-118.8,.24,.62,.24,'dark');
  box(p.x,32.70,-118.66,1.17,.35,.17,'steel');
  mounted({title:'CIRCUIT 0'+(i+1),sub:'CONSCIENCE',x:p.x,y:32.70,z:-118.538,w:1.04,h:.26,family:'industrial'});
 }
 const px=-25,py=26,pz=-121.7;for(const q of [-1,1])box(px+q*25,py+8,pz,3.5,16,2.8,'dark');
 for(let i=0;i<16;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;beam([px+25*Math.cos(a),py+2+19*Math.sin(a),pz],[px+25*Math.cos(b),py+2+19*Math.sin(b),pz],.85,'dark');beam([px+23.9*Math.cos(a),py+2+18*Math.sin(a),pz+.55],[px+23.9*Math.cos(b),py+2+18*Math.sin(b),pz+.55],.085,'pink','cyl');}
 // The project sign is supported by a real crossbeam; animated status lights are attached to the arch.
 beam([px-21,py+13.6,pz],[px+21,py+13.6,pz],.35,'steel');
 box(px,py+13.6,pz+.24,6.51,.94,.46,'dark');
 mounted({title:'PROJET PINK',sub:'ARCHIVES DE CONSCIENCE',x:px,y:py+13.6,z:pz+.507,w:6.25,h:.73,family:'occupation'});
 const syncMaterial=mats.pink.clone(),syncNodes=[];
 for(let i=0;i<12;i++){
  const a=.27+(Math.PI-.54)*i/11,x=px+23.9*Math.cos(a),y=py+2+18*Math.sin(a);
  box(x,y,pz+.53,.30,.30,.22,'dark');
  const o=mesh(new T.SphereGeometry(.10,8,6),syncMaterial.clone(),x,y,pz+.70);syncNodes.push(o);
 }
 const syncLight=light(px,py+5,-104,0xff75b9,0,20);

 const rx=125,ry=26,rz=-112;const reactor=new T.Group();reactor.position.set(rx,ry,rz);root.add(reactor);
 cyl(rx,ry+.5,rz,3.4,1,'dark');cyl(rx,ry+9.2,rz,3.1,.65,'steel');for(let j=0;j<8;j++){let a=j*Math.PI/4,xx=rx+3*Math.cos(a),zz=rz+3*Math.sin(a);box(xx,ry+4.9,zz,.38,8.4,.38,'steel');tube([xx,ry+1.1,zz],[xx,ry+8.5,zz],'red');}for(const q of [-1,1]){
  const x=rx+q*3.6;
  pipe([x,ry+.55,rz],[x,ry+8.8,rz],.20);
  pipe([x,ry+8.8,rz],[rx+q*1.65,ry+8.8,rz],.20);
  box(x,ry+1.30,rz+.95,.68,1.5,.58,'dark');
  box(x,ry+1.75,rz+1.27,.45,.34,.06,'warm');
  for(let j=0;j<4;j++)box(x,ry+.73+j*.13,rz+1.27,.38,.04,.055,'steel');
 }
 box(rx,ry+1.32,rz+3.12,3.24,.62,.55,'steel');
 for(const q of [-1,1])beam([rx+q*2.12,ry+1.30,rz+2.12],[rx+q*1.29,ry+1.32,rz+3.18],.16,'dark');
 mounted({title:'DANGER / RÉACTEUR',sub:'EFFACEMENT DU PROGRAMME',x:rx,y:ry+1.32,z:rz+3.433,w:3.04,h:.45,family:'hazard'});
 const nucleus=new T.Group(),fallbackNucleus=new T.Mesh(new T.IcosahedronGeometry(1.8,2),mats.red);nucleus.add(fallbackNucleus);nucleus.position.y=5;reactor.add(nucleus);const reactorLight=light(rx,ry+5,rz,0xff4b45,22,10);
 const c01Facade=createC01Facade(T,{root,light,grade_metal:mats.steel,groundAt:L.groundSample,sign,compact});
 // AEGIS landing pad and engineered VTOL with distinct fuselage, wings, rotors and skid assemblies.
 // AEGIS landing-zone hardware: discrete protected edge lights, not a mission ring.
 for(const q of [-1,1])for(const u of [-10,-5,0,5,10]){
  box(125+u,8.065,79+q*11.8,.34,.13,.26,'dark');box(125+u,8.147,79+q*11.8,.18,.035,.14,'warm');
  box(125+q*11.8,8.065,79+u,.26,.13,.34,'dark');box(125+q*11.8,8.147,79+u,.14,.035,.18,'warm');
 }for(const q of [-1,1])box(125+q*2,8.03,79,.35,.05,4,'white');box(125,8.03,79,4,.05,.35,'white');
 const ax=139,az=91;const hull=(pts,y,depth,m)=>{const sh=new T.Shape();pts.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();const o=mesh(new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelThickness:.09,bevelSize:.12,bevelSegments:2}),mats[m],ax,y,az);o.rotation.x=-Math.PI/2;};
 hull([[-1.5,-4],[-2,1],[-1,4],[1,4],[2,1],[1.5,-4]],8.8,1.2,'dark');inst('sphere','glass',ax,10.1,az+1.9,1.25,.55,1.55);
 for(const q of [-1,1]){hull([[q*1,-2],[q*6,-2.5],[q*6,0],[q*2,2]],9.1,.30,'steel');cyl(ax+q*4.8,9.55,az-.5,1.22,.65,'dark');cyl(ax+q*4.8,9.91,az-.5,.96,.12,'steel');for(let j=0;j<6;j++){const a=j*Math.PI/3;box(ax+q*4.8+Math.cos(a)*.48,10.01,az-.5+Math.sin(a)*.48,.15,.06,.64,'dark',a);}beam([ax+q*1.1,9,az-2],[ax+q*1.45,8.15,az-2],.18);box(ax+q*1.45,8.10,az,.28,.2,4.8,'rubber');}
  // Aircraft cockpit structure, propulsion guards, rescue access and navigation lights.
 for(const q of [-1,1]){
  ring(ax+q*4.8,10.06,az-.5,1.10,.075,'steel',compact?18:32);
  box(ax+q*4.8,9.20,az-.5,.82,.16,2.4,'dark');
  box(ax+q*5.92,9.50,az-.34,.17,.12,.19,q<0?'red':'green');
  beam([ax+q*1.45,8.25,az+1.7],[ax+q*1.12,9.0,az+1.7],.14,'steel','cyl');
  box(ax+q*1.6,8.68,az+.35,.22,.10,1.7,'rubber');
 }
 renderExtractionDetail({x:ax,y:8,z:az},{box,beam});
 sign('AEGIS',ax,9.85,az+3.8,1.9,.45,'#9edcff',{faction:'aegis',sub:'EXTRACTION'});
 for(const q of [-1,1]){sign('SECOURS / AEGIS',ax+q*2.06,9.88,az-.35,1.18,.27,'#fff',{yaw:q*Math.PI/2,faction:'aegis',wear:.18});}
 // The service apron has a physical windsock mast and paired lighting fixtures.
 const windX=150,windZ=98,windY=L.groundSample(windX,windZ);
 cyl(windX,windY+1.65,windZ,.09,3.3,'steel');box(windX,windY+.08,windZ,.38,.16,.38,'concrete');
 const windSock=new T.Group();windSock.position.set(windX,windY+3.18,windZ);root.add(windSock);
 for(let i=0;i<5;i++){const radius=.32-i*.045,g=new T.CylinderGeometry(radius-.045,radius,.25,compact?8:12,1,true),o=new T.Mesh(g,mats[i%2?'white':'redPaint']);o.rotation.z=-Math.PI/2;o.position.x=.125+i*.25;windSock.add(o);}
 for(const q of [-1,1]){const x=q<0?106:149,z=102,y=L.groundSample(x,z);cyl(x,y+1.45,z,.08,2.9,'steel');box(x,y+.10,z,.42,.20,.42,'concrete');box(x,y+2.90,z,.42,.17,.35,'dark');box(x,y+2.84,z,.30,.055,.27,'warm');light(x,y+2.8,z,0xffd5a5,18,14);}

 // AEGIS recovery point: anchored sign in service apron, not a plate below ground.
 const sx=145,sz=104.2,sy=L.groundSample(sx,sz);
 for(const q of [-1,1]){box(sx+q*1.39,sy+1.13,sz,.17,2.26,.17,'steel');box(sx+q*1.39,sy+.06,sz,.42,.12,.42,'dark');}
 box(sx,sy+1.96,sz,3.20,.60,.23,'steel');
 for(const q of [-1,1])mounted({title:'AEGIS / EXTRACTION',sub:'AIRE DE SERVICE',x:sx,y:sy+1.96,z:sz+q*.153,yaw:q===1?0:Math.PI,w:2.98,h:.43,family:'aegis'});
 // Mountain silhouettes and atmospheric sunset: soft haze rather than overtexturing.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;const sc=skyCanvas.getContext('2d'),grad=sc.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#11192f');grad.addColorStop(.42,'#29334d');grad.addColorStop(.62,'#76506c');grad.addColorStop(.75,'#ce805e');grad.addColorStop(1,'#343348');sc.fillStyle=grad;sc.fillRect(0,0,1024,512);const skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;textures.push(skyTex);const sky=mesh(new T.SphereGeometry(800,32,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}),0,30,0);

 let photoSky=false, disposed=false;
 const c01SkyTint=new T.Color(0x9f809b),clearSkyTint=new T.Color(CAMPAIGN_EXTERIORS[15].dome);
 const skyTask=new T.TextureLoader().loadAsync(new URL('./assets/m15-origine/massif.webp',import.meta.url).href).catch(()=>new T.TextureLoader().loadAsync(new URL(PINK_MASSIF_SKY,import.meta.url).href)).then(tex=>{
  if(disposed){tex.dispose();return;}
  tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
  const uv=sky.geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  uv.needsUpdate=true;sky.material.map=tex;sky.material.toneMapped=false;sky.material.needsUpdate=true;
  sky.rotation.y=-.67;photoSky=true;
 }).catch(()=>{});
 applyExteriorAtmosphere(T,scene,15,{sky,photo:true});
 sky.userData.noWorldShadow=true;sky.frustumCulled=false;sky.renderOrder=-1000;
 // Ground is a contiguous sculpted mesh with mesa plateaux directly beneath registered walking surfaces.
 // The exact central grid is preserved. Snow is part of the rock face, not a second alpha mesh.
 const coords=(m)=>{const a=[];for(let v=190;v<m;){v+=compact?(v<243?10:17):(v<241?7:v<290?9:13);a.push(v);}
 return [...a.slice().reverse().map(v=>-v),...Array.from({length:191},(_,i)=>-190+i*2),...a];};
 const xs=coords(360),zs=coords(352),verts=[],uvs=[],colors=[],indices=[];
 for(const z of zs)for(const x of xs){const y=L.groundSample(x,z)+distantRelief(x,z)*.51;verts.push(x,y,z);uvs.push((x+z*.09)/2.8,(z-y*.54)/2.8);}
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){const a=j*xs.length+i,b=a+xs.length,c=b+1,d=a+1;indices.push(a,b,d,b,c,d);}
 const slopeFans=createTalusPlan(15,{sample:L.groundSample,protect:(x,z)=>L.inside(x,z)||Math.abs(x)>189||Math.abs(z)>189,compact});
 const talus=attachTalus(T,root,geology,slopeFans,{compact}),deposit=new T.Color(0x9b9187);
 const terrain=new T.BufferGeometry();terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3));terrain.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));terrain.setIndex(indices);terrain.computeVertexNormals();
 const screeTint=trailScreeTintPlan({compact}),bedding=createBeddingGrade(T,15),base=new T.Color(),final=new T.Color(),snow=new T.Color(0xdce9f5),normal=terrain.attributes.normal;
 let snowVertices=0;
 for(let i=0;i<normal.count;i++){
  const k=i*3,x=verts[k],y=verts[k+1],z=verts[k+2],ny=Math.max(.005,normal.getY(i)),slope=Math.sqrt(Math.max(0,1-ny*ny))/ny,walk=L.inside(x,z);
  const c=screeTint(x,z,mountainTint(x,z,y,walk,slope),walk);
  base.setRGB(...c.map(v=>Math.max(.09,Math.min(walk?.80:1.12,v*.85))));
  const snowCover=walk?0:snowDrift(x,y,z,ny,{line:62,width:31,seed:1510,minNormal:.22});
  if(snowCover>.32)snowVertices++;
  final.copy(bedding(base,x,y,z,!walk&&slope>.2)).lerp(deposit,talusMask(slopeFans,x,z)*.24).lerp(snow,snowCover*.62);
  colors.push(final.r,final.g,final.b);
 }
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const groundMat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.97,metalness:0});stationR2.bind(groundMat,'rock',{metalness:0,normal:.93});
 const stationAO=new T.TextureLoader().load(new URL('./assets/m15-origine/ombre-sol.png',import.meta.url).href);stationAO.channel=1;stationAO.colorSpace=T.NoColorSpace;textures.push(stationAO);function stationUV(g,m){const p=g.attributes.position,a=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){a[2*i]=(p.getX(i)+195)/390;a[2*i+1]=1-(p.getZ(i)+195)/390;}g.setAttribute('uv1',new T.BufferAttribute(a,2));m.aoMap=stationAO;m.aoMapIntensity=.92;}stationUV(terrain,groundMat);const ground=mesh(terrain,groundMat,0,0,0);ground.name='Massif PINK / roche et névés sculptés';
 // Winding road markings and compacted gravel follow the actual terrain triangles.
 function trail(points,width,mat,tile){
  const pos=[],uv=[],idx=[],ribbon=m15TrailSamples(points,L.groundSample);
  for(const [i,r] of ribbon.entries()){
   for(const q of [-1,1]){
    const x=r.x+q*width*.5*r.nx,z=r.z+q*width*.5*r.nz;
    pos.push(x,L.groundSample(x,z)+.045,z);uv.push(q*width*.5/tile,r.along/tile);
   }
   if(i){const v=i*2;idx.push(v-2,v-1,v,v-1,v+1,v);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  stationUV(g,mat);mat.side=T.DoubleSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;
  const o=mesh(g,mat,0,0,0);o.name='Chemin / sol compacté';
 }

 const routeMat=mats.road.clone();routeMat.color.setHex(0xb4bdc4);routeMat.roughness=.92;routeMat.normalScale.set(.36,.36);
 const trailMat=mats.rock.clone();trailMat.color.setHex(0xb4a79a);trailMat.roughness=.96;
 stationR2.bind(mats.concrete,'concrete',{metalness:0,normal:.66,color:0xe5e8e8});stationR2.bind(mats.wallCement,'concrete',{metalness:0,normal:.66,color:0xc2c5c6});stationR2.bind(mats.dark,'paint',{metalness:.64,normal:.62,color:0x67777d});stationR2.bind(mats.wallWorkshop,'paint',{metalness:.46,normal:.67,color:0xb0bec3});const scanMaterials=loadM15Scans(T,{
  concrete:[mats.archiveFloor],road:[mats.road,routeMat],rust:[mats.rust,mats.paint,mats.redPaint,mats.yellowPaint],
  steel:[mats.steel,mats.reactorFloor],grate:[mats.grate],
  ceramic:[mats.ceramic,mats.labFloor,mats.stasisFloor],
  gravel:[trailMat]
 },{compact});
 for(const r of L.EXPLORATION)trail(r.points,2.7,trailMat,M15_GRAVEL_TILE);
 for(const d of M15_DRIVEWAYS)trail(d.points,d.width,routeMat,2.8);

 // Rock vault over the four-child hall: faceted geological shell, open at the front and at side passages.
 const caveR=30,caveX=-25,caveY=26,caveZ=-111;const caveP=[],caveUV=[],caveI=[],rings=10,sides=28;
 for(let j=0;j<=rings;j++){const z=caveZ-18+j*3.9;for(let i=0;i<=sides;i++){const a=.36+(Math.PI-.72)*i/sides,rough=1+.06*Math.sin(i*2.7+j*1.8)+.035*Math.cos(i*5.1-j*.8),x=caveX+caveR*Math.cos(a)*rough,y=caveY+1+25*Math.sin(a)*rough;caveP.push(x,y,z);caveUV.push(i*.3,j*.5);}}
 for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+sides+1;caveI.push(a,b,a+1,a+1,b,b+1);}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(caveP,3));cg.setAttribute('uv',new T.Float32BufferAttribute(caveUV,2));cg.setIndex(caveI);cg.computeVertexNormals();const cm=new T.MeshStandardMaterial({color:0x8e9298,roughness:.97,side:T.DoubleSide,metalness:0});stationR2.bind(cm,'rock',{metalness:0,normal:.85,color:0xb5b7ba});mesh(cg,cm,0,0,0).name='Voûte rocheuse / chambre PINK';
 // Gallery roof arches: open walkable lanes between concrete portal jambs.
 const galleries=galleryPlan();const galleryRoofs=galleries.map(p=>renderGallery(p,{box,beam,rail,pipe,sign,light,roofPanel:(x,y,z,w,h,d,m,rx)=>inst('box',m,x,y,z,w,h,d,rx),compact}));

 const outcrops=m15RockPlan({compact});
 for(const [i,r] of outcrops.entries()){const v='roc-'+(Math.abs(Math.round(r.x*11+r.z*13))%3)+(compact?'-c':'');geo[v]=geo.rock;inst(v,r.tint,r.x,r.y+r.h*.35,r.z,r.size,r.h,r.size*.78,.10,r.rot,-.15);if(r.snow)inst(v,'snow',r.x,r.y+r.h*.74,r.z,r.size*.72,r.h*.30,r.size*.57,.10,r.rot,-.15);}
 for(const {x,z,y,h} of L.TREES){
  const turn=Math.sin(x*.31+z*.27)*Math.PI,wide=h*(.9+.15*Math.sin(x*.41+z*.12));
  cyl(x,y+h*.34,z,.19,h*.68,'rust');inst('needles','leaf2',x,y+h*.08,z,wide,h*.87,wide,0,turn,0);
  if(!compact||Math.sin(x+z)>.1)inst('snowBough','snow',x,y+h*.08+.055,z,wide*.96,h*.87,wide*.96,0,turn,0);
 }
 // Archive terminals are rendered once at the authoritative collision position below.
 const wc=document.createElement('canvas');wc.width=128;wc.height=256;const wctx=wc.getContext('2d'),wi=wctx.createImageData(128,256);for(let j=0;j<256;j++)for(let i=0;i<128;i++){let k=(j*128+i)*4,v=.5+.26*Math.sin(i*.32+Math.sin(j*.08))+.15*Math.sin(i*.91-j*.09);wi.data[k]=80+v*110;wi.data[k+1]=125+v*120;wi.data[k+2]=170+v*85;wi.data[k+3]=110+v*140;}wctx.putImageData(wi,0,0);const flow=new T.CanvasTexture(wc);flow.wrapS=flow.wrapT=T.RepeatWrapping;flow.repeat.set(2,3);textures.push(flow);const fm=new T.MeshStandardMaterial({map:flow,color:0xb2d6ec,roughness:.27,transparent:true,opacity:.82,side:T.DoubleSide,depthWrite:false});for(const lane of [-1,0,1]){const f=mesh(createCascadeGeometry(T,{compact,lane}),fm,0,0,0);f.name='Cascade / ruissellement sur roche';}
 const poolShape=new T.Shape();poolOutline().forEach(([x,z],i)=>i?poolShape.lineTo(x,-z):poolShape.moveTo(x,-z));poolShape.closePath();
 const neritic=createNeriticSurface(T,{webgpu,low:compact,profile:'stream',color:0x325d6b,shallowColor:0x638d9a,skyColor:0xa8becd,flow:1.04,opacity:.94,shore:{x:M15_WATER.x,z:M15_WATER.z,rx:3.64,rz:2.86},foam:{x:M15_WATER.x,z:M15_WATER.z-1.42,radius:1.51},refraction:false});
 const pool=mesh(new T.ShapeGeometry(poolShape),neritic.material,0,M15_WATER.poolY,0);pool.rotation.x=-Math.PI/2;pool.name='Bassin naturel / ravin';
 // Fine foam streaks where the water enters the basin (no objective markers).
 const foamMat=new T.MeshBasicMaterial({color:0xd9f4f8,transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide});
 const foam=[];for(let i=0;i<(compact?7:13);i++){const o=mesh(new T.PlaneGeometry(.18+(i%3)*.10,.7+(i%5)*.11),foamMat,0,M15_WATER.poolY+.035,0);o.rotation.x=-Math.PI/2;foam.push(o);}


 // Sparse gravel and snow shoulder details, no continuous retaining boxes.
 for(const f of L.TERRACES)for(let i=0;i<(compact?8:16);i++){
  const x=f.x+(rnd()-.5)*f.w,z=f.z+(rnd()-.5)*f.d,r=.08+rnd()*.16;
  if(L.SOLIDS.some(p=>Math.abs(p.x-x)<p.w/2+.4&&Math.abs(p.z-z)<p.d/2+.4))continue;
  inst('rock',i%3?'rock':'rockDark',x,L.groundSample(x,z)+.035,z,r,.07+rnd()*.05,r*.7,0,rnd()*Math.PI,0);
 }
 // Small physical wayfinding plates, installed at trail junctions.
 // Signs face the incoming trail, mounted on the shoulder rather than the walking lane.
 for(const r of L.EXPLORATION){
  const m=trailWayfinding(r,L.groundSample),nx=Math.sin(m.yaw),nz=Math.cos(m.yaw);
  for(const f of m.feet){box(f.x,(f.y+m.y+.12)/2,f.z,.12,Math.max(.5,m.y+.12-f.y),.12,'steel');box(f.x,f.y+.06,f.z,.36,.12,.36,'concrete');}
  box(m.x,m.y,m.z,m.span,.56,.18,'dark',m.yaw);
  mounted({title:r.label,sub:r.id==='supply'?'AEGIS / PISTE LOGISTIQUE':'SITE PINK / ACCÈS LOCAL',x:m.x+nx*.127,y:m.y,z:m.z+nz*.127,yaw:m.yaw,w:2.52,h:.42,family:r.id==='supply'?'aegis':'resistance'});
 }
 // Authored route shoulders are dressed with low gravel clusters, not square blocks.
 for(const r of L.EXPLORATION)for(let k=1;k<r.points.length;k++){
  const a=r.points[k-1],b=r.points[k],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  for(let u=3;u<len-2;u+=compact?6:3.5)for(const q of [-1,1]){
   const x=a[0]+dx*u/len-q*dz/len*(1.8+rnd()*.9),z=a[1]+dz*u/len+q*dx/len*(1.8+rnd()*.9);
   if(L.SOLIDS.some(p=>Math.abs(p.x-x)<p.w/2+.25&&Math.abs(p.z-z)<p.d/2+.25)||L.INTERACTIONS.some(p=>Math.hypot(x-p.x,z-p.z)<3))continue;
   const r=.07+rnd()*.14;inst('rock',q<0?'rock':'rockDark',x,L.groundSample(x,z)+.025,z,r,.05,r*.66,0,rnd()*Math.PI,0);
  }
 }

 const mistC=document.createElement('canvas');mistC.width=mistC.height=128;const mc=mistC.getContext('2d'),mg=mc.createRadialGradient(64,64,2,64,64,64);mg.addColorStop(0,'rgba(195,202,224,.58)');mg.addColorStop(1,'rgba(195,202,224,0)');mc.fillStyle=mg;mc.fillRect(0,0,128,128);const mt=new T.CanvasTexture(mistC);textures.push(mt);const mm=new T.SpriteMaterial({map:mt,transparent:true,opacity:.38,depthWrite:false});const mist=[];for(let j=0;j<(compact?18:32);j++){const o=new T.Sprite(mm),x=(rnd()-.5)*430,z=(rnd()-.5)*400,y=-22+rnd()*15;o.position.set(x,y,z);o.scale.set(80+rnd()*45,19+rnd()*10,1);root.add(o);mist.push({o,x,y,z});}
 // Distant surveillance drones; no collision with player path.
 const drones=createPatrolFleet(T,mats,{compact,count:6});drones.forEach(g=>root.add(g));
 const distantPatrols=createDistantPatrols(T,drones,{renderer,enabled:patrolLOD});
 for(const it of L.OBJECTIVE_STATIONS){if(automaticStage(15,it.id))continue;const station=createObjectiveStation(T,root,it,{chapter:15,low:compact,y:it.y});markers.set(it.id,{station,r:station.lamp,done:false,active:false});}
 const explorationStops=renderTrailStops(T,{ground:L.groundSample,mats,geo,inst,box,beam,sign,cyl,light,compact});
 for(const it of L.EXPLORATION_LOGS){const {x,z}=L.terminalPosition(it);const station=createObjectiveStation(T,root,{...it,x,z,log:true},{chapter:15,low:compact,y:L.groundSample(x,z),archive:true});markers.set(it.id,{station,r:station.lamp,done:false,active:false});}
 const trailDepth=paintMountainTrailDepth({box,beam,inst},{compact});
 let total=0,spatialParts=0;
 for(const [key,matrices] of batch){
  const [g,m]=key.split('|'),geoRef=geo[g],mat=mats[m];
  // Fill and glass overdraw go through their original ordering.
  const chunks=spatialBudget&&mat&&!mat.transparent?campaignInstanceSectors(matrices):[matrices];
  if(chunks.length>1)spatialParts+=chunks.length;
  for(const list of chunks){
   const o=new T.InstancedMesh(geoRef,mat,list.length);list.forEach((v,i)=>o.setMatrixAt(i,v));
   o.instanceMatrix.needsUpdate=true;o.receiveShadow=true;o.castShadow=!compact;
   o.computeBoundingSphere();o.updateMatrix();o.matrixAutoUpdate=false;o.name=key;root.add(o);const tag=key.split('|')[5];if(tag==='v103-hidden-original'){o.visible=false;o.userData.noCeilingCollision=true;}else if(tag)atelier.tag(tag,o);if(g.startsWith('roc-'))atelier.tag(g,o);

  }
  total+=matrices.length;
 }
 atelier.update(L.START);archiveReading.update(L.START);
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,loadHeroTexture,showcase:{x:-110,y:8,z:128}});let purged=false,resonating=false,resonanceAmount=0,truthKnown=false,familyElapsed=null;
 const familyMemory=createFamilyMemory(T,{root,light,compact});
 // Bind to the actual CC0 steel scan after its existing preload completes;
 // share exact Texture objects, no duplicated allocations or new requests.
 const clinicalSurfaceReady=Promise.resolve(scanMaterials.ready).then(()=>{blueLab.applyEquipmentSurface(mats.steel);familyMemory.applyEquipmentSurface(mats.steel);}).catch(()=>{});
 const architectureV103=mountV103Architecture(T,{root,mats,compact,light,surfaceReady:stationR2.ready()});
 const clinicalV102=mountN15Clinical(T,{root,reactor,nucleus,fallbackNucleus,pods:L.PODS,steelSurface:mats.steel,darkSurface:mats.dark,surfaceReady:Promise.all([clinicalSurfaceReady,stationR2.ready()]),compact});
 function markDone(id,val=true){const p=markers.get(id);if(p){p.done=val;if(p.station)p.station.setState(val,p.active,{palette:{done:0x74ffb7,active:0x50cfff,idle:0x384c62}});else p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}if(id==='purge')purged=val;if(id==='truth')truthKnown=val;const pod={'pod-a':'child-0','pod-b':'child-1','pod-c':'child-2','pod-d':'child-3'}[id];if(pod){const v=children.get(pod);if(v){v.open=val;v.figure.visible=v.physical||!val;const status=val&&!v.physical?0x74ffb7:v.color;v.indicatorMat.color.setHex(status);v.indicatorMat.emissive.setHex(status);}}}
 return {root,sun,atelier,auditArchitecture:()=>auditN15Authored(T,root,L,authoredSpaces,roomPlans,archiveReading.stats(),m15WorldCollisions(),auditRenderedArchitecture),partner,ready:Promise.all([stationR2.ready(),partner.ready,clinicalSurfaceReady,skyTask,machine.ready,blueLab.ready,familyMemory.ready,archiveReading.ready,thermalReady,clinicalV102.ready,architectureV103.ready]),thermalEnabled:()=>!!thermalVisual,setThermal:s=>thermalVisual?.set(s),setFamilyProgress(value){familyElapsed=value;},build(){},setDoor(id,open){if(id===L.ACCESS_DOOR.id)accessDoor.update(open?1:0,!open);},setLine(){},openPortal(){},adapt(){},markDone,setResonance(on){resonating=!!on;},setAvailable(ids){for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player){tickObjectiveStations(markers,dt);clinicalV102.update(player);architectureV103.update(player);thermalVisual?.update(t,player);atelier.update(player);archiveReading.update(player);if(camera)camera.getWorldPosition(sky.position);localAtmosphere.update(t,camera,player,{reduced:!!reducedAtmosphere?.matches,powered:!purged&&!resonating});resonanceAmount+=(Number(resonating)-resonanceAmount)*Math.min(1,Math.max(0,dt)*2.1);
 familyMemory.update(dt,resonating,truthKnown,familyElapsed);c01Facade.update(player);
 const frontWeather=player?Math.max(0,Math.min(1,(player.z-74)/27))*Math.max(0,Math.min(1,(91-Math.abs(player.x+110))/18)):0;
 sky.material.color.copy(clearSkyTint).lerp(c01SkyTint,frontWeather);
 const rf=resonanceFrame(t,resonanceAmount);
 syncLight.intensity=rf.pulse*26;
 syncNodes.forEach((o,i)=>{const wave=Math.max(0,1-Math.abs(i/11-rf.travel)*4);o.material.emissiveIntensity=.20+rf.arch*(.9+wave*1.8);});
 for(const v of children.values()){
  for(const {leaf,q} of v.doors)leaf.rotation.y+=(q*(v.open?1.40:0)-leaf.rotation.y)*Math.min(1,Math.max(0,dt)*3.4);
  v.podLight.intensity=v.physical?(v.open?8:12)+rf.pulse*3:v.open?2+rf.pulse*9:18+rf.pulse*7;
 }
 reactorLight.intensity=purged?1.0:22;updateLights(t,player);nucleus.rotation.y=t*.5;nucleus.scale.setScalar(purged?.28:1+.05*Math.sin(t*3));neritic.update(t);flow.offset.y=t*.55;windSock.rotation.y=-.7+.23*Math.sin(t*.6);windSock.rotation.z=.08*Math.sin(t*2);for(let i=0;i<foam.length;i++){const q=(t*.36+i/foam.length)%1;foam[i].position.set(M15_WATER.x+Math.sin(i*5.8)*(.40+q*1.25),M15_WATER.poolY+.04,M15_WATER.z-1.10+q*2.3);foam[i].scale.setScalar(.6+.4*Math.sin(q*Math.PI));}for(let i=0;i<drones.length;i++){const a=t*.14+i*Math.PI/3;drones[i].position.set(-20+Math.cos(a)*112,40+i*3,-65+Math.sin(a)*95);drones[i].rotation.y=-a;animatePatrolRotors(drones[i],t);}distantPatrols.update(camera);mist.forEach((m,i)=>m.o.position.set(m.x+Math.sin(t*.08+i)*9,m.y,m.z));partner.update(t,dt,camera,{pulse:rf.pulse});},stats:()=>({architectureV103:architectureV103.stats(),clinicalV102:clinicalV102.stats(),distantPatrols:distantPatrols.stats(),thermal:thermalVisual?.stats()??{loaded:false},hf:photoKit.stats(),origine:atelier.stats(),materiauxR2:stationR2.stats(),technicalFloor:technical.stats(),talus:talus.stats(),spatialParts,roomFurniture,archiveReading:archiveReading.stats(),alpinePosts:alpinePosts.stats,wallFinishes,localAtmosphere:localAtmosphere.stats(),glacierDome:glacierDome.stats,blueLab:blueLab.stats(),c01Facade:c01Facade.stats(),transcendance:{...machine.stats(),instances:L.PODS.length,archiveInstances:archivePods.length},familyMemory:familyMemory.stats(),photoSky,alpine:{...alpine,snowVertices},trailDepth,mountedSignCount,ceilingFixtureCount,revision:'m15-architecture-v2',explorationStops,rooms:authoredSpaces.rooms.length,doors:authoredSpaces.doors.length,partitions:authoredSpaces.walls.length,furniture:authoredSpaces.furniture.filter(p=>p.kind!=='cover').length,tacticalCover:authoredSpaces.cover.length,shelters:authoredSpaces.shelters.length,galleries:galleries.length,galleryRoofs,entryPortals:entryPortals.stats,serviceFacades:serviceFacades.stats,facadeBays:exteriorBays.length,cascade:'terrain-following',extractionHardware:true,interiorBays:interiorBays.length,resonating,resonanceAmount,outcrops:outcrops.length,scans:scanMaterials.stats(),objectiveStations:L.OBJECTIVE_STATIONS.length,instances:total,batchCount:batch.size,colliders:m15WorldCollisions().length,zones:L.FLOORS.length,platforms:0,exploration:L.EXPLORATION.length,ramps:L.RAMPS.length,props:L.PROPS.length+L.EQUIPMENT.length+L.PODS.length,grounded:L.GROUNDED.length,terraces:L.TERRACES.length}),dispose(){architectureV103.dispose();clinicalV102.dispose();thermalVisual?.dispose();technical.dispose();if(disposed)return;disposed=true;distantPatrols.dispose();atelier.dispose();stationR2.dispose();talus.dispose();neritic.dispose();roomFurniture.dispose();archiveReading.dispose();photoKit.dispose();alpinePosts.dispose();observationPaneGeometries.forEach(g=>g.dispose());observationGlass.dispose();supervisionGeometry.dispose();supervisionMat.dispose();localAtmosphere.dispose();machine.dispose();blueLab.dispose();glacierDome.dispose();serviceFacades.dispose();entryPortals.dispose();c01Facade.dispose();familyMemory.dispose();for(const h of holographs){h.material.dispose();for(const o of h.meshes)o.geometry.dispose();}sky.geometry.dispose();sky.material.dispose();partner.dispose();scanMaterials.dispose();radiance?.dispose();for(const t of new Set(textures))t.dispose();root.removeFromParent();sun.removeFromParent();}};
}

