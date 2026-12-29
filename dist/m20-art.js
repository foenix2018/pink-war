import {attachWatchInterior} from './m20-watch-interior.js?v=blender-veille-interieur-1';
import {attachPinkInterior} from './m20-pink-interior.js?v=blender-pink-interieur-1';
import {attachSeparationInterior} from './m20-separation-interior.js?v=blender-separation-interieur-1';
import {attachRelayInterior} from './m20-relay-interior.js?v=blender-relais-interieur-1';
import {loadDawnTerraceDeck} from './m20-aube-terrasse-complete.js?v=blender-aube-terrasse-1';
import {attachDawnShoulders} from './m20-dawn-shoulders.js?v=blender-accotements-1';
import {createTechnicalFloorKit,isTechnicalRoom} from './campaign-technical-floor.js?v=1';
import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {renderRelayServices} from './m20-relay-services.js?v=blender-portique-1';
import {loadRelayCrane} from './m20-relay-crane.js?v=blender-portique-1';
import {renderGalleryServices} from './m20-gallery-services.js';
import {loadGalleryCables} from './m20-gallery-cables.js?v=blender-gaines-1';
import {attachRefugeRecovery} from './m20-refuge-recovery.js?v=blender-camp-1';
import {attachDawnPause} from './m20-dawn-terrace.js?v=blender-aube-terrasse-1';
import {renderWatchMemorial,renderLineHall,renderSeparationService} from './m20-late-sector-finishes.js';
import {renderM20MemoryGalleryFinish} from './m20-memory-gallery-finish.js?v=blender-memoires-1';
import {loadMemoryFixtures} from './m20-memory-fixtures-blender.js?v=blender-memoires-1';
import {renderPinkCradleService} from './m20-pink-cradle-service.js?v=blender-raccords-1';
import {loadPinkServices} from './m20-pink-services-blender.js?v=blender-raccords-1';
import {attachM20Gallery,gallerySpacePlan} from './m20-gallery-workrooms.js';
import {attachM20Refuge,refugeSpacePlan} from './m20-refuge.js';
import {campaignInstanceSectors} from './campaign-render-sectors.js';
import {createM20MetalAtlas} from './m20-metal-atlas.js';
import {createM20Workshop} from './m20-workshop.js?v=pbr-metal-1';
import {mountRelayTurbine} from './m20-relay-turbine.js?v=pbr-metal-1';
import {createM20DetailBudget} from './m20-render-budget.js';
import {DOTO_CANVAS,refreshDoto} from './doto-canvas.js';
import {attachServerCableLooms} from './server-cable-looms.js';
import {renderFurnitureList} from './m14-room-props.js';
import {planLateRooms} from './m15-m20-room-program.js';
import {createLocalAtmosphere} from './local-atmosphere-fx.js';
import {attachM20MemoryGallery} from './m20-memory-gallery-shell.js?v=blender-memoires-galerie-1';
import {attachM20WatchFacades} from './m20-watch-facades.js?v=blender-facades-soubassements-1';
import {attachM20LastOutpostRoofs} from './m20-last-outpost-roofs.js';
import {attachM20Skyline} from './m20-skyline.js?v=blender-condensateur-1';
import {attachM20Lab} from './m20-lab.js?v=blender-coeur-1';
import {inHall} from './m20-lab-plan.js';
import {renderPinkHallCrown} from './m20-pink-hall-crown.js';
import {attachLastWatchRoofs} from './m20-veille-envelopes.js?v=blender-enveloppes-1';
import {applyExteriorAtmosphere,gradeExteriorRock,createBeddingGrade} from './campaign-exterior-profiles.js?v=1';
import {buildSeparationStructure} from './m20-separation-vault.js?v=blender-aube-auvent-1';
import {createConvergenceArt} from './m20-convergence-art.js';
import {VEILLE_SKY,veilleRidges,renderVeilleRoof,veilleApronJoints} from './m20-final-landscape.js?v=cretes-1';
import {applyBakedNorthernRidge,applyBakedWesternRidge} from './m20-blender-strata.js?v=2';
import {finaleCeiling} from './m20-finale-fixtures.js';
import {renderDawnCradle,attachDawnWeather,dawnPaving} from './m20-dawn-cradle.js';
import {createM20Epilogue} from './m20-epilogue.js';
import {INSIDE,OUTSIDE,ROAD_WIDTH,ROAD_TILE,SERVICE_WIDTH,SERVICE_TILE,trailSamples} from './m20-floor-spec.js';
import {loadM15Scans} from './m15-scan-materials.js';
import {createVesperSurfaces} from './vesper-surfaces.js';
import {auditRenderedArchitecture} from './campaign-architecture-audit.js';
import {renderCampaignSpaces} from './campaign-space-render.js';
import {createPatrolFleet,animatePatrolRotors} from './patrol-fleet.js';
import {railDetail,pipeDetail,renderInfrastructure} from './infrastructure-detail.js';
import {mountM20Sign,M20_GATE_SIGNS,M20_GATE_PLATE,M20_MEMORIAL_TEXT,M20_MEMORIAL_PLATE} from './m20-signage.js';
import {armoredGateParts} from './armored-gate-parts.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {attachVeilleGates} from './m20-blender-gates.js?v=blender-1';
import {chamberSites,loadSeparationChambers} from './m20-separation-chambers.js?v=blender-sep-1';
import {loadVeilleLuminaires} from './m20-veille-luminaires.js?v=blender-veille-1';
import {loadDerniereLigne} from './m20-derniere-ligne.js?v=blender-ligne-1';
import {loadRefugeCabinets,isRefugeCabinet} from './m20-refuge-cabinets.js?v=blender-refuge-1';
import {dressScientific} from './scientific-props.js';
import {dressMechanical} from './mechanical-props.js';
import {dressServiceEquipment,dressServerRack} from './late-service-equipment.js';
import {coverGeometry,coverDetail,facadeTrim} from './late-chapter-architecture.js';
import {createObjectiveStation,tickObjectiveStations} from './physical-objectives.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import * as L from './m20-layout.js?v=memoires-vitrages-1';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM20Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false,spatialBudget=false,detailLOD=false,loadHeroTexture}={}){
 const low=quality==='low',compact=low||(mobile&&quality!=='high'),root=new T.Group();root.name='M20 — La dernière veille';scene.add(root);
 const detail=detailLOD?createM20DetailBudget(T):null;
 const standbyFX=createLocalAtmosphere(T,root,[
  {kind:'steam',label:'Condensation du relais de secours',at:[-67.6,14.61,17.77],wind:[.54,2.1],rise:.71,size:1.36,count:5,opacity:.55,range:34}
 ],{low:compact});
 scene.background=new T.Color(0x20283e);scene.fog=new T.FogExp2(0x354052,.0030);applyExteriorAtmosphere(T,scene,20);
 const sun=new T.DirectionalLight(0x99b9e7,1.4);sun.position.set(-80,110,-75);scene.add(sun,new T.HemisphereLight(0xa6c0dc,0x66544c,1.32));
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
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02,rock);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.025,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.025);mat('water',0x265575,.22,.015);mat('ceramic',0xd4e3e7,.66,0);mat('redPaint',0x7d2539,.54,.48,steel);mat('yellowPaint',0xd7a23e,.52,.30,steel);mat('copper',0x89694a,.38,.78,steel);mat('polymer',0x293d4b,.75,.07);mat('snow',0xd8e3ec,.93,0);mat('ice',0x8fb6d0,.24,.12);mat('puddle',0x435365,.18,.015);mat('bunker',0x777f86,.89,.06,concrete);mat('ivory',0xc5c9c4,.7,.11,steel);mat('aegis',0x586b60,.74,.22,steel);mat('pinkPanel',0x6e435d,.65,.38,steel);mat('bluePanel',0x426175,.6,.40,steel);mat('scorch',0x302d2d,.94,.03,concrete);mat('cable',0x23272d,.83,.05);mat('wood',0x6b503e,.88,.04);mat('blanket',0x566578,.97,0);mat('paper',0xcac2a8,.92,0);
 const textile=createVesperSurfaces(T,{low:compact});textile.apply(mats.fabric,'fabric');
 textile.apply(mats.blanket,'fabric');textile.apply(mats.wood,'wood');textile.apply(mats.paper,'paper');mats.ivory.metalness=0;
 const metric=(id,base,tint,metal=.025)=>{const m=mats[id]=mats[base].clone();m.color.setHex(tint);m.metalness=metal;return m;};
 const groundMat=metric('ground','rock',0xffffff);groundMat.vertexColors=true;const ridgeRocks=groundMat.clone();ridgeRocks.side=T.DoubleSide;
 metric('galleryFloor','steel',0x7c8997,.42);metric('relayFloor','concrete',0x777e83);
 metric('pinkFloor','ceramic',0xa392a1);metric('memoryFloor','ceramic',0xb1a48f);
 metric('veilleFloor','concrete',0x96897b);metric('channelFloor','grate',0x8793a5,.51);
 metric('refugeFloor','concrete',0x8e9398);metric('lineFloor','concrete',0x6c727a);
 metric('dawnFloor','concrete',0xb5a890);metric('dawnPaver','concrete',0xa8a79a).vertexColors=true;metric('roadRibbon','concrete',0x666d74);metric('serviceRibbon','concrete',0x80888e);
 const scanMaterials=loadM15Scans(T,{
  concrete:[mats.concrete,mats.bunker,mats.scorch,mats.relayFloor,mats.veilleFloor,mats.refugeFloor,mats.lineFloor,mats.dawnFloor,mats.dawnPaver,mats.roadRibbon,mats.serviceRibbon],
  road:[mats.road],rust:[mats.rust],steel:[mats.steel,mats.dark,mats.galleryFloor],grate:[mats.grate,mats.channelFloor],
  ceramic:[mats.ceramic,mats.ivory,mats.pinkFloor,mats.memoryFloor],paint:[mats.paint,mats.redPaint,mats.yellowPaint,mats.aegis,mats.pinkPanel,mats.bluePanel],
 },{compact});
 mats.concrete.color.setHex(0xb7afa4);mats.fabric.color.setHex(0x9f968a);mats.wood.metalness=0;

 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.65,roughness:.24,metalness:0,toneMapped:false});
 gradeExteriorRock(T,20,mats.rock,mats.rockDark,mats.wetRock);
 const geology=createGeologicalSurface(T,20,{compact});textures.push(geology.texture);
 geology.bind(mats.rock);geology.bind(mats.rockDark);geology.bind(mats.wetRock,{wet:true});geology.bind(groundMat,{strength:.95});geology.bind(ridgeRocks);
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,compact?10:12);geo.rock=new T.IcosahedronGeometry(1,compact?1:2);{const p=geo.rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*12.7+y*8.9+z*5.4)+.09*Math.cos(x*23.2-y*17.1+z*13.7);p.setXYZ(i,x*f,y*f,z*f);}geo.rock.computeVertexNormals();}geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=new T.ConeGeometry(1,1,7);geo.sphere=new T.SphereGeometry(1,12,8);
 const largerBatches=new Set(),legacyChambers=new T.Group(),legacyVeilleLuminaires=new T.Group(),legacyLine=new T.Group(),legacyRefugeCabinets=new T.Group(),legacyGalleryCables=new T.Group(),legacyRelayCrane=new T.Group(),legacyPinkServices=new T.Group(),legacyMemoryFixtures=new T.Group(),legacyMemorySupports=new T.Group(),legacyRelayFaces=new T.Group(),legacySeparationFaces=new T.Group(),legacyPinkInterior=new T.Group(),legacyWatchInterior=new T.Group();root.add(legacyChambers,legacyVeilleLuminaires,legacyLine,legacyRefugeCabinets,legacyGalleryCables,legacyRelayCrane,legacyPinkServices,legacyMemoryFixtures,legacyMemorySupports,legacyRelayFaces,legacySeparationFaces,legacyPinkInterior,legacyWatchInterior);
 let roofBatch=false,insideChamberBatch=false,insideVeilleBatch=false,insideLineBatch=false,insideRefugeCabinets=false,insideGalleryBatch=false,insideRelayCrane=false,insidePinkService=false,insideMemoryFixture=false,insideMemorySupport=false,insideRelayFace=false,insideSeparationFace=false,insidePinkInterior=false,insideWatchInterior=false;const tmp=new T.Object3D();function push(g,m){const {x,y,z}=tmp.position;const cell=roofBatch?(x<-66?'veille-ouest':'veille-est'):[Math.floor(x/64),Math.floor(z/64),Math.floor(y/32)].join('|');const key=g+'|'+m+'|'+cell+(insideChamberBatch?'|sep-legacy':insideVeilleBatch?'|veille-luminaires-legacy':insideLineBatch?'|ligne-legacy':insideRefugeCabinets?'|refuge-cabinets-legacy':insideGalleryBatch?'|gallery-cables-legacy':insideRelayCrane?'|relay-crane-legacy':insidePinkService?'|pink-service-legacy':insideMemoryFixture?'|memory-fixtures-legacy':insideMemorySupport?'|memory-supports-legacy':insideRelayFace?'|relay-faces-legacy':insideSeparationFace?'|separation-faces-legacy':insidePinkInterior?'|pink-interior-legacy':insideWatchInterior?'|watch-interior-legacy':'');if(Math.max(tmp.scale.x,tmp.scale.y,tmp.scale.z)>3||roofBatch||tmp.position.y>22)largerBatches.add(key);if(!batch.has(key))batch.set(key,[]);tmp.updateMatrix();batch.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>{let g='box';if(!roofBatch&&['concrete','rock','road','grate','steel','dark'].includes(m)&&Math.max(w,h,d)>5){const bucket=n=>{const k=Math.max(1,Math.round(n/2.5));return k<=4?k:Math.round(k/3)*3;};const W=bucket(w),H=bucket(h),D=bucket(d);g='boxUV-'+W+'-'+H+'-'+D;if(!geo[g]){const b=new T.BoxGeometry(1,1,1),uv=b.attributes.uv;for(let i=0;i<uv.count;i++){const f=Math.floor(i/4),u=f<2?D:W,v=f<2?H:f<4?D:H;uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);}geo[g]=b;}}inst(g,m,x,y,z,w,h,d,0,ry,0);};
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);(insideChamberBatch?legacyChambers:root).add(o);return o;}
 // Three fixed cues, separate from the control labels and screens.
 const worldSigns=[];let ceilingFixtureCount=0;
 function essentialSign(parent,title,plate){
  const sign=mountM20Sign(T,parent,title,plate);
  worldSigns.push(sign);
 }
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
 function applyFloor(r,profile,bias){
  const g=new T.PlaneGeometry(r.w,r.d),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r.w/profile.tile,uv.getY(i)*r.d/profile.tile);
  const o=mesh(g,mats[profile.mat],r.x,r.height+bias,r.z);o.rotation.x=-Math.PI/2;o.name=r.label+' / sol';
 }
 for(const r of L.FLOORS)if(OUTSIDE[r.id])applyFloor(r,OUTSIDE[r.id],.040);
 const technical=createTechnicalFloorKit(T,root,{low:compact});
 for(const r of L.ROOMS){
  if(isTechnicalRoom('20',r.id)){technical.add(r.id,r,{y:r.height+.061,details:['sector-2','sector-3','sector-5','sector-7'].includes(r.id)});continue;}
  applyFloor(r,INSIDE[r.id],.058);
 }
 const dawnFloor=L.FLOORS.find(r=>r.id==='sector-8');
 const paving=dawnPaving(dawnFloor,L.groundSample);
 const pg=new T.BufferGeometry();
 pg.setAttribute('position',new T.Float32BufferAttribute(paving.positions,3));
 pg.setAttribute('uv',new T.Float32BufferAttribute(paving.uv,2));
 pg.setAttribute('color',new T.Float32BufferAttribute(paving.colors,3));
 pg.setIndex(paving.indices);pg.computeVertexNormals();
 const paved=mesh(pg,mats.dawnPaver,0,0,0);paved.name='Dalles de la terrasse / réparations';
 const dawnTerrace=loadDawnTerraceDeck(root,dawnFloor,paved,new GLTFLoader());
 const refugeRecovery=attachRefugeRecovery(T,root,L.FLOORS.find(f=>f.id==='sector-0'),{box,mesh,geo,mats,steelSurface:steel});
 const dawnPause=attachDawnPause(T,root,L.FLOORS.find(f=>f.id==='sector-8'),{box,mesh,geo,mats,steelSurface:steel,plantLoader:new GLTFLoader()});
 // Individual architectural envelopes: opaque steel/concrete, medical glass only where appropriate.
 const watchRoofs=attachLastWatchRoofs(T,root,L.ROOMS,mats,{compact,loader:new GLTFLoader()});
 const pinkHallCrown=renderPinkHallCrown(T,root,L.ROOMS.find(r=>r.id==='sector-3'),mats,beam);
 const relayMachine=L.STORY_PROPS.find(p=>p.id==='story-2-0'&&p.kind==='turbine');
 const legacyCrane=(fn,args)=>{insideRelayCrane=true;try{return fn(...args);}finally{insideRelayCrane=false;}};
 const relayServices=renderRelayServices(L.ROOMS.find(r=>r.id==='sector-2'),L.STORY_PROPS,{box,beam,light,craneBox:(...a)=>legacyCrane(box,a),craneBeam:(...a)=>legacyCrane(beam,a)});
 const galleryRoom=L.ROOMS.find(r=>r.id==='sector-1');
 const galleryServices=renderGalleryServices(galleryRoom,L.STORY_PROPS,{box,light,beam:(...a)=>{
  // Separate only the 36 stock cable tubes. The main rack, hangers, lamps and all crossings are untouched.
  insideGalleryBatch=a[2]===.084&&a[4]==='cyl';
  try{return beam(...a);}finally{insideGalleryBatch=false;}
 }});
 const pinkRoom=L.ROOMS.find(r=>r.id==='sector-3');
 const pinkLegacy=(fn,args)=>{insidePinkService=true;try{return fn(...args);}finally{insidePinkService=false;}};
 renderPinkCradleService(L.STORY_PROPS,pinkRoom,{box,beam,serviceBox:(...a)=>pinkLegacy(box,a),serviceBeam:(...a)=>pinkLegacy(beam,a)});
 const memorial=L.STORY_PROPS.find(p=>p.kind==='memorial'&&p.sector===5);
 const memorialPart=(isolated,fn,args)=>{insideVeilleBatch=isolated;try{return fn(...args);}finally{insideVeilleBatch=false;}};
 renderWatchMemorial(L.STORY_PROPS,L.ROOMS,{
  box:(...a)=>memorialPart(!!memorial&&(a[1]>memorial.y+5||Math.abs(a[0]-memorial.x)>1.5),box,a),
  beam:(...a)=>memorialPart(!!memorial,beam,a),light
 });
 const lineSlots=[];
 renderLineHall(L.SKYLINE_TOWERS,{beam,light,box:(...a)=>{
  const housing=a[3]===1.64&&a[4]===.173&&a[5]===.58, lens=a[3]===1.42&&a[4]===.019&&a[5]===.425;
  if(housing)lineSlots.push(a.slice(0,3));
  insideLineBatch=housing||lens;
  try{return box(...a);}finally{insideLineBatch=false;}
 }});
 renderSeparationService(L.STORY_PROPS,L.ROOMS,{box,beam});
 const palettes={1:['bunker','aegis','warm'],2:['dark','steel','blue'],3:['ivory','pinkPanel','pink'],4:['dark','bluePanel','blue'],5:['bunker','aegis','warm'],7:['dark','pinkPanel','pink']};
 for(const r of L.ROOMS){const i=Number(r.id.split('-')[1]),y=r.height,p=palettes[i];const roof=i===3||i===7?'steel':'bunker';
  if(i===7){/* Custom barrel vault below. */}
  else if(i===3){/* Continuous PINK chamber crown above the original ceiling fittings. */}
  else box(r.x,y+r.h+.25,r.z,r.w+.4,.5,r.d+.4,roof);
  if(i!==7)for(let k=-14;k<=14;k+=7)box(r.x+k,y+r.h-.24,r.z,.24,.42,r.d-.4,'steel');
  const ceiling=i===7?[]:finaleCeiling(r);ceilingFixtureCount+=ceiling.length;
  for(const c of ceiling){
   box(c.x,c.y,c.z,c.w,c.h,c.d,c.m);
   const v={blue:0x71d2ff,warm:0xffae6c,pink:0xf78cc0}[c.m];
   if(v)light(c.x,c.y-.23,c.z,v,27,12);
  }
 }
 // Keep all decorative geometry inside authoritative wall footprint. Leave doorway openings untouched.
 const watchFacades=attachM20WatchFacades(T,root,L.WALLS,L.ROOMS,mats,new GLTFLoader());
 for(const w of L.WALLS){const {x,z,y,h}=w,wide=w.w>w.d,len=wide?w.w:w.d,sector=Number(w.id.split('-')[1]),p=palettes[sector]||palettes[1],n=Math.ceil(len/3.25),step=len/n,angle=wide?0:Math.PI/2;
  const B=(u,v,depth,ww,hh,dd,m)=>box(x+(wide?u:depth),y+v,z+(wide?depth:u),wide?ww:dd,hh,wide?dd:ww,m);
  const insideWall=wide?-Math.sign(z-(sector===3?-45:sector===5?45:35)):-Math.sign(x-(sector===1?-140:sector===5?20:-60));
  B(0,.19,0,len,.38,.60,'concrete');B(0,h-.16,0,len,.32,.60,'steel');
  for(let j=0;j<n;j++){const u=-len/2+(j+.5)*step,window=(sector===3||sector===4||sector===7)&&j%3!==0;
    if(!window)B(u,h/2,0,step-.08,h-.7,.34,p[0]);
    if(window){const pane=mesh(new T.BoxGeometry(wide?step-.30:.16,h-2.7,wide?.16:step-.30),glass,x+(wide?u:0),y+(h+.4)/2,z+(wide?0:u));pane.name='Vitrage blindé / '+w.id;B(u,1.15,0,step-.12,1.8,.56,p[1]);B(u,h-.63,0,step-.12,.64,.56,p[1]);}
    else for(const q of [-1,1]){if(q===watchFacades.outerSide.get(w.id))continue;
     insideRelayFace=sector===2&&q===insideWall;insideSeparationFace=sector===1&&q===insideWall;insidePinkInterior=sector===3&&q===insideWall;insideWatchInterior=sector===5&&q===insideWall;
     try{B(u,2.1,q*.22,step-.24,3.45,.11,p[0]);B(u,4.84,q*.22,step-.24,1.78,.11,p[1]);B(u,.79,q*.22,step-.18,.55,.12,'dark');B(u,3.93,q*.25,step-.18,.09,.07,'steel');
     if(j%3===0){B(u,2.3,q*.28,step*.65,1.1,.04,'dark');for(let k=0;k<7;k++)B(u,1.88+k*.14,q*.30,step*.59,.045,.025,'steel');}
     if(j%3===1){B(u,4.7,q*.28,step*.68,.83,.04,'dark');B(u,4.7,q*.30,step*.56,.63,.025,p[1]);B(u+step*.22,4.7,q*.31,.09,.42,.025,'steel');}
     if(j%3===2&&sector!==5){B(u,1.25,q*.28,step*.70,.72,.035,'scorch');}
     }finally{insideRelayFace=false;insideSeparationFace=false;insidePinkInterior=false;insideWatchInterior=false;}
    }
    B(u-step/2+.10,h/2,0,.20,h-.32,.60,'steel');for(const q of [-1,1])for(const v of [1.03,3.73,h-.43])B(u-step/2+.12,v,q*.287,.065,.065,.022,'dark');
  }
  B(len/2-.1,h/2,0,.20,h-.3,.60,'steel');
 }
 // Functional equipment, no random objects in the path.
 geo.profiledCover=coverGeometry(T);
 for(const wall of L.WALLS)if(!watchFacades.outerSide.has(wall.id))facadeTrim(box,wall,{compact});
 const authoredSpaces=L.chapterSpaces(),dressSpaces=gallerySpacePlan(refugeSpacePlan(authoredSpaces)),roomPlans=planLateRooms(dressSpaces,20),dressedIds=new Set(roomPlans.map(f=>f.id));
 renderCampaignSpaces({...authoredSpaces,furniture:dressSpaces.furniture.filter(f=>!dressedIds.has(f.id))},{box,beam,light,compact,floors:L.FLOORS});
 const refuge=attachM20Refuge(T,root,authoredSpaces,{box,beam,light,mesh,geo,mats,steelSurface:steel});
 const gallery=attachM20Gallery(T,root,authoredSpaces,{box,beam,light,mesh,geo,mats,steelSurface:steel});
 const serverLooms=attachServerCableLooms(T,root,20,L,{compact,machines:true});
 const roomFurniture=renderFurnitureList(T,roomPlans,{geo,mats,mesh(g,m,x,y,z){const o=mesh(g,m,x,y,z);detail?.add(o,'furniture');return o;}});
 const lastOutpostRoofs=attachM20LastOutpostRoofs(T,authoredSpaces,{mats,mesh});
 for(const p of L.PROPS){const {x,y,z,w,d,h,material:k}=p;if(dressMechanical(p,{box,cyl,beam,compact}))continue;if(dressScientific(p,{box,cyl,beam,compact}))continue;
  if(k==='medbed'){box(x,y+.22,z,3.0,.3,2.2,'dark');box(x,y+.56,z,2.1,.42,1.25,'steel');box(x,y+.87,z,3.35,.18,1.62,'steel');box(x,y+1.02,z,3.18,.18,1.52,'ceramic');box(x-1.15,y+1.17,z,.62,.18,1.42,'ceramic');for(const q of [-1,1]){beam([x-1.05,y+1.28,z+q*.81],[x+1.05,y+1.28,z+q*.81],.055,'steel','cyl');}box(x+1.35,y+1.4,z-.5,.40,.6,.35,'dark');box(x+1.35,y+1.4,z-.30,.31,.43,.035,'blue');}else if(k==='pod'){cyl(x,y+.25,z,1.35,.5,'dark');cyl(x,y+3.02,z,1.25,.45,'steel');mesh(new T.CylinderGeometry(1.12,1.12,2.5,24,1,true),glass,x,y+1.62,z);inst('sphere','blue',x,y+2.15,z,.30,.34,.30);cyl(x,y+1.2,z,.32,1.4,'blue');for(const q of [-1,1]){box(x+q*1.13,y+1.6,z,.14,2.8,.14,'steel');tube([x+q*1.0,y+.6,z+.28],[x+q*1.0,y+2.6,z+.28],'blue');}light(x,y+2,z,0x4accff,16,8);}
  else if(k==='rack'){dressServerRack(p,{box,cyl,beam,compact});}
  else if(k==='gate'){box(x,y+1.65,z,w,3.3,d,'dark');for(const q of [-1,1]){box(x+q*1.6,y+1.7,z+.8,.25,3.2,.3,'steel');tube([x+q*1.6,y+.3,z+1],[x+q*1.6,y+3,z+1],'pink');}}
  else if(k==='cover'){const height=Math.min(h,1.56);inst('profiledCover','concrete',x,y,z,w,height,d);coverDetail(box,x,y,z,w,height,d,{compact});}
  else{for(const q of [-1,1])box(x+q*1.45,y+.48,z,.65,.95,d*.78,'dark');box(x,y+1.02,z,w,.16,d,'steel');box(x,y+1.65,z-.65,w*.63,1.05,.18,'dark');box(x,y+1.65,z-.53,w*.57,.88,.035,'blue');for(let j=0;j<9;j++)box(x-w*.34+j*w*.085,y+1.13,z+.35,.12,.03,.28,'rubber');}
 }

 // Detailed industrial families with bounded dimensions and physical subcomponents.
 geo.chamfer=new T.BoxGeometry(1,1,1,4,4,4);{const p=geo.chamfer.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3(p.getX(i),p.getY(i),p.getZ(i)),c=v.clone().clampScalar(-.42,.42),a=v.sub(c).normalize().multiplyScalar(.08).add(c);p.setXYZ(i,a.x,a.y,a.z);}geo.chamfer.computeVertexNormals();}
 const rounded=(x,y,z,w,h,d,m)=>inst('chamfer',m,x,y,z,w,h,d);
 const cabinetSlots=[];
 for(const p of [...L.EQUIPMENT,...L.FIXTURES]){const {x,y,z,w,d,h,material:k}=p;
  insideRefugeCabinets=isRefugeCabinet(p);
  if(insideRefugeCabinets)cabinetSlots.push([x,y,z]);
  const dressed=dressServiceEquipment(p,{box:rounded,cyl,beam,compact});
  insideRefugeCabinets=false;
  if(dressed)continue;if(dressMechanical(p,{box:rounded,cyl,beam,compact}))continue;if(dressScientific(p,{box:rounded,cyl,beam,compact}))continue;const B=(a,b,c,ww,hh,dd,m='steel')=>rounded(x+a,y+b,z+c,ww,hh,dd,m);
  const C=(a,b,c,r,hh,m='steel')=>cyl(x+a,y+b,z+c,r,hh,m);for(const q of [-1,1])for(const v of [-1,1])B(q*w*.36,.12,v*d*.34,.30,.24,.34,'rubber');
  if(k==='medbed'){B(0,.25,0,2.9,.35,2,'dark');B(0,.68,0,2.2,.56,1.15,'steel');B(0,1.04,0,3.08,.20,1.45,'ceramic');B(-.95,1.24,0,.72,.20,1.37,'ceramic');for(const q of [-1,1])B(0,1.27,q*.78,2.5,.10,.10,'steel');B(1.27,1.48,-.44,.36,.66,.35,'dark');B(1.27,1.52,-.24,.28,.40,.035,'blue');}else if(k==='coolant'){C(0,1.1,0,.95,1.9,'steel');C(0,.24,0,1.03,.25,'dark');C(0,2.06,0,1.03,.18,'dark');C(0,2.3,0,.27,.30,'steel');for(const q of [-1,1]){C(q*1.28,1.0,0,.19,1.65,'copper');B(q*1.28,1.95,0,.44,.16,.38,'steel');}B(0,1.1,1.0,.85,.43,.10,'dark');B(0,1.1,1.07,.71,.32,.035,'blue');}
  else if(k==='generator'||k==='transformer'){B(0,.82,0,3.05,1.35,2.4,'dark');B(0,1.6,0,2.8,.30,2.2,'steel');for(let i=0;i<9;i++){B(-1.2+i*.30,.85,1.23,.12,1.12,.11,'steel');}for(const q of [-1,1]){C(q*.82,1.97,0,.20,.60,'ceramic');for(let i=0;i<5;i++)C(q*.82,1.74+i*.11,0,.28,.06,'ceramic');C(q*.82,2.27,0,.08,.16,'copper');}B(0,.72,1.29,.61,.34,.07,'yellowPaint');}
  else if(k==='antenna'){C(0,.26,0,1.0,.36,'dark');C(0,1.0,0,.20,1.65,'steel');const dish=mesh(new T.SphereGeometry(1.05,24,12,0,Math.PI*2,0,Math.PI*.36),mats.steel,x,y+1.65,z);dish.rotation.x=Math.PI*.26;dish.scale.set(1, .50,1);for(const q of [-1,1])beam([x+q*.71,y+1.82,z],[x,y+2.28,z+.32],.07,'steel','cyl');B(0,2.27,.32,.24,.24,.29,'dark');}
  else if(k==='barrier'){B(0,.18,0,3.1,.3,1.9,'concrete');for(const q of [-1,1]){B(q*1.22,.81,0,.44,1.22,.46,'steel');B(q*1.22,1.48,0,.31,.12,.31,'warm');}for(let i=0;i<5;i++)B(-1.1+i*.55,.76,0,.50,.24,.16,i%2?'dark':'yellowPaint');}
  else if(k==='utility'){B(0,1.05,0,2.7,1.85,1.65,'dark');B(0,1.06,.84,2.45,1.63,.08,'steel');B(0,1.1,.90,.035,1.60,.04,'dark');for(const q of [-1,1]){B(q*.18,1.05,.95,.06,.25,.05,'rubber');for(let i=0;i<6;i++)B(q*.68,.54+i*.085,.91,.68,.035,.035,'dark');}}
  else{B(0,.83,0,3.05,1.4,2.35,'dark');for(const q of [-1,1]){B(q*1.30,.82,0,.17,1.5,2.4,'steel');B(0,1.29,q*1.19,2.95,.13,.055,'yellowPaint');for(let j=0;j<6;j++)B(-1.1+j*.44,.80,q*1.20,.075,.86,.065,'steel');}B(0,1.53,0,3.05,.16,2.35,'steel');}
 }
 const skyline=attachM20Skyline(T,{root,rooms:L.ROOMS,floors:L.FLOORS,mats,geo,compact});
 // Complexe CONVERGENCE : halle, fosse technique, façades des niveaux inférieurs, garde-corps, cœur et colonnes de calcul.
 const lab=attachM20Lab(T,{root,L,mats,compact});
 // The existing consoles and pods now have visible housings, cable connectors, fasteners and panel seams.
 for(const p of L.PROPS){const {x,y,z,w,d,material:k}=p;
  if(k==='pod'){for(const q of [-1,1]){pipe([x+q*1.32,y+.24,z-.55],[x+q*1.32,y+2.84,z-.55],.085);box(x+q*1.22,y+.48,z+.7,.27,.26,.20,'dark');}for(let i=0;i<8;i++){const a=i*Math.PI/4;box(x+Math.cos(a)*1.06,y+.51,z+Math.sin(a)*1.06,.16,.09,.16,'steel');}}
  else if(k==='rack'){for(const q of [-1,1]){box(x+q*.95,y+3.19,z,1.52,.13,2.35,'steel');for(let i=0;i<4;i++)box(x+q*.95,y+3.28,z-.65+i*.42,1.15,.04,.085,'rubber');for(let i=0;i<6;i++)box(x+q*.95+.48,y+.40+i*.42,z+1.38,.055,.10,.035,'rubber');}}
  else if(k==='desk'||k==='terminal'){rounded(x,y+1.18,z-.57,w*.67,.18,.28,'dark');for(const q of [-1,1]){box(x+q*w*.30,y+1.16,z+.40,.19,.08,.20,'dark');box(x+q*w*.30,y+1.22,z+.40,.12,.045,.13,'green');}pipe([x+w*.32,y+.14,z-.9],[x+w*.32,y+1.0,z-.9],.045);}
 }




// Bespoke narrative assets. Every floor-standing model has an authoritative collision envelope.
 const metalAtlas=createM20MetalAtlas(T,{compact});
 const workshop=createM20Workshop(T,root,{metalAtlas});
 let relayTurbine;
 const relayFallback=[legacyRelayFaces],sepInteriorFallback=[legacySeparationFaces],pinkInteriorFallback=[legacyPinkInterior],watchInteriorFallback=[legacyWatchInterior];
 for(const p of L.STORY_PROPS){const {x,y,z,w,d,h,kind:k}=p;
 const kit=workshop.add(p);
 if(kit){
  if(p.id==='story-2-1'||p.id==='story-2-2')relayFallback.push(kit.root);
  if(p.id==='story-1-0'||p.id==='story-1-1')sepInteriorFallback.push(kit.root);
  if(p.id==='story-3-2')pinkInteriorFallback.push(kit.root);
  if(p.id==='story-5-1'||p.id==='story-5-2')watchInteriorFallback.push(kit.root);
  if(k==='memorial')essentialSign(kit.root,M20_MEMORIAL_TEXT,M20_MEMORIAL_PLATE);
  continue;
 }
 if(k==='turbine'){relayTurbine=mountRelayTurbine(T,root,p,{metalAtlas});continue;}const B=(u,v,s,ww,hh,dd,m='steel')=>rounded(x+u,y+v,z+s,ww,hh,dd,m);const C=(u,v,s,r,hh,m='steel')=>cyl(x+u,y+v,z+s,r,hh,m);const P=(a,b,r=.09)=>pipe([x+a[0],y+a[1],z+a[2]],[x+b[0],y+b[1],z+b[2]],r);
 const foot=()=>{for(const q of [-1,1])for(const v of [-1,1])B(q*w*.34,.12,v*d*.34,.32,.24,.32,'rubber');};
 insideChamberBatch=k==='separator'&&p.sector===7;
 const pinkCradle=k==='cradle'&&p.sector===3;insidePinkInterior=pinkCradle;
 foot();
 if(k==='fielddesk'||k==='memorydesk'||k==='workbench'){for(const q of [-1,1]){B(q*w*.40,.52,0,.18,1.04,d*.76,'steel');B(q*w*.31,.63,-.3,.44,.18,d*.65,'dark');}B(0,1.11,0,w*.94,.16,d*.80,k==='workbench'?'steel':'wood');B(-.76,1.22,.18,.53,.06,.70,'paper');B(-.65,1.27,.21,.12,.035,.46,'dark');B(.55,1.26,.48,.42,.21,.34,'aegis');C(.78,1.45,.50,.095,.29,'ceramic');B(.65,1.79,-.64,1.20,.74,.14,'dark');B(.65,1.79,-.55,1.06,.61,.025,k==='memorydesk'?'blue':'glass');B(.65,1.18,-.65,.44,.18,.50,'steel');for(let j=0;j<6;j++)B(.17+j*.16,1.23,.1,.12,.035,.20,'rubber');B(-1.1,1.48,-.55,.55,.65,.48,'aegis');}
 else if(k==='bunk'||k==='bench'){for(const q of [-1,1]){B(q*w*.37,.43,0,.22,.86,d*.78,'steel');B(q*w*.36,.84,-d*.31,.24,.18,.25,'steel');}B(0,.83,0,w*.92,.15,d*.67,'aegis');B(0,.99,0,w*.87,.19,d*.62,'blanket');B(-w*.32,1.13,0,.58,.21,d*.53,'fabric');B(w*.15,1.12,.08,w*.39,.18,d*.57,'fabric');for(let j=0;j<4;j++)B(w*.01+j*.24,1.23,.10,.025,.018,d*.49,'blanket');B(w*.34,.38,0,.73,.55,.72,'dark');}
 else if(k==='radio'){B(0,.7,0,w*.88,1.24,d*.74,'aegis');B(0,1.45,-.25,w*.75,.30,d*.58,'steel');B(0,1.71,-.23,1.35,.38,.58,'dark');B(-.38,1.73,.07,.62,.21,.035,'green');for(let j=0;j<5;j++)C(.12+j*.19,1.73,.12,.054,.08,'rubber');P([.65,1.85,-.53],[.65,2.84,-.53],.055);B(-.7,1.82,-.4,.36,.22,.42,'dark');}
 else if(k==='spool'){const drum=mesh(new T.CylinderGeometry(.89,.89,1.54,24),mats.cable,x,y+1.22,z);drum.rotation.z=Math.PI/2;for(const q of [-1,1]){const m=mesh(new T.CylinderGeometry(1.13,1.13,.14,24),mats.steel,x+q*.82,y+1.22,z);m.rotation.z=Math.PI/2;}for(let j=0;j<9;j++){const o=mesh(new T.TorusGeometry(.91,.042,5,24),mats.rubber,x-.66+j*.16,y+1.22,z);o.rotation.y=Math.PI/2;}B(0,.14,0,2.3,.27,2.2,'aegis');}
 else if(k==='pump'||k==='turbine'){B(0,.30,0,w*.91,.42,d*.85,'concrete');const m=mesh(new T.CylinderGeometry(k==='turbine'?1.24:.84,k==='turbine'?1.24:.84,w*.58,32),mats.steel,x,y+1.53,z);m.rotation.z=Math.PI/2;for(const q of [-1,1]){const o=mesh(new T.CylinderGeometry(k==='turbine'?1.30:.92,k==='turbine'?1.30:.92,.19,32),mats.dark,x+q*w*.31,y+1.53,z);o.rotation.z=Math.PI/2;}for(let j=0;j<10;j++){const a=j*Math.PI/5;beam([x-w*.26,y+1.53+Math.cos(a)*.79,z+Math.sin(a)*.79],[x+w*.26,y+1.53+Math.cos(a)*.79,z+Math.sin(a)*.79],.10,'dark');}P([-.6,1.7,-.60],[-.6,h-.28,-.60],.23);P([-.6,h-.28,-.60],[w*.30,h-.28,-.60],.23);B(w*.31,.83,.62,.66,.84,.68,'bluePanel');C(w*.31,1.35,.62,.17,.10,'steel');}
 else if(k==='breaker'||k==='battery'||k==='archive'){B(0,.17,0,w*.90,.32,d*.84,'concrete');for(const q of [-1,1]){B(q*w*.24,h*.49,0,w*.43,h*.80,d*.80,'dark');B(q*w*.24,h*.49,d*.40,w*.40,h*.73,.08,k==='archive'?'bluePanel':'aegis');for(let j=0;j<8;j++)B(q*w*.24,h*.18+j*h*.075,d*.45,w*.32,.095,.04,'steel');for(let j=0;j<3;j++)B(q*w*.24-.21,h*.81-j*.12,d*.46,.065,.055,.03,j===1?'green':k==='archive'?'blue':'warm');B(q*w*.24+.29,h*.54,d*.46,.10,.28,.06,'rubber');}B(0,h*.94,0,w*.89,.14,d*.82,'steel');}
 else if(k==='cradle'||k==='separator'){C(0,.31,0,1.42,.58,'dark');C(0,.70,0,1.24,.16,'steel');C(0,h-.22,0,1.32,.40,'steel');const g=mesh(new T.CylinderGeometry(1.08,1.08,h-1.18,32,1,true),glass,x,y+h*.52,z);g.name='Chambre de synchronisation';for(let j=0;j<6;j++){const a=j*Math.PI/3,xx=Math.cos(a)*1.25,zz=Math.sin(a)*1.25;B(xx,h*.52,zz,.14,h-.72,.14,'steel');if(j%2===0){insidePinkInterior=false;try{tube([x+xx,y+.82,z+zz],[x+xx,y+h-.48,z+zz],p.id.endsWith('-0')?'pink':'blue');}finally{insidePinkInterior=pinkCradle;}}}for(const q of [-1,1])P([q*1.1,.55,-.5],[q*1.1,h-.36,-.5],.13);ring(x,y+1.0,z,.83,.055,p.id.endsWith('-0')?'pink':'blue',32);insideChamberBatch=false;insidePinkInterior=false;}
 else if(k==='display'||k==='memorial'){B(0,.24,0,w*.89,.48,d*.79,'concrete');B(0,1.02,-.30,w*.75,1.08,.55,'dark');B(0,2.17,-.42,w*.82,1.44,.26,'steel');B(0,2.17,-.25,w*.72,1.24,.035,k==='display'?'bluePanel':'dark');for(const q of [-1,1]){B(q*.75,2.17,-.22,.64,.93,.035,q<0?'pinkPanel':'bluePanel');B(q*.75,1.70,-.18,.53,.055,.035,q<0?'pink':'blue');}for(let j=0;j<3;j++){B(-.60+j*.54,.59,.50,.35,.09,.41,'paper');}C(.95,.72,.58,.095,.27,'warm');}
 else if(k==='wreck'){
  // AEGIS abandoned utility truck: separate sculpted bodywork, wheel assemblies and exposed engine.
  const shell=(outline,width,offset,material)=>{
   const sh=new T.Shape();outline.forEach(([u,v],i)=>i?sh.lineTo(u*w,v*h):sh.moveTo(u*w,v*h));sh.closePath();
   const g=new T.ExtrudeGeometry(sh,{depth:width*d,steps:1,bevelEnabled:true,bevelSegments:1,bevelSize:.035,bevelThickness:.035});g.translate(0,0,-width*d/2);
   return mesh(g,mats[material],x,y,z+offset*d);
  };
  B(0,h*.15,0,w*.92,h*.10,d*.69,'dark');
  shell([[-.46,.20],[-.46,.35],[-.36,.39],[-.28,.65],[-.06,.68],[.07,.39],[.10,.23]],.65,0,'aegis');
  shell([[-.05,.22],[-.05,.38],[.11,.42],[.24,.37],[.46,.28],[.46,.21]],.64,0,'scorch');
  for(const q of [-1,1]){
   for(const u of [-.30,.30]){
    const o=mesh(new T.CylinderGeometry(h*.19,h*.19,d*.105,compact?14:22),mats.rubber,x+u*w,y+h*.19,z+q*d*.365);o.rotation.x=Math.PI/2;
    const hub=mesh(new T.CylinderGeometry(h*.095,h*.095,.055,12),mats.steel,x+u*w,y+h*.19,z+q*d*.425);hub.rotation.x=Math.PI/2;
   }
   shell([[-.32,.40],[-.25,.60],[-.09,.62],[-.02,.42]],.012,q*.337,'glass');
   B(-w*.21,h*.37,q*d*.337,w*.18,h*.022,.035,'steel');
   B(-w*.12,h*.35,q*d*.35,w*.075,.055,.045,'rubber');
   beam([x+w*.08,y+h*.28,z+q*d*.28],[x+w*.40,y+h*.37,z+q*d*.29],.085,'steel','cyl');
   B(w*.43,h*.28,q*d*.25,w*.075,h*.065,d*.07,'redPaint');
  }
  for(let i=0;i<5;i++)B(w*(.17+i*.047),h*.35,0,w*.027,h*.08,d*.42,'steel');
  B(w*.27,h*.42,0,w*.23,h*.09,d*.29,'dark');
  beam([x+w*.12,y+h*.38,z-d*.19],[x+w*.42,y+h*.28,z-d*.19],.065,'copper','cyl');
  B(-w*.45,h*.21,0,w*.07,h*.08,d*.72,'steel');
 }
 else if(k==='barricade'){B(0,.42,0,w*.92,.84,d*.65,'concrete');B(0,.95,0,w*.87,.22,d*.48,'steel');for(const q of [-1,1]){B(q*w*.36,1.20,0,.21,.50,d*.55,'dark');B(q*w*.36,1.51,0,.23,.13,.23,'warm');}for(let j=0;j<6;j++)B(-w*.36+j*w*.14,.74,d*.33,.32,.14,.04,j%2?'dark':'yellowPaint');}
 else if(k==='robotarm'){C(0,.32,0,1.08,.58,'dark');C(0,.76,0,.75,.35,'steel');const A=[x,y+.90,z],D=[x-.8,y+2.57,z-.45],E=[x+.76,y+3.53,z],F=[x+1.3,y+2.66,z+.32];for(const [a,b] of [[A,D],[D,E],[E,F]])beam(a,b,.30,'steel');for(const a of [D,E,F])inst('sphere','dark',...a,.32,.32,.32);B(1.30,2.44,.32,.22,.33,.28,'dark');for(const q of [-1,1])B(1.3+q*.19,2.22,.32,.13,.31,.12,'steel');P([-.23,.5,-.45],[-.23,1.4,-.45],.11);}
 }
 // Existing overhead lights stay; no painted titles repeated on the floors.
 for(const [i,f] of L.FLOORS.entries()){
 if(i===0||i===6||i===8){for(const q of [-1,1]){const xx=f.x+q*12,zz=f.z+15;box(xx,15.5,zz,.12,.12,.12,'dark');light(xx,15.5,zz,i===8?0xa4caff:0xffc18a,20,13);}}
 }

 // Physical stations and gates share the collision geometry declared in the level layout.
 const commandStations=new Map(),gateMeshes=new Map();let pulseResonance=false;
 function localBox(g,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),typeof m==='string'?mats[m]:m);o.position.set(x,y,z);g.add(o);return o;}
 for(const p of L.DEVICES){const g=new T.Group();g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;g.name='Commande / '+p.label;root.add(g);
 localBox(g,0,.09,0,.90,.18,.90,'concrete');localBox(g,0,.61,0,.56,.87,.54,'dark');localBox(g,0,1.12,0,.90,.24,.78,'steel');localBox(g,0,1.31,-.16,.83,.29,.34,'dark');
 const color=p.kind==='pink'?0xff64ae:p.kind==='blue'?0x64caff:0xf1bd69,lever=new T.Group();lever.position.set(0,1.255,.23);g.add(lever);
 if(p.kind==='switch'){localBox(g,0,1.252,.24,.22,.025,.22,'rubber');localBox(lever,0,.12,0,.085,.23,.085,'steel');localBox(lever,0,.24,0,.23,.09,.11,'red');}
 else{localBox(lever,0,.055,0,.20,.11,.19,p.kind==='pink'?'pink':p.kind==='blue'?'blue':'green');for(let i=0;i<4;i++)localBox(g,-.30+i*.20,1.245,.35,.11,.025,.10,'rubber');}
 for(const q of [-1,1])for(const v of [-1,1])localBox(g,q*.36,1.251,v*.31,.055,.025,.055,'steel');
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#14232e';ctx.fillRect(0,0,512,128);ctx.fillStyle='#e4edf1';ctx.font='bold 30px '+DOTO_CANVAS;ctx.fillText(p.label,12,42,488);ctx.font='650 21px '+DOTO_CANVAS;ctx.fillStyle='#90b9ce';ctx.fillText('AEGIS / COMMANDE LOCALE',12,93,488);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;textures.push(tx);
 const panel=new T.Mesh(new T.PlaneGeometry(.78,.195),new T.MeshBasicMaterial({map:tx}));panel.position.set(0,1.31,.018);g.add(panel);
 const lampMat=new T.MeshBasicMaterial({color:0x46535e,toneMapped:false});localBox(g,.32,1.48,-.08,.12,.065,.12,lampMat);
 commandStations.set(p.id,{g,lever,lampMat,color,done:false,active:false,engaged:false});
 }
 const memorySupportPosts=L.STRUCTURE_POSTS.filter(p=>p.id.startsWith('post-link-3-'));
 for(const p of L.STRUCTURE_POSTS){
  const memory=p.id.startsWith('post-link-3-'),h=memory?4.76:p.h;
  insideMemorySupport=memory;
  try {box(p.x,p.y+.16,p.z,.85,.32,.85,'concrete');box(p.x,p.y+h/2,p.z,p.w,h,p.d,'steel');box(p.x,p.y+h-.12,p.z,.85,.24,.85,'dark');}
  finally{insideMemorySupport=false;}
 }
 // Covered grounded connections; repeated beams and utility trays, not floating platforms.
 const relayFinish=new T.MeshStandardMaterial({color:0x9aa7ad,roughness:.74,metalness:.10,emissive:0x394550,emissiveIntensity:.38});
 const relayVent=new T.Mesh(new T.CylinderGeometry(.235,.32,.49,compact?9:16),relayFinish);
 relayVent.position.set(-67.6,14.61,17.47);relayVent.rotation.x=Math.PI/2;relayVent.name='M20 / diffuseur du relais';root.add(relayVent);
 const relayCuff=new T.Mesh(new T.TorusGeometry(.23,.042,5,compact?10:16),relayFinish);relayCuff.position.set(-67.6,14.61,17.727);root.add(relayCuff);
 const relayGrille=new T.Mesh(new T.CircleGeometry(.21,12),mats.dark);relayGrille.position.set(-67.6,14.61,17.725);root.add(relayGrille);
 for(let i=0;i<5;i++){
  const h=(i-2)*.076,w=.37*Math.sqrt(1-(h/.202)**2);
  box(-67.6,14.61+h,17.75,w,.027,.039,i%2?'paint':'steel');
 }
 const memoryGalleryShell=attachM20MemoryGallery(T,root,L.BRIDGES,mats,{loader:new GLTFLoader(),supports:legacyMemorySupports,posts:memorySupportPosts});
 const memoryFixtureSlots=[];
 renderM20MemoryGalleryFinish(L.BRIDGES,L.ROOMS,{box,beam,light,fixtureBox:(...a)=>{
  if(a[3]===1.96)memoryFixtureSlots.push(a.slice(0,3));
  insideMemoryFixture=true;try{return box(...a);}finally{insideMemoryFixture=false;}
 }});
 for(const f of L.BRIDGES){if(f.id==='link-7'||f.id==='link-3')continue;const along=f.w>f.d?'x':'z',len=along==='x'?f.w:f.d;for(let v=-len/2+27;v<=len/2-27;v+=9){const x=f.x+(along==='x'?v:0),z=f.z+(along==='z'?v:0);box(x,17.05,z,along==='x'?.44:12,.45,along==='z'?.44:12,'steel');tube([x+(along==='z'?-4:0),16.75,z+(along==='x'?-4:0)],[x+(along==='z'?4:0),16.75,z+(along==='x'?4:0)],'warm');}
 for(const q of [-1,1]){const a=[f.x+(along==='x'?-len/2+21:q*5.7),16.8,f.z+(along==='z'?-len/2+21:q*5.7)],b=[f.x+(along==='x'?len/2-21:q*5.7),16.8,f.z+(along==='z'?len/2-21:q*5.7)];pipe(a,b,.10);}
 box(f.x,17.42,f.z,along==='x'?len-42:11.8,.22,along==='z'?len-42:11.8,'dark');
 }
 const gateParts=armoredGateParts({compact});
 for(const p of L.GATES){
  const g=new T.Group();g.position.set(p.x,12,p.z);g.rotation.y=p.axis==='x'?Math.PI/2:0;root.add(g);g.name=p.id;
  const frame=new T.Group(),leaf=new T.Group(),widthScale=(p.halfWidth??4.2)/4.2;g.add(frame,leaf);
  const fallback=[];
  // Batch by material within each of the two independently moving assemblies.
  for(const [parent,parts] of [[frame,gateParts.fixed],[leaf,gateParts.moving]]){
   const groups=new Map(),geom=new T.BoxGeometry(1,1,1),pose=new T.Object3D();
   for(const a of parts){if(!groups.has(a.m))groups.set(a.m,[]);groups.get(a.m).push(a);}
   for(const [m,list] of groups){const mesh=new T.InstancedMesh(geom,mats[m],list.length);list.forEach((a,i)=>{pose.position.set(a.x*widthScale,a.y,a.z);pose.scale.set(a.w*widthScale,a.h,a.d);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);});mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.receiveShadow=true;parent.add(mesh);fallback.push(mesh);}
  }
  const lampMat=new T.MeshBasicMaterial({color:0xe65045,toneMapped:false});
  for(const q of [-1,1])localBox(g,0,4.82,q*.48,.45,.15,.06,lampMat);
  if(M20_GATE_SIGNS[p.id])essentialSign(g,M20_GATE_SIGNS[p.id],M20_GATE_PLATE);
  gateMeshes.set(p.id,{frame,leaf,widthScale,fallback,lampMat,open:false});
 }

const blenderGates=attachVeilleGates(gateMeshes,new GLTFLoader(),{compact});
const memoryOrbs=[],alarmLamps=[];let focal=null;const feature=L.MACHINES[0],lastFeature=L.MACHINES[1];
 for(const p of [feature]){const {x,y,z}=p;box(x,y+.22,z,p.w,.44,p.d,'dark');box(x,y+1,z,p.w-.4,1.15,p.d-.4,'steel');for(const q of [-1,1]){pipe([x+q*2,y+.6,z-1.8],[x+q*2,y+3.1,z-1.8],.14);box(x+q*2,y+1.65,z+1.8,.75,.35,.45,'dark');}}
 const fx=feature.x,fy=feature.y,fz=feature.z;
 // Two companion memory orbs, paired cradle and epilogue laser frame.
 const separationStructure=buildSeparationStructure(T,root,L,mats,{compact,light});
 const chamber=L.ROOMS.find(r=>r.id==='sector-7');
 const roomOrbs=[];for(const q of [-1,1]){const g=new T.Group();roomOrbs.push(g);g.position.set(105+q*1.35,14.5,-45);root.add(g);const o=new T.Mesh(new T.IcosahedronGeometry(.83,2),new T.MeshBasicMaterial({color:q<0?0xff67b1:0x61caff,wireframe:true}));g.add(o);g.add(new T.Mesh(new T.SphereGeometry(.38,16,12),mats[q<0?'pink':'blue']));memoryOrbs.push({g,y:14.5});}
 const ex=lastFeature.x,ez=lastFeature.z,ey=lastFeature.y;
 const updateCradle=renderDawnCradle(T,{x:ex,y:ey,z:ez,geo,mats,inst,box,cyl,beam,mesh,light,compact});
 const epilogue=createM20Epilogue(T,{low:compact});epilogue.root.position.set(ex,ey+1.24,ez);root.add(epilogue.root);
 const telemetry={mode:'veille',consented:false,closed:false,render:()=>{}};
 const cabin=authoredSpaces.furniture.find(p=>p.room==='sector-7'&&p.kind==='control');
 if(cabin){
  const c=document.createElement('canvas');c.width=512;c.height=160;
  const ctx=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;textures.push(tx);
  const room=authoredSpaces.rooms.find(p=>p.room==='sector-7');
  const rack=new T.Group();
  rack.position.set(cabin.x,cabin.y+2.20,room?room.z+room.d*.5-.28:cabin.z-.38);
  rack.rotation.y=Math.PI;root.add(rack);
  for(const q of [-1,1])localBox(rack,q*.46,-.064,-.096,.092,.331,.24,'steel');
  localBox(rack,0,0,0,1.20,.44,.10,'steel');localBox(rack,0,0,.058,1.13,.37,.043,'dark');
  const face=new T.Mesh(new T.PlaneGeometry(1.07,.335),new T.MeshBasicMaterial({map:tx,toneMapped:false}));face.position.z=.082;rack.add(face);
  const indicators=[];
  if(room){
   const wall=room.z+room.d*.5-.16,cablesY=cabin.y+.24;
   for(const [i,q] of [-1,1].entries()){
    const x=room.x+q*1.45,y=room.y+2.20;
    const module=new T.Group();module.position.set(x,y,wall);module.rotation.y=Math.PI;root.add(module);
    localBox(module,0,0,0,1.51,1.06,.15,'steel');localBox(module,0,.0,.086,1.32,.86,.04,'dark');
    for(const edge of [-1,1]){
     localBox(module,edge*.69,0,.12,.034,.91,.045,'steel');
     localBox(module,0,edge*.43,.119,1.30,.023,.042,'dark');
    }
    const lineMat=new T.MeshBasicMaterial({color:i?0x66bfff:0xff7db9,toneMapped:false});indicators.push(lineMat);
    for(let j=0;j<8;j++){
     const a=-.50+j*.142,n=Math.sin(j*.88+i*.9);
     const strip=localBox(module,a,n*.12,.124,.14,.025,.025,lineMat);strip.rotation.z=n*.45;
     localBox(module,a,-.22,.128,.046,.055+.13*(.5+n*.5),.019,j%2?'steel':'dark');
    }
    localBox(module,0,.31,.132,.58,.031,.028,lineMat);
    box(x,room.y+.83,wall,.20,1.64,.12,'steel');
    box(x,room.y+2.91,wall,.14,1.10,.12,'steel');
    for(const h of [.35,.90,1.44,2.68,3.19])box(x,room.y+h,wall-.07,.29,.075,.035,'dark');
    beam([x,cablesY,wall],[room.x,cablesY,wall],.080,'copper','cyl');
   }
  }
  telemetry.render=()=>{
   for(const [i,m] of indicators.entries())m.color.setHex(telemetry.mode==='fermé'?0x6b6465:telemetry.mode==='transfert'?(i?0x88d6ff:0xff8bbc):(i?0x578ca3:0x8e607e));
   ctx.fillStyle='#131729';ctx.fillRect(0,0,512,160);ctx.fillStyle='#d9e1f3';ctx.font='bold 21px '+DOTO_CANVAS;
   ctx.fillText('AEGIS  /  TÉLÉMÉTRIE',22,37);
   ctx.fillStyle=telemetry.mode==='fermé'?'#d2b693':telemetry.mode==='transfert'?'#ff88ba':'#8fcfe6';
   ctx.font='bold 35px '+DOTO_CANVAS;ctx.fillText(({veille:'EN VEILLE',transfert:'TRANSFERT',fermé:'CANAL FERMÉ'})[telemetry.mode],22,86);
   ctx.fillRect(22,109,telemetry.mode==='fermé'?84:telemetry.mode==='transfert'?447:259,10);
   ctx.fillStyle='#adb7ce';ctx.font='650 16px '+DOTO_CANVAS;ctx.fillText('GAB-1  /  CAR-14',22,142);tx.needsUpdate=true;
  };
  telemetry.render();
  void refreshDoto(()=>{if(!disposed)telemetry.render();});
  light(cabin.x,cabin.y+1.85,cabin.z-.80,0x92cce8,12,6);
 }
 function updateTelemetry(){
  const mode=telemetry.closed?'fermé':telemetry.consented||pulseResonance?'transfert':'veille';
  if(mode!==telemetry.mode){telemetry.mode=mode;telemetry.render();}
 }
 light(fx,fy+4,fz,0x66bfff,24,12);
 for(const r of L.ROOMS){const o=mesh(new T.SphereGeometry(.15,10,8),new T.MeshBasicMaterial({color:0x382122}),r.x,r.height+4.5,r.z+r.d/2+.1);alarmLamps.push(o);}

  // Mountain silhouettes and atmospheric sunset: soft haze rather than overtexturing.
 const skyCanvas=document.createElement('canvas');skyCanvas.width=1024;skyCanvas.height=512;const sc=skyCanvas.getContext('2d'),grad=sc.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#11192f');grad.addColorStop(.42,'#29334d');grad.addColorStop(.62,'#76506c');grad.addColorStop(.75,'#ce805e');grad.addColorStop(1,'#343348');sc.fillStyle=grad;sc.fillRect(0,0,1024,512);const skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;textures.push(skyTex);const sky=mesh(new T.SphereGeometry(800,32,16),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false,depthWrite:false}),0,30,0);

 let photoSky=false,disposed=false;
 const skyTask=new T.TextureLoader().loadAsync(new URL(VEILLE_SKY,import.meta.url).href).then(tex=>{
  if(disposed){tex.dispose();return;}
  tex.colorSpace=T.SRGBColorSpace;tex.repeat.x=-1;tex.offset.x=1;tex.updateMatrix(); textures.push(tex);
  sky.material.map=tex;sky.material.toneMapped=false;sky.material.needsUpdate=true;
  sky.rotation.y=.72;photoSky=true;
 }).catch(()=>{});
 applyExteriorAtmosphere(T,scene,20,{sky,photo:true});
 sky.userData.noWorldShadow=true;sky.frustumCulled=false;sky.renderOrder=-1000;
 const updateDawnWeather=attachDawnWeather(T,{sky,scene,sun,textures,compact,alive:()=>!disposed});
 // Ground is a contiguous sculpted mesh with mesa plateaux directly beneath registered walking surfaces.
 // Nonuniform mesh: exact 2 m gameplay grid, coarse distant mountains. Same triangle order as groundSample.
 const coords=(m)=>{const out=[];for(let v=-m;v< -190;v+=10)out.push(v);for(let v=-190;v<=190;v+=2)out.push(v);for(let v=200;v<=m;v+=10)out.push(v);return out;},xs=coords(190),zs=coords(190),verts=[],uvs=[],colors=[],indices=[];
 const compacted=new T.Color(0x8e8880),outer=new T.Color(0x696761);
 const bedding=createBeddingGrade(T,20);
 for(const z of zs)for(const x of xs){const y=L.groundSample(x,z),t=L.inside(x,z)?compacted:outer;verts.push(x,y,z);uvs.push(x/90,-z/90);const tone=bedding(t,x,y,z,!L.inside(x,z));colors.push(tone.r,tone.g,tone.b);}
 // Sous la halle, le relief n'est pas dessiné : la fosse, les dalles et les façades du laboratoire le remplacent (même grille physique).
 for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){if(inHall(xs[i],zs[j])&&inHall(xs[i+1],zs[j+1]))continue;const a=j*xs.length+i,b=a+xs.length,c=b+1,d=a+1;indices.push(a,b,d,b,c,d);}
 const terrain=new T.BufferGeometry();terrain.setAttribute('position',new T.Float32BufferAttribute(verts,3));terrain.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.setIndex(indices);terrain.computeVertexNormals();const ground=mesh(terrain,groundMat,0,0,0);ground.name='Massif / terrain continu';
 const ridge=applyBakedWesternRidge(applyBakedNorthernRidge(veilleRidges(L.groundSample,{compact}),{compact}),{compact}),rGeom=new T.BufferGeometry();
 rGeom.setAttribute('position',new T.Float32BufferAttribute(ridge.pos,3));
 rGeom.setAttribute('uv',new T.Float32BufferAttribute(ridge.uv,2));
 rGeom.setAttribute('color',new T.Float32BufferAttribute(ridge.color,3));
 rGeom.setIndex(ridge.idx);rGeom.computeVertexNormals();
 const ridgeMesh=mesh(rGeom,ridgeRocks,0,0,0);ridgeMesh.name='Contreforts stratifiés de Vesper';ridgeMesh.userData.noWorldShadow=true;
 // Voies de circulation en béton lissé (halle) puis vers la terrasse de l’aube ; elles suivent le sol réel.
 function trace(points,width,mat,tile,bias){
  const p=[],u=[],ix=[],samples=trailSamples(points,L.groundSample);
  for(const [j,s] of samples.entries()){
   for(const q of [-1,1]){
    const x=s.x+q*width*.5*s.nx,z=s.z+q*width*.5*s.nz;
    p.push(x,L.groundSample(x,z)+bias,z);u.push((q+1)*.5*width/tile,s.along/tile);
   }
   if(j){const v=j*2;ix.push(v-2,v,v-1,v-1,v,v+1);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
  const o=mesh(g,mat,0,0,0);o.name='Voie de la dernière veille / sol continu';
 }
 for(const [i,r] of L.EXPLORATION.entries())trace(r.points,SERVICE_WIDTH,mats.serviceRibbon,SERVICE_TILE,.012+i*.004);
 trace(L.STREET,ROAD_WIDTH,mats.roadRibbon,ROAD_TILE,.032);
 const dawnShoulders=attachDawnShoulders(T,root,L.BRIDGES,L.groundSample,{compact});
 const joint=veilleApronJoints(L);
 if(joint.length){
  const v=[],uv=[],idx=[];
  for(const {corners} of joint){const i=v.length/3;
   for(const q of corners){v.push(...q);uv.push(q[0]*2,-q[2]*2);}
   idx.push(i,i+1,i+2,i+1,i+3,i+2);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const o=mesh(g,mats.dark,0,0,0);o.name='Joints d’écoulement affleurants';
 }
 // Archive terminals are rendered once at the authoritative collision position below.
 // Sparse gravel and snow shoulder details, no continuous retaining boxes.
 for(const f of L.TERRACES)for(let i=0;i<12;i++){const x=f.x+(rnd()-.5)*f.w,z=f.z+(rnd()-.5)*f.d;box(x,L.groundSample(x,z)+.012,z,.28,.024,.22,'dark');}
 const mistC=document.createElement('canvas');mistC.width=mistC.height=128;const mc=mistC.getContext('2d'),mg=mc.createRadialGradient(64,64,2,64,64,64);mg.addColorStop(0,'rgba(195,202,224,.58)');mg.addColorStop(1,'rgba(195,202,224,0)');mc.fillStyle=mg;mc.fillRect(0,0,128,128);const mt=new T.CanvasTexture(mistC);textures.push(mt);const mm=new T.SpriteMaterial({map:mt,transparent:true,opacity:.38,depthWrite:false});const mist=[];for(let j=0;j<(compact?18:32);j++){const o=new T.Sprite(mm),x=(rnd()-.5)*430,z=(rnd()-.5)*400,y=-22+rnd()*15;o.position.set(x,y,z);o.scale.set(80+rnd()*45,19+rnd()*10,1);root.add(o);mist.push({o,x,y,z});}
 // Distant surveillance drones; no collision with player path.
 const drones=createPatrolFleet(T,mats,{compact,count:6});drones.forEach(g=>root.add(g));
 for(const it of L.objectiveStations()){if(it.automatic)continue;if(it.authored)continue;const station=createObjectiveStation(T,root,it,{chapter:20,low:compact,y:it.y??L.groundSample(it.x,it.z)});markers.set(it.id,{station,r:station.lamp,done:false,active:false});}
 for(const it of L.EXPLORATION_LOGS){const {x,z}=L.terminalPosition(it);const station=createObjectiveStation(T,root,{...it,x,z,log:true},{chapter:20,low:compact,y:L.groundSample(x,z),archive:true});markers.set(it.id,{station,r:station.lamp,done:false,active:false});}
 roofBatch=true;const veilleRoof=renderVeilleRoof(L,{box,beam,cyl},compact);roofBatch=false;
 let total=0,spatialParts=0;
 for(const [key,matrices] of batch){
  const [g,m]=key.split('|'),geoRef=geo[g],mat=mats[m];
  // Fill and glass overdraw go through their original ordering.
  const chunks=spatialBudget&&mat&&!mat.transparent?campaignInstanceSectors(matrices):[matrices];
  if(chunks.length>1)spatialParts+=chunks.length;
  for(const list of chunks){
   const o=new T.InstancedMesh(geoRef,mat,list.length);list.forEach((v,i)=>o.setMatrixAt(i,v));
   o.instanceMatrix.needsUpdate=true;o.receiveShadow=true;o.castShadow=!compact;
   o.computeBoundingSphere();o.updateMatrix();o.matrixAutoUpdate=false;o.name=key;(key.endsWith('|sep-legacy')?legacyChambers:key.endsWith('|veille-luminaires-legacy')?legacyVeilleLuminaires:key.endsWith('|ligne-legacy')?legacyLine:key.endsWith('|refuge-cabinets-legacy')?legacyRefugeCabinets:key.endsWith('|gallery-cables-legacy')?legacyGalleryCables:key.endsWith('|relay-crane-legacy')?legacyRelayCrane:key.endsWith('|pink-service-legacy')?legacyPinkServices:key.endsWith('|memory-fixtures-legacy')?legacyMemoryFixtures:key.endsWith('|memory-supports-legacy')?legacyMemorySupports:key.endsWith('|relay-faces-legacy')?legacyRelayFaces:key.endsWith('|separation-faces-legacy')?legacySeparationFaces:key.endsWith('|pink-interior-legacy')?legacyPinkInterior:key.endsWith('|watch-interior-legacy')?legacyWatchInterior:root).add(o);
   if(detail&&!largerBatches.has(key)&&['box','cyl','chamfer'].includes(g)){o.computeBoundingBox();detail.add(o,'fittings',o.boundingBox);}
  }
  total+=matrices.length;
 }
 const memoryFixtures=loadMemoryFixtures(T,root,memoryFixtureSlots,legacyMemoryFixtures,new GLTFLoader());
 const pinkServices=loadPinkServices(T,root,L.STORY_PROPS,pinkRoom,legacyPinkServices,new GLTFLoader());
 const watchInterior=attachWatchInterior(root,L.ROOMS.find(r=>r.id==='sector-5'),{walls:L.WALLS,story:L.STORY_PROPS,fallback:watchInteriorFallback,loader:new GLTFLoader()});
 const pinkInterior=attachPinkInterior(root,pinkRoom,{walls:L.WALLS,story:L.STORY_PROPS,fallback:pinkInteriorFallback,loader:new GLTFLoader()});
 const sepInterior=attachSeparationInterior(root,galleryRoom,{walls:L.WALLS,story:L.STORY_PROPS,fallback:sepInteriorFallback,loader:new GLTFLoader()});
 const relayInterior=attachRelayInterior(root,L.ROOMS.find(r=>r.id==='sector-2'),{walls:L.WALLS,story:L.STORY_PROPS,fallback:relayFallback,loader:new GLTFLoader()});
 const relayCrane=relayMachine&&relayServices.lifters?loadRelayCrane(root,relayMachine,legacyRelayCrane,new GLTFLoader()):null;
 const galleryCables=galleryRoom?loadGalleryCables(root,galleryRoom,legacyGalleryCables,new GLTFLoader()):null;
 const refugeCabinets=loadRefugeCabinets(T,root,cabinetSlots,legacyRefugeCabinets,new GLTFLoader());
 const ligneLights=loadDerniereLigne(T,root,lineSlots,legacyLine,new GLTFLoader());
 const veilleLights=memorial?loadVeilleLuminaires(root,memorial,legacyVeilleLuminaires,new GLTFLoader()):null;
 const chambers=loadSeparationChambers(root,legacyChambers,chamberSites(L.STORY_PROPS),new GLTFLoader());
 const convergence=createConvergenceArt(T,{scene:root,compact});
 let farewellState={active:false,quiet:false,elapsed:0},artQuiet=false,artFarewell=false,engaged;
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,loadHeroTexture,showcase:{x:-140,y:12,z:125}});let alert=false;
 function markDone(id,val=true){const d=commandStations.get(id);if(d){d.done=val;d.lampMat.color.setHex(val?0x65e9a1:d.engaged?0xffc65b:d.active?d.color:0x46535e);}const p=markers.get(id);if(p){p.done=val;if(p.station)p.station.setState(val,p.active,{palette:{done:0x74ffb7,active:0x50cfff,idle:0x384c62}});else p.r.material.color.setHex(val?0x74ffb7:p.active?0x50cfff:0x384c62);}if(id==='arena')alert=val;if(id==='truth'){telemetry.consented=val;updateTelemetry();}if(id==='s7-2'){telemetry.closed=val;for(const id of ['veille-calcul','veille-reprise-alimentation','veille-alimentation-convergence'])serverLooms.setCircuitPower(id,!val);updateTelemetry();for(const m of memoryOrbs)m.g.visible=!val;}}
 return {root,sun,auditArchitecture:()=>auditRenderedArchitecture(T,root,authoredSpaces.walls,dressSpaces.furniture),partner,ready:Promise.all([partner.ready,scanMaterials.ready,skyTask,updateDawnWeather.ready,convergence.ready,relayTurbine?.ready,watchRoofs.ready,watchFacades.ready,refuge.ready,gallery.ready,dawnPause.ready,refugeRecovery.ready]),convergence,mountFarewellHands:convergence.mountHands,prepareFarewell:convergence.prepareActors,setFarewell(state){farewellState=state;const quiet=!!state.quiet,active=!!state.active;if(quiet!==artQuiet){skyline.setQuiet(quiet);lab.setQuiet(quiet);separationStructure.update(quiet);}if(quiet!==artQuiet||active!==artFarewell){partner.setCompanionVisible?.(!quiet&&!active);for(const g of roomOrbs)g.visible=!quiet&&!active;}artQuiet=quiet;artFarewell=active;convergence.setFarewell(state);},setQuietRelays:convergence.setRelays,epilogueState:epilogue.stats,playEpilogue:epilogue.play,stopEpilogue(){epilogue.stop();const state=epilogue.stats();updateCradle(state);updateDawnWeather(state);},build(){},setDoor(id,open){const g=gateMeshes.get(id);if(g){g.open=open;g.leaf.scale.y=open?.05:1;g.leaf.position.y=open?4.38:0;g.lampMat.color.setHex(open?0x65e9a1:0xe65045);}},setLine(){},openPortal(){},adapt(){},markDone,setResonance(on){pulseResonance=on;updateTelemetry();},setEngaged(id){if(id===engaged)return;engaged=id;for(const [k,d] of commandStations){if(d.engaged===(k===id))continue;d.engaged=k===id;d.lampMat.color.setHex(d.done?0x65e9a1:d.engaged?0xffc65b:d.active?d.color:0x46535e);}},setAvailable(ids){for(const [id,d] of commandStations)d.active=ids.includes(id);for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player){tickObjectiveStations(markers,dt);workshop.update(camera);relayInterior?.update(camera);sepInterior?.update(camera);pinkInterior?.update(camera);watchInterior?.update(camera);if(camera)detail?.update(camera,{full:farewellState.active||!!camera.isArrayCamera});skyline.update(t);lab.update(t);standbyFX.update(t,camera,{enabled:!farewellState.quiet});for(const d of commandStations.values()){const target=d.done?-.62:d.engaged?-.38:.28;d.lever.rotation.x+=(target-d.lever.rotation.x)*Math.min(1,dt*12);}epilogue.update(dt);const dawn=epilogue.stats();updateCradle(dawn);if(dawn.active)updateDawnWeather(dawn);updateLights(t,player);convergence.update(t,dt);if(focal)focal.rotation.y=.12*Math.sin(t*.7);for(const m of memoryOrbs){m.g.position.y=m.y+.08*Math.sin(t*1.4);m.g.rotation.y=t*.3;m.g.scale.setScalar(pulseResonance?1+.10*Math.sin(t*4):1);}for(const m of alarmLamps)m.material.color.setHex(!farewellState.quiet&&alert&&Math.sin(t*5)>0?0xff3344:0x382122);for(let i=0;i<drones.length;i++){drones[i].visible=!farewellState.quiet;const a=t*.14+i*Math.PI/3;drones[i].position.set(-20+Math.cos(a)*112,40+i*3,-65+Math.sin(a)*95);drones[i].rotation.y=-a;animatePatrolRotors(drones[i],t);}mist.forEach((m,i)=>m.o.position.set(m.x+Math.sin(t*.08+i)*9,m.y,m.z));if(!farewellState.active)partner.update(t,dt,camera,{pulse:0});},stats:()=>({technicalFloor:technical.stats(),spatialParts,watchInterior:!!watchInterior?.loaded(),pinkInterior:!!pinkInterior?.loaded(),separationInterior:!!sepInterior?.loaded(),relayInterior:!!relayInterior?.loaded(),relayTurbine:!!relayTurbine?.loaded,workshop:workshop.stats(),metalMaps:metalAtlas.stats(),detail:detail?.stats(),skyline:skyline.stats,lab:lab.stats,serverCables:serverLooms.stats,roomFurniture,refuge:refuge.stats(),gallery:gallery.stats(),atmosphere:standbyFX.stats(),memoryGalleryShell:memoryGalleryShell.stats,watchFacades:{...watchFacades.stats,blender:watchFacades.loaded(),footings:watchFacades.footings()},lastOutpostRoofs:lastOutpostRoofs.stats,pinkHallCrown:pinkHallCrown.stats,watchRoofs:{...watchRoofs.stats,blender:watchRoofs.loaded()},convergence:convergence.stats(),dawn:updateDawnWeather.stats(),dawnShoulders:dawnShoulders.triangles(),dawnTerrace:!!dawnTerrace?.loaded(),dawnPause:dawnPause.stats(),refugeRecovery:refugeRecovery.stats(),galleryServices,relayServices,terracePavers:paving.count,veilleRoof,separationStructure:{ribs:separationStructure.ribs,canopySupports:separationStructure.canopySupports,batches:separationStructure.batches,triangles:separationStructure.triangles,quiet:separationStructure.quiet},photoSky,apronJoints:joint.length,ridges:ridge.count,roofBatches:[...batch.keys()].filter(k=>k.includes('|veille-')).length,mountedSignCount:worldSigns.length,signTitles:worldSigns.map(s=>s.userData.m20Sign),ceilingFixtureCount,wallPlaqueAtlases:0,scans:scanMaterials.stats(),commandStations:L.objectiveStations().length,telemetry:telemetry.mode,epilogue:epilogue.stats(),gatesOpen:[...gateMeshes].filter(([,v])=>v.open).map(([id])=>id),revision:'m20-separation-vault-v1',roomsAdded:authoredSpaces.rooms.length,sheltersAdded:authoredSpaces.shelters.length,doorsAdded:authoredSpaces.doors.length,unresolvedSpaces:authoredSpaces.omitted,instances:total,batchCount:batch.size,colliders:L.buildCollisions().length,zones:L.FLOORS.length,platforms:0,exploration:L.EXPLORATION.length,ramps:L.RAMPS.length,props:L.PROPS.length+L.FIXTURES.length+L.DEVICES.length+L.EQUIPMENT.length+L.PODS.length,devices:L.DEVICES.length,gates:L.GATES.length,blenderGates:blenderGates.count(),blenderChambers:chambers.count(),veilleLights:!!veilleLights?.loaded(),ligneLights:ligneLights.count(),refugeCabinets:refugeCabinets.count(),blenderMemoryFixtures:memoryFixtures.count(),blenderPinkServices:pinkServices.count(),blenderRelayCrane:!!relayCrane?.loaded(),blenderGalleryCables:!!galleryCables?.loaded(),dawnRamps:separationStructure.aube.loaded(),dawnCanopy:separationStructure.canopySkins.loaded(),fixtures:L.FIXTURES.length,storyProps:L.STORY_PROPS.length,wallSegments:L.WALLS.length,grounded:L.GROUNDED.length,terraces:L.TERRACES.length}),dispose(){technical.dispose();dawnShoulders.dispose();dawnTerrace?.dispose();disposed=true;blenderGates.dispose();chambers.dispose();veilleLights?.dispose();ligneLights.dispose();refugeCabinets.dispose();galleryCables?.dispose();pinkServices.dispose();memoryFixtures.dispose();legacyMemoryFixtures.traverse(o=>{if(o.isInstancedMesh)o.dispose();});legacyPinkServices.traverse(o=>{if(o.isInstancedMesh)o.dispose();});watchInterior?.dispose();legacyWatchInterior.traverse(o=>{if(o.isInstancedMesh)o.dispose();});pinkInterior?.dispose();legacyPinkInterior.traverse(o=>{if(o.isInstancedMesh)o.dispose();});sepInterior?.dispose();legacySeparationFaces.traverse(o=>{if(o.isInstancedMesh)o.dispose();});relayInterior?.dispose();legacyRelayFaces.traverse(o=>{if(o.isInstancedMesh)o.dispose();});relayCrane?.dispose();legacyRelayCrane.traverse(o=>{if(o.isInstancedMesh)o.dispose();});legacyGalleryCables.traverse(o=>{if(o.isInstancedMesh)o.dispose();});legacyRefugeCabinets.traverse(o=>{if(o.isInstancedMesh)o.dispose();});legacyLine.traverse(o=>{if(o.isInstancedMesh)o.dispose();});legacyVeilleLuminaires.traverse(o=>{if(o.isInstancedMesh)o.dispose();});legacyChambers.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh)o.geometry.dispose();});for(const gate of gateMeshes.values())for(const batch of gate.fallback){batch.geometry.dispose();batch.dispose();}for(const s of worldSigns){s.material.map.dispose();s.material.dispose();s.geometry.dispose();}workshop.dispose();relayTurbine?.dispose();metalAtlas.dispose();skyline.dispose();lab.dispose();serverLooms.dispose();roomFurniture.dispose();refuge.dispose();gallery.dispose();dawnPause.dispose();refugeRecovery.dispose();separationStructure.dispose();pinkHallCrown.dispose();lastOutpostRoofs.dispose();watchFacades.dispose();memoryGalleryShell.dispose();legacyMemorySupports.traverse(o=>{if(o.isInstancedMesh)o.dispose();});standbyFX.dispose();relayVent.geometry.dispose();relayCuff.geometry.dispose();relayGrille.geometry.dispose();relayFinish.dispose();convergence.dispose();for(const texture of textures)texture.dispose();textile.dispose();scanMaterials.dispose();partner.dispose();root.removeFromParent();sun.removeFromParent();}};
}
