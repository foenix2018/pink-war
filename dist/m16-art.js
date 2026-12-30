import {V108_COLLIDERS,V108_LIGHTS} from './m16-cour-hangar-v108.js';
import {V107_SECTORS,isV107Window,V107_COLLIDERS,V107_LIGHTS} from './m16-archives-sas-v107.js';
import {V106_MEDICAL_COLLIDERS,V106_MEDICAL_LIGHTS} from './m16-clinique-v106.js';
import {V105_WORKSHOP_COLLIDERS,V105_WORKSHOP_LIGHTS,V105_WORKSHOP_ORIGINAL_CELLS} from './m16-workshop-v105-spec.js';
import {mountN16Architecture} from './m16-architecture-stream.js?v=106-asp-v107-ext-v108';
import {makeMedicalVisual} from './m16-pweis-render.js?v=1';
import {prepareN16Residual} from './m16-residual-authored.js?v=101-108-audit2';
import {auditN16Authored} from './m16-authored-audit.js?v=1';
import {createM16PhotoKit} from './m16-hf-materials.js';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {createTechnicalFloorKit,isTechnicalRoom} from './campaign-technical-floor.js?v=1';
import {directionToSun,mountDaylightBays,planMemoryDaylight} from './campaign-aperture-daylight.js';
import {attachTalus,createTalusPlan,talusMask} from './pw-talus.js?v=1';
import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {alpineSurface} from './m16-massif.js?v=cretes-1';
import {renderM16Evac} from './m16-evac-art.js?v=baie-aegis-1';
import {renderM16EscapeTunnel} from './m16-escape-tunnel-art.js?v=coffrage-1';
import {renderM16Assaut} from './m16-assaut-art.js?v=parvis-1';
import {SECURITY_REMOVED_PROP} from './m16-security-plan.js?v=m16-security-1';
import {renderM16Security} from './m16-security-art.js?v=blender-reader-1';
import {renderM16Maintenance} from './m16-maintenance-art.js?v=m16-maint-2';
import {attachWaterFilms} from './water-films.js?v=pw-water-2';
import {N16_DRAINAGE,drainageOutline} from './m16-drainage-plan.js?v=vent-1';
import {createNeriticSurface} from './neritic-surface.js?v=vent-1';
import {attachCorridorFinish} from './m16-corridor-floor.js?v=coffrage-1';
import {shadowsEnabled} from './shadow-options.js';
import {memoryFullKit} from './m16-memory-full-art.js?v=m16-sans-pancartes-1';
import {medicalKit} from './m16-medical-art.js?v=hf-n16-1';
import {archiveGeometry,dressArchiveRack,buildArchivesConnector} from './m16-archive-link-art.js?v=m16-sans-pancartes-1';
import {renderM16Concept} from './m16-concept-art.js?v=m16-mem-full-1';
import {attachOutdoorRefuges} from './m16-outdoor-refuges.js';
import {attachArchiveReading} from './m15-archive-reading.js';
import {attachFamilyFinishes,M16_FAMILY_MODELS} from './m16-family-finishes.js?v=101';
import {campaignInstanceSectors} from './campaign-render-sectors.js';
import {renderFurnitureList} from './m14-room-props.js';
import {planLateRooms} from './m15-m20-room-program.js';
import {createM16Source,SOURCE_M16} from './m16-local-atmosphere.js?v=1';
import {attachArchiveRockVault,archiveVaultFixtures} from './m16-archive-rock-vault.js';
import {attachM16TechnicalRoofs} from './m16-technical-roofs.js';
import {attachM16CourtyardEaves} from './m16-courtyard-eaves.js';
import {renderM16ServiceRoofs} from './m16-service-roof-plan.js';
import {attachMemoryRoof,memoryGableLintels,memoryRoofPlan} from './m16-gallery-roof.js?v=m16-mem-full-1';
import {applyExteriorAtmosphere,gradeExteriorRock,createBeddingGrade} from './campaign-exterior-profiles.js?v=1';
import {archiveWindow,refugeGateShell} from './m16-refuge-shell.js?v=m16-sans-pancartes-1';
import {detailPinkEntryProp,mountPinkFront} from './m16-pink-entry-finish.js?v=m16-sas-realisme-1';
import {dressSasBastion,attachSasGlints} from './m16-sas-bastion-art.js?v=m16-sas-realisme-1';
import {MEMORY_SKY,paintMemoryDepth} from './m16-memory-depth.js?v=m16-refuge-fenetres-v2-shared-plan-v105-v106-asp-v107-ext-v108';
import {memoryCeiling} from './m16-fixed-plaques.js';
import {APRONS,ROOM_FLOORS,PRIMARY_PATH,SECONDARY_TILE,SECONDARY_WIDTH,m16TrailSamples} from './m16-floor-spec.js?v=m16-evac-1';
import {loadM15Scans} from './m15-scan-materials.js';
import {createVesperSurfaces} from './vesper-surfaces.js';
import {renderSignature} from './m16-signature.js?v=m16-sans-pancartes-1';
import {renderM16Density} from './m16-density.js?v=m16-mem-full-1';
import {auditRenderedArchitecture} from './campaign-architecture-audit.js';
import {renderCampaignSpaces} from './campaign-space-render.js';
import {createPatrolFleet,animatePatrolRotors} from './patrol-fleet.js';
import {batchN16StaticArt,singlePassN16Panes} from './n16-render-optimization.js';
import {tileN16Terrain} from './n16-terrain-tiles.js?v=101';
import {createN16PatrolImpostors} from './n16-patrol-impostors.js';
import {railDetail,pipeDetail,renderInfrastructure} from './infrastructure-detail.js';
import {dressScientific} from './scientific-props.js';
import {dressMechanical} from './mechanical-props.js';
import {createMemoryReaders,MEMORY_READER_CASSETTES,MEMORY_READER_TABLE} from './m16-archive-readers.js';
import {dressServiceEquipment,dressServerRack} from './late-service-equipment.js';
import {coverGeometry,coverDetail,facadeTrim} from './late-chapter-architecture.js';
import {createObjectiveStation,tickObjectiveStations} from './physical-objectives.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m16-layout.js?v=shared-navigation-v106-asp-v107-ext-v108';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM16Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false,compactGeometry=false,spatialBudget=false,renderer=null,loadHeroTexture,onProgress=()=>{}}={}){
 const low=quality==='low',compact=low||compactGeometry||(mobile&&quality!=='high'),root=new T.Group();root.name='M16 — Ce qui reste de nous';scene.add(root);
 scene.background=new T.Color(0x202b3e);scene.fog=new T.FogExp2(0x48566b,.0042);applyExteriorAtmosphere(T,scene,16);
 const sun=new T.DirectionalLight(0x99b9e7,1.4);sun.position.set(-80,110,-75);scene.add(sun,new T.HemisphereLight(0x9bbde5,0x38332d,1.28));
 let seed=213;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mats={},geo={},batch=new Map(),textures=[],markers=new Map(),gens=new Map(),falls=[],fires=[],beacons=[],civil=[];let shieldDome=null,orbA=null,orbB=null,radio=null;
 // Tileable authored surface maps: independent albedo, roughness and tangent-space normal.
 const surfaceSets={};
 function surface(kind){const N=compact?256:512,H=new Float32Array(N*N),R=new Float32Array(N*N),base=new Float32Array(N*N),pi=Math.PI*2;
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
 const concrete=surface('concrete'),steel=surface('steel'),asphalt=surface('road'),rock=surface('rock'),grate=surface('grate');
 function mat(n,c,r=.75,m=.1,t=null){return mats[n]=new T.MeshStandardMaterial({color:c,roughness:t?1:r,metalness:m,...(t||{}),normalScale:new T.Vector2(m>.45?.42:n==='rock'?.72:.58,m>.45?.42:n==='rock'?.72:.58)});}
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02,rock);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.025,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.025);mat('water',0x265575,.22,.015);mat('ceramic',0xd4e3e7,.66,0);mat('redPaint',0x7d2539,.54,.48,steel);mat('yellowPaint',0xd7a23e,.52,.30,steel);mat('copper',0x89694a,.38,.78,steel);mat('polymer',0x293d4b,.75,.07);mat('snow',0xd8e3ec,.93,0);mat('ice',0x8fb6d0,.24,.12);mat('puddle',0x435365,.18,.015);
 // Wool blankets, mattress ticking and book cloth are dielectrics, never painted steel.
 const textile=createVesperSurfaces(T,{low:compact});
 mats.v105Glass=new T.MeshPhysicalMaterial({color:0x79afc4,roughness:.19,metalness:.08,transparent:true,opacity:.30,depthWrite:false,side:T.DoubleSide});
 mat('paperFixture',0xc4bfad,.9,.03);
 mat('maintenanceEnamel',0xb6b8ad,.78,.09);mat('maintenanceNavy',0x486074,.79,.18);mat('maintenanceDeck',0x46525e,.60,.38);mat('maintenanceDeckEdge',0x6a747a,.67,.40);
 mat('securityEnamel',0xa8bec4,.76,.045);mat('securitySlate',0x465b66,.83,.14);
 mat('medicalGlaze',0xd1dad3,.69,.04);mat('medicalIce',0xb7d2d9,.74,.03);mat('medicalSlate',0x567985,.85,.07);mat('medicalAmber',0xa48d63,.82,.02);
 mat('memoryStone',0xc2bbb1,.81,.017,concrete);mat('memoryFibre',0x8e8378,.91,.01);
 mat('memoryLight',0xd3c2a0,.69,.01);mats.memoryLight.emissive.setHex(0xe4c99d);mats.memoryLight.emissiveIntensity=.69;
 mat('archiveAlcove',0xb7b9af,.78,.05);mat('archiveAcoustic',0xa48d75,.95,.01);mat('archiveSage',0x66766d,.76,.12);
 mat('walnut',0x604236,.82,0);
 mat('blanket',0x884a59,.97,0);mat('linen',0xc6beb0,.94,0);mat('bookcloth',0x75463d,.93,0);
 for(const key of ['fabric','blanket','linen','bookcloth'])textile.apply(mats[key],'fabric');
 const metric=(n,color,surface='concrete',metalness=.035)=>{mats[n]=mats[surface].clone();mats[n].color.setHex(color);mats[n].metalness=metalness;return mats[n];};
 const groundMat=metric('mountain',0xffffff,'rock');groundMat.vertexColors=true;
 metric('archiveFloor',0x777071);metric('medicalFloor',0xc2cbca,'ceramic',.015);
 metric('memoryFloor',0x826770);metric('serviceFloor',0x66747c,'steel',.43);
 metric('securityFloor',0x797d80);metric('helipadFloor',0x636e72);
 const asphaltRibbon=metric('asphaltRibbon',0xaeb4bd,'road',.015);
 const gravelRibbon=metric('gravelRibbon',0xb7aaa0,'rock',.015);
 for(const m of [asphaltRibbon,gravelRibbon]){m.polygonOffset=true;m.polygonOffsetFactor=-1;}
 const scanMaterials=loadM15Scans(T,{concrete:[mats.concrete,mats.archiveFloor,mats.memoryFloor,mats.securityFloor,mats.helipadFloor],road:[mats.road,asphaltRibbon],steel:[mats.steel,mats.dark,mats.serviceFloor],grate:[mats.grate],ceramic:[mats.ceramic,mats.medicalFloor],paint:[mats.rust,mats.paint,mats.redPaint,mats.yellowPaint],gravel:[gravelRibbon]},{compact});
 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.65,roughness:.24,metalness:0,toneMapped:false});
 gradeExteriorRock(T,16,mats.rock,mats.rockDark,mats.wetRock);
 const geology=createGeologicalSurface(T,16,{compact});textures.push(geology.texture);
 geology.bind(mats.rock);geology.bind(mats.rockDark);geology.bind(mats.wetRock,{wet:true});geology.bind(groundMat,{strength:.95});
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,compact?10:12);geo.rock=new T.IcosahedronGeometry(1,compact?1:2);{const p=geo.rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*12.7+y*8.9+z*5.4)+.09*Math.cos(x*23.2-y*17.1+z*13.7);p.setXYZ(i,x*f,y*f,z*f);}geo.rock.computeVertexNormals();}geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=new T.ConeGeometry(1,1,7);geo.sphere=new T.SphereGeometry(1,12,8);
 let archTag='';const architectureFallback=new Map();const tmp=new T.Object3D();function push(g,m){const key=g+'|'+m+'|'+Math.floor(tmp.position.x/64)+'|'+Math.floor(tmp.position.z/64)+'|'+Math.floor(tmp.position.y/32)+(archTag?'|'+archTag:'');if(!batch.has(key))batch.set(key,[]);tmp.updateMatrix();batch.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>{let g='box';if(['concrete','rock','road','grate','steel','dark'].includes(m)&&Math.max(w,h,d)>5){const bucket=n=>{const k=Math.max(1,Math.round(n/2.5));return k<=4?k:Math.round(k/3)*3;};const W=bucket(w),H=bucket(h),D=bucket(d);g='boxUV-'+W+'-'+H+'-'+D;if(!geo[g]){const b=new T.BoxGeometry(1,1,1),uv=b.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4),u=f<2?D:W,v=f<2?H:f<4?D:H;uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);}geo[g]=b;}}inst(g,m,x,y,z,w,h,d,0,ry,0);};
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}
 // N16 uses architecture, in-world fixtures and the HUD to orient the player.
 // Suppress freestanding/mounted wayfinding without changing labels or console state.
 const sign=()=>null,mounted=sign,mountedSignCount=0;
 let ceilingFixtureCount=0;

 const lightSources=[],lightPool=Array.from({length:compact?3:5},()=>{const l=new T.PointLight(0xffffff,0,20,2);root.add(l);return l;});function light(x,y,z,color,energy=18,range=18){const l={position:new T.Vector3(x,y,z),color,intensity:energy,distance:range};if(archTag!=='v105-reference-maintenance')lightSources.push(l);return l;}let lastLight=-10;function updateLights(t,p){if(t-lastLight>.18||t<lastLight){lastLight=t;const x=p?.x??-103,y=(p?.elevation??4)+1.5,z=p?.z??76;const selected=lightSources.map(l=>({l,d:Math.hypot(l.position.x-x,l.position.y-y,l.position.z-z)})).filter(a=>a.d<a.l.distance+12).sort((a,b)=>(a.d-(a.l.localPriority||0))-(b.d-(b.l.localPriority||0))).slice(0,lightPool.length);lightPool.forEach((l,i)=>{const a=selected[i]?.l;l.userData.source=a||null;if(a){l.position.copy(a.position);l.color.setHex(a.color);l.distance=a.distance;}});}lightPool.forEach(l=>{l.intensity=l.userData.source?.intensity||0;});}
 function rail(a,b){renderInfrastructure(railDetail(a,b,{compact}),{box,beam});}

 const Y=L.Y,pods=[],water=[],coreParts=[];
 // Physical neon tube, support profile, electrical endcaps and metal clips.
 function tube(a,b,col='pink'){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A).normalize();if(A.distanceTo(B)<.35)return;
 beam([a[0],a[1]-.15,a[2]],[b[0],b[1]-.15,b[2]],.13,'dark','cyl');beam(A.clone().addScaledVector(v,.12).toArray(),B.clone().addScaledVector(v,-.12).toArray(),.055,col,'cyl');
 for(const t of [0,.5,1]){const x=A.clone().lerp(B,t);beam(x.clone().addScaledVector(v,-.075).toArray(),x.clone().addScaledVector(v,.075).toArray(),.10,'steel','cyl');}const m=A.clone().lerp(B,.5);light(m.x,m.y,m.z,col==='blue'?0x49cfff:col==='warm'?0xffb56a:0xff278c,22,12);}
 function pipe(a,b,r=.3){renderInfrastructure(pipeDetail(a,b,r,{compact}),{box,beam});}

 // Vertical complex: every playable deck and ramp is built from authoritative layout.
 const photoKit=createM16PhotoKit(T,{compact});
 const medical=medicalKit(T,{root,mats,geo,inst,box,beam,light,mesh,sign,compact,photoKit});
 const memoryGallery=memoryFullKit(T,{root,mats,geo,inst,box,beam,light,mesh,sign,compact});
 const glass=new T.MeshPhysicalMaterial({color:0x6eb9db,roughness:.19,metalness:.10,transparent:true,opacity:.30,depthWrite:false,side:T.DoubleSide});
 const ring=(x,y,z,r,t,m='steel',n=64)=>{const o=mesh(new T.TorusGeometry(r,t,6,n),mats[m],x,y,z);o.rotation.x=Math.PI/2;return o;};
 // All exterior walking surfaces are the mountain heightfield itself. No platform meshes.
 // Thin, flush interior floors only, with physical walls, equipment and overhead architecture.
 const technical=createTechnicalFloorKit(T,root,{low:compact});
 function face(r,profile){
  const g=new T.PlaneGeometry(r.w,r.d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r.w/profile.tile,uv.getY(i)*r.d/profile.tile);
  const o=mesh(g,mats[profile.material],r.x,r.height+.047,r.z);o.rotation.x=-Math.PI/2;o.name=r.id+' / sol affleurant';
 }
 for(const r of L.ROOMS)if(r.id!=='medical'&&r.id!=='memory'){
  if(isTechnicalRoom('16',r.id))technical.add(r.id,r,{y:r.height+.048,details:r.id!=='security'});
  else face(r,ROOM_FLOORS[r.id]);
 }
 for(const r of [...L.FLOORS,...L.TERRACES])if(APRONS[r.id])face(r,APRONS[r.id]);
 const archiveVault=attachArchiveRockVault(T,L.ROOMS.find(r=>r.id==='archives'),root,mats,{compact});
 const memoryRoom=L.ROOMS.find(r=>r.id==='memory');
 const memoryRoof=attachMemoryRoof(T,memoryRoom,{mats,beam,mesh,compact,northGlazed:true});
 const memorySun=directionToSun(sun);
 const daylight=mountDaylightBays(T,root,planMemoryDaylight(memoryRoom,memoryRoofPlan,memorySun,L.buildCollisions().filter(o=>o.kind!=='toiture des mémoires')),{low:compact,sunDirection:memorySun,dustStrength:.060,groundStrength:.71,name:'M16 · lumière dans la salle des mémoires',radius:26,maxActive:compact?2:3});
 for(const c of memoryGableLintels(memoryRoom))if(c.z!==-18)box(c.x,c.y+c.height/2,c.z,2*c.hx,c.height,2*c.hz,'concrete');
 // Glass-walled offices, labs and data galleries. Doorways remain open.
 for(const r of L.ROOMS){
  const y=r.height;
  if(r.id!=='memory'){
   box(r.x,y+r.h+.18,r.z,r.w+.5,.36,r.d+.5,'dark');
   if(r.id!=='archives')for(let k=-r.w/2+2;k<r.w/2;k+=5)box(r.x+k,y+r.h-.24,r.z,.23,.35,r.d,'steel');
  }
  const ceiling=r.id==='archives'?archiveVaultFixtures(r,memoryCeiling(r)):memoryCeiling(r);ceilingFixtureCount+=ceiling.length;
  for(const c of ceiling){
   box(c.x,c.y,c.z,c.w,c.h,c.d,c.m);
   if(c.m==='blue'||c.m==='warm'){light(c.x,c.y-.23,c.z,c.m==='blue'?0x71d2ff:0xffae6c,29,12);registerCampaignFixture(root,{position:[c.x,c.y,c.z],color:c.m==='blue'?0x71d2ff:0xffae6c,size:[c.w,c.h,c.d],kind:'ceiling'});}
  }
 }
 // Render actual solid walls rather than near-invisible glass shells.
 const windowGlass=new T.MeshPhysicalMaterial({color:0x91c3cd,roughness:.24,metalness:.08,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
 let archiveWindows=0;
 for(const p of L.WALLS){
  const {x,z,y,w,d,h}=p;
  if(medical.wall(p)||memoryGallery.windowWall(p))continue;
  if(archiveWindow(T,p,{mesh,box,beam,mats,windowGlass,light}))archiveWindows++;
  else box(x,y+h/2,z,w,h,d,'concrete');
  box(x,y+.24,z,w+.035,.38,d+.035,'dark');box(x,y+h-.24,z,w+.04,.28,d+.04,'steel');
 }
 // Functional equipment, no random objects in the path.
 geo.profiledCover=coverGeometry(T);
 for(const wall of L.WALLS)if(!wall.id.startsWith('medical-')&&!/^memory-n-1/.test(wall.id))facadeTrim(box,wall,{compact});
 const authoredSpaces=L.chapterSpaces(),roomPlans=planLateRooms(authoredSpaces,16),dressedIds=new Set(roomPlans.map(f=>f.id));
 renderCampaignSpaces({...authoredSpaces,walls:authoredSpaces.walls.filter(w=>!isV107Window(w)),furniture:authoredSpaces.furniture.filter(f=>!dressedIds.has(f.id))},{box,beam,sign,light,compact,floors:L.FLOORS});
 const roomFurniture=renderFurnitureList(T,roomPlans.filter(p=>!Object.hasOwn(M16_FAMILY_MODELS,p.id)),{geo,mats,mesh});
 const disposeArchiveGeometry=archiveGeometry(T,{geo,mats});
 const familyModels=attachArchiveReading(T,root,roomPlans,p=>renderFurnitureList(T,p,{geo,mats,mesh}),{catalog:M16_FAMILY_MODELS,steelSurface:mats.steel,fetchTimeout:18000,downloadConcurrency:mobile&&compactGeometry?4:0,phaseTimeout:18000});
 const outdoorRefuges=attachOutdoorRefuges(T,authoredSpaces,{mats,box,beam,mesh,light,compact});
 const serviceRoofs=renderM16ServiceRoofs(T,root,mats,authoredSpaces);
 const technicalRoofs=attachM16TechnicalRoofs(T,root,L.ROOMS,mats);
 const courtyardEaves=attachM16CourtyardEaves(T,L.WALLS,L.ROOMS,{mats,mesh,beam});
 const density=L.densityPlan();
 // Stylized in-world archival prints, not photographs of real persons. One shared texture per motif.
 const photoMaps=[];
 function archivePhoto(pos,w,d,index,rot){if(!photoMaps[index]){const c=document.createElement('canvas');c.width=128;c.height=160;const g=c.getContext('2d');g.fillStyle='#d9c7a6';g.fillRect(0,0,128,160);g.fillStyle='#9b8872';g.fillRect(8,8,112,125);g.fillStyle='#62584b';g.beginPath();g.moveTo(8,101);g.lineTo(39,44);g.lineTo(62,77);g.lineTo(87,34);g.lineTo(120,100);g.lineTo(120,132);g.lineTo(8,132);g.fill();g.fillStyle='#3b3028';for(let j=0;j<4;j++){const x=28+j*23,h=j<2?32:22;g.beginPath();g.arc(x,106-h,5,0,Math.PI*2);g.fill();g.fillRect(x-4,112-h,8,h-8);}g.fillStyle='#5e4439';g.font='10px sans-serif';g.fillText('PINK / '+(index+1),12,149);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);photoMaps[index]=new T.MeshBasicMaterial({map:t});}
 const o=mesh(new T.PlaneGeometry(w,d),photoMaps[index],...pos);o.rotation.x=-Math.PI/2;if(rot)o.rotation.z=Math.PI/2;}
 for(const p of density.islands){if(p.sector==='medical'||V107_SECTORS.has(p.sector))continue;archTag=p.sector==='maintenance'?'v105-reference-maintenance':p.sector;renderM16Density({islands:[p]},{box:(x,y,z,w,h,d,m)=>box(x,y,z,w,h,d,m),beam,sign,light,tube,photo:archivePhoto,sphere:(x,y,z,w,h,d,m)=>inst('sphere',m,x,y,z,w,h,d)});}archTag='';
 // The former nine density shapes remain hidden only as authored reference
 // for the original residual model. Emergency fallback shows the true new
 // structural bodies and colliders, never the outdated furniture.
 archTag='maintenance-v105-fallback';for(const c of [...V105_WORKSHOP_COLLIDERS,...V105_WORKSHOP_ORIGINAL_CELLS])box(c.x,c.y+c.height/2,c.z,c.hx*2,c.height,c.hz*2,c.id?.includes('wall-lining')?'maintenanceEnamel':'steel');archTag='';
 for(const c of V105_WORKSHOP_LIGHTS)light(c.x,c.y,c.z,c.color,c.energy,c.range);
 // A 404 must never leave the player hitting an invisible clinical wall.
 archTag='medical';for(const c of V106_MEDICAL_COLLIDERS){const m=c.kind==='clinical-glass'?'v105Glass':c.kind==='clinical-overhead'?'medicalSlate':c.id.includes('gantry')?'medicalGlaze':'medGray';box(c.x,c.y+c.height*.5,c.z,c.hx*2,c.height,c.hz*2,m);}archTag='';
 for(const a of V106_MEDICAL_LIGHTS){const l=light(a.x,a.y,a.z,a.color,a.energy,a.range);l.localPriority=2.2;}
 // The low placeholder has the same world volume as the authored room until the true packet is ready.
 // The original V104 scenery/cover is preserved and included in both repacked V108 cells.
 for(const room of ['arena','evac']){archTag=room;for(const c of V108_COLLIDERS[room]){let mat=c.kind.endsWith('glass')?'v105Glass':c.kind.endsWith('jamb')?'steel':'dark';box(c.x,c.y+c.height*.5,c.z,c.hx*2,c.height,c.hz*2,mat);}archTag='';for(const a of V108_LIGHTS[room]){let l=light(a.x,a.y,a.z,a.color,a.energy,a.range);l.localPriority=1.30;}}
 for(const room of V107_SECTORS){archTag=room;for(const c of V107_COLLIDERS[room]){let m=c.kind.endsWith('-glass')?'v105Glass':room==='archives'?'archiveSage':'securitySlate';box(c.x,c.y+c.height*.5,c.z,c.hx*2,c.height,c.hz*2,m);}archTag='';for(const a of V107_LIGHTS[room]){const l=light(a.x,a.y,a.z,a.color,a.energy,a.range);l.localPriority=1.75;}}
 const signature=L.signaturePlan(),bannerMats=new Map();
 function banner(pos,w,h,alongX,faction){
  let mat=bannerMats.get(faction);
  if(!mat){const c=document.createElement('canvas');c.width=256;c.height=320;const g=c.getContext('2d');const grad=g.createLinearGradient(0,0,256,320);grad.addColorStop(0,faction==='PINK'?'#771632':faction==='AEGIS'?'#183d49':'#3e252a');grad.addColorStop(1,'#291923');g.fillStyle=grad;g.fillRect(0,0,256,320);g.strokeStyle='#c48c9a';g.lineWidth=3;g.strokeRect(12,12,232,296);g.fillStyle='#edc7d2';if(faction==='PINK'){for(const q of [-1,1]){g.beginPath();g.moveTo(128,177);g.lineTo(128+q*94,64);g.lineTo(128+q*68,143);g.lineTo(128+q*12,194);g.closePath();g.fill();g.beginPath();g.moveTo(128+q*7,186);g.lineTo(128+q*65,144);g.lineTo(128+q*11,217);g.closePath();g.fill();}}else{g.font='bold 80px sans-serif';g.textAlign='center';g.fillText(faction==='AEGIS'?'A':'O',128,180);}g.font='bold 42px sans-serif';g.textAlign='center';g.fillText(faction,128,265);g.globalAlpha=.12;for(let i=0;i<1600;i++){const x=(i*173)%256,y=(i*127)%320;g.fillStyle=i%2?'#ffffff':'#000000';g.fillRect(x,y,1+(i%3),2);}g.globalAlpha=1;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);mat=new T.MeshStandardMaterial({map:t,side:T.DoubleSide,roughness:.92,emissive:0x492033,emissiveIntensity:.22});bannerMats.set(faction,mat);}
  const geo=new T.PlaneGeometry(w,h,12,8),p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.065*Math.sin(p.getX(i)*8)*(1-(p.getY(i)+h/2)/h));geo.computeVertexNormals();const o=mesh(geo,mat,...pos);if(alongX)o.rotation.y=Math.PI/2;
 }
 for(const p of signature.frames){if(V107_SECTORS.has(p.sector))continue;archTag=p.sector;renderSignature({frames:[p]},{box,beam,tube,sign,banner,light,wayfinding:false});}archTag='';
 // The chapter cover shows warm archival light against a cold snowy exterior. This is intentionally not an all-blue hall.
 for(const r of L.ROOMS.filter(r=>r.id==='archives')){
  const y=r.height;for(const q of [-1,1]){for(const t of [-1,1]){
   const xx=r.x+q*(r.w/2-2.0),zz=r.z+t*(r.d/2-2.2);tube([xx-1,y+2.9,zz],[xx+1,y+2.9,zz],'pink');light(xx,y+2.65,zz,0xffb26d,18,11);
  }}
 }
 // Large double-sided PINK fabric at the existing refuge entry, directly in the starting line of sight.
 for(const q of [-1,1]){
  const x=-150+q*8.6;
  box(x,17.34,100.96,2.28,.092,.11,'steel');
  for(const u of [-.81,.81])beam([x+u,17.70,100.52],[x+u,17.34,100.96],.076,'steel');
  banner([x,15.95,100.96],2.2,2.75,false,'PINK');
 }


 for(const p of L.PROPS){archTag=p.id.startsWith('maintenance-prop-')?'v105-reference-maintenance':'';if(p.id===SECURITY_REMOVED_PROP)continue;const {x,y,z,w,d,h,material:k}=p;if(detailPinkEntryProp(T,p,{box,mesh,beam,light,mats,glass,textures,compact}))continue;if(dressArchiveRack(p,{box,inst,beam,light,compact}))continue;if(k==='medbed'&&medical.bed(p))continue;if(dressMechanical(p,{box,cyl,beam,compact}))continue;if(dressScientific(p,{box,cyl,beam,compact}))continue;
  if(k==='pod'){cyl(x,y+.25,z,1.35,.5,'dark');cyl(x,y+3.02,z,1.25,.45,'steel');mesh(new T.CylinderGeometry(1.12,1.12,2.5,24,1,true),glass,x,y+1.62,z);inst('sphere','blue',x,y+2.15,z,.30,.34,.30);cyl(x,y+1.2,z,.32,1.4,'blue');for(const q of [-1,1]){box(x+q*1.13,y+1.6,z,.14,2.8,.14,'steel');tube([x+q*1.0,y+.6,z+.28],[x+q*1.0,y+2.6,z+.28],'blue');}light(x,y+2,z,0x4accff,16,8);}
  else if(k==='rack'){dressServerRack(p,{box,cyl,beam,compact});}
  else if(k==='gate'){box(x,y+1.65,z,w,3.3,d,'dark');for(const q of [-1,1]){box(x+q*1.6,y+1.7,z+.8,.25,3.2,.3,'steel');tube([x+q*1.6,y+.3,z+1],[x+q*1.6,y+3,z+1],'pink');}}
  else if(k==='cover'){const height=Math.min(h,1.56);inst('profiledCover','concrete',x,y,z,w,height,d);coverDetail(box,x,y,z,w,height,d,{compact});}
  else{for(const q of [-1,1])box(x+q*1.45,y+.48,z,.65,.95,d*.78,'dark');box(x,y+1.02,z,w,.16,d,'steel');box(x,y+1.65,z-.65,w*.63,1.05,.18,'dark');box(x,y+1.65,z-.53,w*.57,.88,.035,'blue');for(let j=0;j<9;j++)box(x-w*.34+j*w*.085,y+1.13,z+.35,.12,.03,.28,'rubber');}
 }

 archTag='';
 // Detailed industrial families with bounded dimensions and physical subcomponents.
 geo.chamfer=new T.BoxGeometry(1,1,1,4,4,4);{const p=geo.chamfer.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)),c=v.clone().clampScalar(-.42,.42),a=v.sub(c).normalize().multiplyScalar(.08).add(c);p.setXYZ(i,a.x,a.y,a.z);}geo.chamfer.computeVertexNormals();}
 const rounded=(x,y,z,w,h,d,m)=>inst('chamfer',m,x,y,z,w,h,d);
 for(const p of L.EQUIPMENT){const {x,y,z,w,d,h,material:k}=p;if(dressServiceEquipment(p,{box:rounded,cyl,beam,compact}))continue;if(dressMechanical(p,{box:rounded,cyl,beam,compact}))continue;if(dressScientific(p,{box:rounded,cyl,beam,compact}))continue;const B=(a,b,c,ww,hh,dd,m='steel')=>rounded(x+a,y+b,z+c,ww,hh,dd,m);
  const C=(a,b,c,r,hh,m='steel')=>cyl(x+a,y+b,z+c,r,hh,m);for(const q of [-1,1])for(const v of [-1,1])B(q*w*.36,.12,v*d*.34,.30,.24,.34,'rubber');
  if(k==='coolant'){C(0,1.1,0,.95,1.9,'steel');C(0,.24,0,1.03,.25,'dark');C(0,2.06,0,1.03,.18,'dark');C(0,2.3,0,.27,.30,'steel');for(const q of [-1,1]){C(q*1.28,1.0,0,.19,1.65,'copper');B(q*1.28,1.95,0,.44,.16,.38,'steel');}B(0,1.1,1.0,.85,.43,.10,'dark');B(0,1.1,1.07,.71,.32,.035,'blue');}
  else if(k==='generator'||k==='transformer'){B(0,.82,0,3.05,1.35,2.4,'dark');B(0,1.6,0,2.8,.30,2.2,'steel');for(let i=0;i<9;i++){B(-1.2+i*.30,.85,1.23,.12,1.12,.11,'steel');}for(const q of [-1,1]){C(q*.82,1.97,0,.20,.60,'ceramic');for(let i=0;i<5;i++)C(q*.82,1.74+i*.11,0,.28,.06,'ceramic');C(q*.82,2.27,0,.08,.16,'copper');}B(0,.72,1.29,.61,.34,.07,'yellowPaint');}
  else if(k==='antenna'){C(0,.26,0,1.0,.36,'dark');C(0,1.0,0,.20,1.65,'steel');const dish=mesh(new T.SphereGeometry(1.05,24,12,0,Math.PI*2,0,Math.PI*.36),mats.steel,x,y+1.65,z);dish.rotation.x=Math.PI*.26;dish.scale.set(1, .50,1);for(const q of [-1,1])beam([x+q*.71,y+1.82,z],[x,y+2.28,z+.32],.07,'steel','cyl');B(0,2.27,.32,.24,.24,.29,'dark');}
  else if(k==='barrier'){B(0,.18,0,3.1,.3,1.9,'concrete');for(const q of [-1,1]){B(q*1.22,.81,0,.44,1.22,.46,'steel');B(q*1.22,1.48,0,.31,.12,.31,'warm');}for(let i=0;i<5;i++)B(-1.1+i*.55,.76,0,.50,.24,.16,i%2?'dark':'yellowPaint');}
  else if(k==='utility'){B(0,1.05,0,2.7,1.85,1.65,'dark');B(0,1.06,.84,2.45,1.63,.08,'steel');B(0,1.1,.90,.035,1.60,.04,'dark');for(const q of [-1,1]){B(q*.18,1.05,.95,.06,.25,.05,'rubber');for(let i=0;i<6;i++)B(q*.68,.54+i*.085,.91,.68,.035,.035,'dark');}}
  else{B(0,.83,0,3.05,1.4,2.35,'dark');for(const q of [-1,1]){B(q*1.30,.82,0,.17,1.5,2.4,'steel');B(0,1.29,q*1.19,2.95,.13,.055,'yellowPaint');for(let j=0;j<6;j++)B(-1.1+j*.44,.80,q*1.20,.075,.86,.065,'steel');}B(0,1.53,0,3.05,.16,2.35,'steel');}
 }
 // Silencer sits over the original archive generator's exposed copper line.
 const [ventX,ventY,ventZ]=SOURCE_M16.at;
 cyl(ventX,ventY-.29,ventZ,.085,.20,'copper');
 cyl(ventX,ventY-.135,ventZ,.154,.23,'dark');
 cyl(ventX,ventY-.235,ventZ,.178,.043,'steel');
 cyl(ventX,ventY-.046,ventZ,.181,.045,'steel');
 cyl(ventX,ventY-.019,ventZ,.118,.015,'dark');
 const localAtmosphere=createM16Source(T,root,SOURCE_M16.at,{compact});
 const reducedAtmosphere=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 // The existing consoles and pods now have visible housings, cable connectors, fasteners and panel seams.
 for(const p of L.PROPS){archTag=p.id.startsWith('maintenance-prop-')?'v105-reference-maintenance':'';if(p.id===SECURITY_REMOVED_PROP)continue;const {x,y,z,w,d,material:k}=p;
  if(k==='pod'){for(const q of [-1,1]){pipe([x+q*1.32,y+.24,z-.55],[x+q*1.32,y+2.84,z-.55],.085);box(x+q*1.22,y+.48,z+.7,.27,.26,.20,'dark');}for(let i=0;i<8;i++){const a=i*Math.PI/4;box(x+Math.cos(a)*1.06,y+.51,z+Math.sin(a)*1.06,.16,.09,.16,'steel');}}
  else if(k==='rack'){for(const q of [-1,1]){box(x+q*.95,y+3.19,z,1.52,.13,2.35,'steel');for(let i=0;i<4;i++)box(x+q*.95,y+3.28,z-.65+i*.42,1.15,.04,.085,'rubber');for(let i=0;i<6;i++)box(x+q*.95+.48,y+.40+i*.42,z+1.38,.055,.10,.035,'rubber');}}
  else if(k==='desk'||k==='terminal'){rounded(x,y+1.18,z-.57,w*.67,.18,.28,'dark');for(const q of [-1,1]){box(x+q*w*.30,y+1.16,z+.40,.19,.08,.20,'dark');box(x+q*w*.30,y+1.22,z+.40,.12,.045,.13,'green');}pipe([x+w*.32,y+.14,z-.9],[x+w*.32,y+1.0,z-.9],.045);}
 }
 archTag='';


 // Medical equipment & family memory station. Holograms are symbolic, not biological bodies.
 for(const p of L.MACHINES){const {x,y,z,material:k}=p;
 // Scanner and plinth belong to the streamed clinical wing, not the old solid proxy.

 if(k==='memory-table'){box(x,y+.18,z,4.7,.36,2.6,'dark');for(const q of [-1,1])box(x+q*1.72,y+.65,z,.62,.9,2.2,'steel');
  box(x,y+1.04,z,4.9,.23,2.85,'steel');box(x,y+1.19,z,4.5,.08,2.4,'dark');
  // Fixed strain-relief saddles and a short duct join the tabletop readers.
  beam([x-1.6,y+1.198,z-.711],[x+1.6,y+1.198,z-.711],.046,'steel');
  for(const s of [-1,1])box(x+s*1.21,y+1.239,z-.716,.132,.064,.125,'dark');
 }
 }
 const memoryReaders=createMemoryReaders(T,root,mats,{compact});
 for(const d of MEMORY_READER_CASSETTES)
  light(d.x,MEMORY_READER_TABLE.y+1.85,MEMORY_READER_TABLE.z,d.id==='gab'?0xff479f:0x4abaff,8,6);
 memoryGallery.wholeRoom();memoryGallery.connector();
 // Red warning lamps and moving emergency indicator (no real-world capture system).
 const alarmLamps=[];for(const r of L.ROOMS){const o=mesh(new T.SphereGeometry(.17,12,8),new T.MeshBasicMaterial({color:0x382122}),r.x,r.height+4.5,r.z+r.d/2+.1);alarmLamps.push(o);}
 for(const q of [-1,1]){box(-150+q*11,15,100,2.3,6,3.2,'concrete');box(-150+q*11,18.1,100,2.5,.3,3.4,'snow');}box(-150,18,100,21,1.2,1.7,'dark');
 // Mountain silhouettes and atmospheric sunset: soft haze rather than overtexturing.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;const sc=skyCanvas.getContext('2d'),grad=sc.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#11192f');grad.addColorStop(.42,'#29334d');grad.addColorStop(.62,'#76506c');grad.addColorStop(.75,'#ce805e');grad.addColorStop(1,'#343348');sc.fillStyle=grad;sc.fillRect(0,0,1024,512);const skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;textures.push(skyTex);const sky=mesh(new T.SphereGeometry(800,32,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}),0,30,0);

 // Ground is a contiguous sculpted mesh beneath registered walking surfaces.
 let photoSky=false, disposed=false;
 const skyTask=new T.TextureLoader().loadAsync(new URL(MEMORY_SKY,import.meta.url).href).then(tex=>{
  if(disposed){tex.dispose();return;}
  tex.colorSpace=T.SRGBColorSpace;textures.push(tex);
  const uv=sky.geometry.getAttribute('uv');
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  uv.needsUpdate=true;sky.material.map=tex;sky.material.toneMapped=false;sky.material.needsUpdate=true;
  sky.rotation.y=.54;photoSky=true;
 }).catch(()=>{});
 applyExteriorAtmosphere(T,scene,16,{sky,photo:true});
 sky.userData.noWorldShadow=true;sky.frustumCulled=false;sky.renderOrder=-1000;
 // The collision grid is kept intact. Denser rings near its edge avoid a blocky step into the skyline.
 const coords=(m)=>{const half=[190];let v=190;while(v<m){v+=compact?(v<222?6:v<277?11:17):(v<222?4:v<274?7:11);half.push(v);}
  return [...half.slice(1).reverse().map(v=>-v),...Array.from({length:191},(_,i)=>-190+i*2),...half.slice(1)];};
 const xs=coords(400),zs=coords(400),verts=[],uvs=[],colors=[],indices=[];
 for(const z of zs)for(const x of xs){const y=L.groundSample(x,z);verts.push(x,y,z);uvs.push((x+z*.22)/34,(z-y*.49)/32);}
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){const a=j*xs.length+i,b=a+xs.length,c=b+1,d=a+1;indices.push(a,b,d,b,c,d);}
 const terrain=new T.BufferGeometry();terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3));terrain.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));terrain.setIndex(indices);terrain.computeVertexNormals();
 const slopeFans=createTalusPlan(16,{sample:L.groundSample,protect:(x,z)=>L.inside(x,z)||(Math.abs(x)<14&&Math.abs(z-N16_DRAINAGE.z)<18),compact});
 const talus=attachTalus(T,root,geology,slopeFans,{compact}),deposit=new T.Color(0x969586);
 const bedding=createBeddingGrade(T,16);
 const rockTone=new T.Color(0x858d95),snowTone=new T.Color(0xe4e9ef),pathTone=new T.Color(0x8b9299),warmStone=new T.Color(0x9b8c82);
 const temp=new T.Color(),normal=terrain.attributes.normal;
 let snowVertices=0;
 for(let i=0;i<normal.count;i++){
  const k=i*3,x=verts[k],y=verts[k+1],z=verts[k+2],part=alpineSurface(x,y,z,normal.getY(i)),road=L.inside(x,z);
  if(road)temp.copy(pathTone);
  else {temp.copy(rockTone).lerp(warmStone,part.exposed*.48).multiplyScalar(part.tone);
   temp.copy(bedding(temp,x,y,z,true)).lerp(deposit,talusMask(slopeFans,x,z)*.44).lerp(snowTone,part.snow);if(part.snow>.4)snowVertices++;}
  colors.push(temp.r,temp.g,temp.b);
 }
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const ground=mesh(terrain,groundMat,0,0,0);ground.name='Massif sculpté / crêtes, ravines et éboulis';
 const massif={triangles:indices.length/3,vertices:normal.count,snowVertices};
 // Winding road markings and compacted gravel follow the actual terrain triangles.
 function trail(points,width,mat,tile,bias){
  const p=[],u=[],ix=[];
  const samples=m16TrailSamples(points,L.groundSample);
  for(const [j,s] of samples.entries()){
   for(const side of [-1,1]){
    const x=s.x+side*width*.5*s.nx,z=s.z+side*width*.5*s.nz;
    p.push(x,L.groundSample(x,z)+bias,z);u.push((side+1)*.5*width/tile,s.along/tile);
   }
   if(j){const v=j*2;ix.push(v-2,v,v-1,v-1,v,v+1);}
  }
  // mitered strips use the same heightfield as the playable terrain.
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  const o=mesh(g,mat,0,0,0);o.name='Chemin / sol compacté';
 }
 for(const [i,r] of L.EXPLORATION.entries())trail(r.points,SECONDARY_WIDTH,gravelRibbon,SECONDARY_TILE,.015+i*.004);
 trail(PRIMARY_PATH.points,PRIMARY_PATH.width,asphaltRibbon,PRIMARY_PATH.tile,.035);
 // Rock arch over the memory hall and the escape tunnel: no external decks.
 function vault(x,y,z,w,h,len,axis){const pos=[],uv=[],ix=[],N=28,K=12;for(let j=0;j<=K;j++)for(let i=0;i<=N;i++){const a=.19+(Math.PI-.38)*i/N,r=1+.045*Math.sin(i*3.1+j*1.8),u=w*.5*Math.cos(a)*r,v=(j/K-.5)*len;pos.push(x+(axis==='z'?u:v),y+h*Math.sin(a)*r,z+(axis==='z'?v:u));uv.push(i*.3,j*.4);}for(let j=0;j<K;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const m=mats.rock.clone();m.side=T.DoubleSide;geology.bind(m);mesh(g,m,0,0,0).name='Voûte rocheuse';}
 vault(-45,12,-10.75,52,19,20.5,'z');
 for(const {x,z,y,h} of L.TREES){cyl(x,y+h*.29,z,.20,h*.58,'rust');for(let j=0;j<3;j++){inst('needles','leaf2',x,y+h*(.37+j*.22),z,h*(.22-j*.045),h*.48,h*(.22-j*.045));inst('needles','snow',x,y+h*(.40+j*.22),z,h*(.18-j*.037),h*.38,h*(.18-j*.037));}}
 // Archive terminals are rendered once at the authoritative collision position below.
 // Water collected in a small natural drainage basin, outside the walking paths.
 const neritic=createNeriticSurface(T,{webgpu,low:compact,profile:'reservoir',color:0x254655,shallowColor:0x567c81,skyColor:0xa9becf,lightColor:0xe7d9be,flow:.66,opacity:1,shore:N16_DRAINAGE,refraction:false,swell:0});const poolShape=new T.Shape();drainageOutline(compact?24:48).forEach(([x,z],i)=>i?poolShape.lineTo(x,-z):poolShape.moveTo(x,-z));poolShape.closePath();
 const pool=mesh(new T.ShapeGeometry(poolShape),neritic.material,0,N16_DRAINAGE.y,0);pool.rotation.x=-Math.PI/2;pool.name='N16 / eau du bassin de drainage';pool.userData.noWorldShadow=true;
 // Sparse gravel and snow shoulder details, no continuous retaining boxes.
 for(const f of L.TERRACES)for(let i=0;i<12;i++){const x=f.x+(rnd()-.5)*f.w,z=f.z+(rnd()-.5)*f.d;box(x,L.groundSample(x,z)+.012,z,.28,.024,.22,'dark');}
 const mistC=document.createElement('canvas');mistC.width=mistC.height=128;const mc=mistC.getContext('2d'),mg=mc.createRadialGradient(64,64,2,64,64,64);mg.addColorStop(0,'rgba(195,202,224,.58)');mg.addColorStop(1,'rgba(195,202,224,0)');mc.fillStyle=mg;mc.fillRect(0,0,128,128);const mt=new T.CanvasTexture(mistC);textures.push(mt);const mm=new T.SpriteMaterial({map:mt,transparent:true,opacity:.38,depthWrite:false});const mist=[];for(let j=0;j<(compact?18:32);j++){const o=new T.Sprite(mm),x=(rnd()-.5)*430,z=(rnd()-.5)*400,y=-22+rnd()*15;o.position.set(x,y,z);o.scale.set(80+rnd()*45,19+rnd()*10,1);root.add(o);mist.push({o,x,y,z});}
 // Distant surveillance drones; no collision with player path.
 const drones=createPatrolFleet(T,mats,{compact,count:6});drones.forEach(g=>root.add(g));
 const distantPatrols=createN16PatrolImpostors(T,drones,{renderer,enabled:mobile&&compactGeometry});
 mat('gatePaint',0x5d4460,.69,.18);mats.gatePaint.emissive.setHex(0x291822);mats.gatePaint.emissiveIntensity=.33;
 mat('gateSlat',0x99828d,.55,.18);mats.gateSlat.emissive.setHex(0x38212a);mats.gateSlat.emissiveIntensity=.37;
 mat('sasLeafSteel',0x94949c,.56,.27,steel);mats.sasLeafSteel.emissive.setHex(0x251e23);mats.sasLeafSteel.emissiveIntensity=.29;
 const g=L.GATE,doorLeaf=new T.Group();doorLeaf.position.set(g.x,g.y,g.z);root.add(doorLeaf);doorLeaf.name='Rideau PINK / battant motorisé';
 const gateParts=new Map();
 const gateBox=(w,h,d,x,y,z,mat,roll=0)=>{
  const items=gateParts.get(mat)||[];items.push([w,h,d,x,y,z,roll]);gateParts.set(mat,items);
 };
 gateBox(g.width,g.height,g.depth,0,g.height*.5,0,'gatePaint');
 for(const a of [-1,1]){
  const width=g.width*.5-.11, x=a*g.width*.25;
  // Welded ribs and low-profile hardware ride with the shutter, behind its tracks.
  gateBox(width,g.height-.12,.067,x,g.height*.5,.176,'sasLeafSteel');
  for(const y of [.29,1.31,2.71])gateBox(width-.1,.087,.038,x,y,.196,'dark');
  gateBox(.12,2.77,.040,a*.144,1.51,.196,'dark');
  gateBox(.105,1.62,.017,x+a*.71,1.39,.210,'dark',a*.45);
  gateBox(.058,1.43,.013,x+a*.69,1.40,.213,'steel',a*.45);
  for(const yy of [.40,1.38,2.70]){
   gateBox(.102,.079,.014,x+a*1.04,yy,.213,'dark');
   gateBox(.047,.046,.006,x+a*1.04,yy,.216,'steel');
  }
  gateBox(.31,.53,.019,a*.266,1.05,.210,'dark');
  for(const i of [0,1])gateBox(width*.34,.046,.026,a*.81,.82+i*.14,.207,'pink');
  gateBox(.055,.43,.031,a*.116,1.05,.211,'pink');
 }
 for(let i=0;i<8;i++)gateBox(g.width-.06,.24,.055,0,.24+i*.34,-.19,'gateSlat');
 for(const [mat,items] of gateParts){
  const o=new T.InstancedMesh(geo.box,mats[mat],items.length),m=new T.Matrix4();
  items.forEach(([w,h,d,x,y,z,roll],i)=>{m.makeRotationZ(roll);m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z);o.setMatrixAt(i,m);});
  o.computeBoundingSphere();o.instanceMatrix.needsUpdate=true;doorLeaf.add(o);
 }
 for(const q of [-1,1]){
  const x=g.x+q*(g.width/2+.24);
  box(x,g.y+1.855,g.z,.48,3.71,.86,'steel');
  box(x,g.y+.12,g.z,.54,.24,.92,'dark');
  box(x,g.y+3.45,g.z+.29,.41,.29,.30,'dark');
  tube([x,g.y+.66,g.z+.45],[x,g.y+2.72,g.z+.45],'pink');
  light(x,g.y+2.85,g.z+1.65,0xffa4c6,28,12);
 }
 const concept=renderM16Concept(T,L,{root,box,beam,light,mats,geo,inst,mesh,sign,banner,compact,replaceMaintenance:true,replaceSecurity:true,replaceEscape:true,replaceEvac:true});
 const evac=renderM16Evac(T,{root,mats,box,beam,light,mesh,mounted,compact,webgpu,groundHeight:L.groundSample});
 const escapeTunnel=renderM16EscapeTunnel(T,{root,mats,geo,inst,box,beam,light,mesh,mounted,compact,webgpu});
 const security=renderM16Security(T,{root,mats,box,beam,light,compact,photoKit});
 const assaut=renderM16Assaut(T,{root,mats,geo,inst,box,beam,light,mesh,banner,mounted,compact,webgpu,renderer});
 const maintenance=renderM16Maintenance(T,{root,mats,geo,inst,box,beam,light,mesh,sign,compact});
 medical.connector();medical.room();
 const archiveLink=buildArchivesConnector(T,{box,beam,light,inst,sign,compact});
 const corridors=attachCorridorFinish(T,{root,mesh,box,compact,renderer,customSurfaceIds:['sortie-cour','branche-cretes','secours']});
 const familyFinishes=attachFamilyFinishes(authoredSpaces,{box,beam,light,compact});
 refugeGateShell(T,g,{mesh,box,beam,mats,compact,exposedCrown:false,wayfinding:false});
 const pinkVestibule=mountPinkFront(T,g,{mesh,box,beam,light,inst,mats,textures,compact});
 const parvisFilms=attachWaterFilms(T,root,{webgpu,low:compact,tone:0x3a4249,sky:0xa7a7bd,lightColor:0xe6a8c9,flow:.23,opacity:.52,exposure:.39,name:'N16 / flaques retenues du parvis',sites:[
  {x:g.x-2.95,y:g.y+.070,z:g.z+5.25,rx:.78,rz:1.52,angle:.09},
  {x:g.x+2.86,y:g.y+.070,z:g.z+9.65,rx:.76,rz:1.73,angle:-.13},
  {x:g.x-3.10,y:g.y+.070,z:g.z+13.50,rx:.72,rz:1.28,angle:.16},
 ]});
 const pinkBastion=dressSasBastion(T,g,{mesh,box,beam,inst,light,mats,compact}),sasGlints=attachSasGlints(T,root,g,{compact});
 const gateLamp=mesh(new T.BoxGeometry(.8,.055,.05),new T.MeshBasicMaterial({color:0xf093a2,toneMapped:false}),g.x,g.y+3.35,g.z+.47);
 let gateOpen=false,gateBlend=0;
 function setDoor(id,open){if(id!==g.id)return;gateOpen=!!open;gateLamp.material.color.setHex(gateOpen?0x65e9a1:0xf093a2);}
 for(const it of L.objectiveStations()){if(it.automatic)continue;const station=createObjectiveStation(T,root,it,{chapter:16,low:compact,y:it.y});markers.set(it.id,{station,r:station.lamp,done:false,active:false});}
 for(const it of L.EXPLORATION_LOGS){const {x,z}=L.terminalPosition(it);const station=createObjectiveStation(T,root,{...it,x,z,log:true},{chapter:16,low:compact,y:L.groundSample(x,z),archive:true});markers.set(it.id,{station,r:station.lamp,done:false,active:false});}
 const memoryDepth=paintMemoryDepth({box,beam,inst},{compact,replaceMemoryNorth:true});
 let total=0,spatialParts=0;
 for(const [key,matrices] of batch){
  const [g,m]=key.split('|'),geoRef=geo[g],mat=mats[m];
  // Fill and glass overdraw go through their original ordering.
  const chunks=spatialBudget&&mat&&!mat.transparent?campaignInstanceSectors(matrices):[matrices];
  if(chunks.length>1)spatialParts+=chunks.length;
  for(const list of chunks){
   const o=new T.InstancedMesh(geoRef,mat,list.length);list.forEach((v,i)=>o.setMatrixAt(i,v));
   o.instanceMatrix.needsUpdate=true;o.receiveShadow=true;o.castShadow=!compact;
   o.computeBoundingSphere();o.updateMatrix();o.matrixAutoUpdate=false;o.name=key;root.add(o);const tag=key.split('|')[5];if(tag==='v105-reference-maintenance'){o.visible=false;o.userData.noCeilingCollision=true;}else if(tag){const id=tag==='maintenance-v105-fallback'?'maintenance':tag;if(tag==='maintenance-v105-fallback')o.userData.n16ArchitectureV104=true;if(!architectureFallback.has(id))architectureFallback.set(id,[]);architectureFallback.get(id).push(o);}

  }
  total+=matrices.length;
 }
 const archV104=mountN16Architecture(T,{root,mats,fallback:architectureFallback,compact,initial:L.START});
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,loadHeroTexture,showcase:{x:-150,y:12,z:105}});let alert=false;
 function markDone(id,val=true){const p=markers.get(id);if(p){p.done=val;if(p.station)p.station.setState(val,p.active,{palette:{done:0x74ffb7,active:0x50cfff,idle:0x384c62}});else p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}memoryGallery.setDone(id,val);memoryReaders.setDone(id,val);if(id==='alarm')alert=val;if(id==='seal')concept.setSeal(val);}
 let residual=null,medicalVisual=null,staticDraws=null,flatPanes=null,terrainTiles=null;const localReady=makeMedicalVisual(T,scene,L.objectiveStations()).then(v=>{if(disposed)v?.dispose();else medicalVisual=v;});const ready=Promise.all([...((mobile&&compactGeometry)?[]:[partner.ready]),scanMaterials.ready,skyTask,familyModels.ready,photoKit.ready,security.ready,localReady]).then(async()=>{if(disposed)return;
  // Coherent material by programme, using only existing licensed N16 scan triplets.
  // Keep the original art-direction colours, use real microrelief for flat family panels.
  const reuseFinish=(keys,source,normal)=>{if(!source?.normalMap||!source?.roughnessMap)return;for(const k of keys){const m=mats[k];if(!m)continue;m.normalMap=source.normalMap;m.roughnessMap=source.roughnessMap;m.roughness=1;m.normalScale?.set(normal,normal);m.needsUpdate=true;}};
  reuseFinish(['maintenanceEnamel','maintenanceNavy','maintenanceDeck','maintenanceDeckEdge','securityEnamel','securitySlate','archiveSage'],mats.steel,compact?.20:.30);
  reuseFinish(['medicalGlaze','medicalIce','medicalSlate','medicalAmber'],mats.ceramic,compact?.15:.23);
  reuseFinish(['archiveAlcove','memoryStone'],mats.concrete,compact?.24:.36);
  // Family modules share already-resident N16 metal scans; no extra texture or GPU copy.
  root.getObjectByName('PINK / Mobilier des annexes')?.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m?.isMeshStandardMaterial&&[0x8c9497,0x51656c].includes(m.color?.getHex())){if(mats.steel.normalMap&&mats.steel.roughnessMap){m.normalMap=mats.steel.normalMap;m.roughnessMap=mats.steel.roughnessMap;m.normalScale?.set(.27,.27);m.roughness=1;m.needsUpdate=true;}}});
  residual=await prepareN16Residual(T,scene,{low:compact,onProgress});if(residual&&(disposed||!residual.apply()))residual.dispose();if(!disposed&&mobile&&compactGeometry){flatPanes=singlePassN16Panes(T,root);if(spatialBudget)terrainTiles=tileN16Terrain(T,root);staticDraws=batchN16StaticArt(T,root);}});
 return {root,sun,auditArchitecture:()=>auditN16Authored(T,root,L,authoredSpaces,roomPlans,familyModels.stats(),L.buildCollisions(),auditRenderedArchitecture),partner,ready,pweisEnabled:()=>!!medicalVisual,setPweis:s=>medicalVisual?.set(s),build(){},setDoor,setLine(on){security.setLocked(!on);},openPortal(){},adapt(){},markDone,setResonance(){},setAvailable(ids){for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player){archV104.update(player);tickObjectiveStations(markers,dt);medicalVisual?.update(t,player);if(camera){camera.getWorldPosition(sky.position);daylight.update(camera);}localAtmosphere.update(t,camera,player,{reduced:!!reducedAtmosphere?.matches});gateBlend=Math.max(0,Math.min(1,gateBlend+(gateOpen?1:-1)*dt*1.6));doorLeaf.position.y=g.y+gateBlend*3.14;sasGlints.update(camera,gateBlend>.24);memoryGallery.update(t,player);security.update(dt);assaut.update(t,player,camera);escapeTunnel.update(t,player);evac.update(t,player);neritic.update(t);parvisFilms.update(t);corridors.update(t,player,shadowsEnabled());updateLights(t,player);for(const m of alarmLamps)m.material.color.setHex(alert&&Math.sin(t*5)>0?0xff3344:0x382122);for(let i=0;i<drones.length;i++){const a=t*.14+i*Math.PI/3;drones[i].position.set(-20+Math.cos(a)*112,40+i*3,-65+Math.sin(a)*95);drones[i].rotation.y=-a;animatePatrolRotors(drones[i],t);}distantPatrols.update(camera);mist.forEach((m,i)=>m.o.position.set(m.x+Math.sin(t*.08+i)*9,m.y,m.z));partner.update(t,dt,camera,{pulse:0});},stats:()=>({architectureV104:archV104.stats(),mobileRendering:{staticDraws:staticDraws?.stats(),flatPanes:flatPanes?.stats(),patrols:distantPatrols.stats(),terrain:terrainTiles?.stats()},pweis:medicalVisual?.stats()??{loaded:false},blenderResidual:residual?.report??null,technicalFloor:technical.stats(),massif,talus:talus.stats(),archiveLink,maintenance:maintenance.stats,security:security.stats(),assaut:assaut.stats(),escapeTunnel:escapeTunnel.stats(),evac:evac.stats(),corridors:corridors.stats(),concept:concept.stats(),pinkBastion,sasGlints:sasGlints.stats(),pinkVestibule:{canopyClearance:pinkVestibule.canopyClearance,booth:pinkVestibule.booth,bufferCount:pinkVestibule.bufferCount,vines:pinkVestibule.vines,wetApproach:pinkVestibule.wetApproach,portalTriangles:pinkVestibule.portalTriangles},spatialParts,roomFurniture,familyFinishes,outdoorRefuges:outdoorRefuges.posts,familyModels:familyModels.stats(),localAtmosphere:localAtmosphere.stats(),archiveVault:archiveVault.stats,technicalRoofs:technicalRoofs.stats,courtyardEaves:courtyardEaves.stats,serviceRoofs:serviceRoofs.stats,photoSky,memoryDepth,memoryRoof,daylight:daylight.stats(),mountedSignCount,ceilingFixtureCount,archiveWindows,memoryGallery:memoryGallery.stats(),memoryReaders:memoryReaders.stats(),revision:'m16-architecture-v5',scans:scanMaterials.stats(),hf:photoKit.stats(),objectiveStations:markers.size-L.EXPLORATION_LOGS.length,gateOpen,gateClearance:doorLeaf.position.y-g.y,signatureFrames:signature.frames.length,densityIslands:density.islands.length,densityCoverage:density.coverage,roomsAdded:authoredSpaces.rooms.length,sheltersAdded:authoredSpaces.shelters.length,doorsAdded:authoredSpaces.doors.length,unresolvedSpaces:authoredSpaces.omitted,instances:total,batchCount:batch.size,colliders:L.buildCollisions().length,zones:L.FLOORS.length,platforms:0,exploration:L.EXPLORATION.length,ramps:L.RAMPS.length,props:L.PROPS.length+L.EQUIPMENT.length+L.PODS.length,grounded:L.GROUNDED.length,terraces:L.TERRACES.length}),dispose(){archV104.dispose();medicalVisual?.dispose();technical.dispose();if(disposed)return;disposed=true;distantPatrols.dispose();staticDraws?.dispose();flatPanes?.dispose();terrainTiles?.dispose();daylight.dispose();talus.dispose();neritic.dispose();parvisFilms.dispose();corridors.dispose();memoryGallery.dispose();medical.dispose();maintenance.dispose();security.dispose();assaut.dispose();escapeTunnel.dispose();evac.dispose();disposeArchiveGeometry();concept.dispose();sasGlints.dispose();pinkVestibule.dispose();terrain.dispose();roomFurniture.dispose();familyModels.dispose();outdoorRefuges.dispose();localAtmosphere.dispose();archiveVault.dispose();sky.geometry.dispose();sky.material.map?.dispose();sky.material.dispose();textile.dispose();photoKit.dispose();scanMaterials.dispose();serviceRoofs.dispose();technicalRoofs.dispose();courtyardEaves.dispose();memoryReaders.dispose();partner.dispose();root.removeFromParent();residual?.dispose();sun.removeFromParent();}};
}
