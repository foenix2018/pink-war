import {prepareN12Residual} from './m12-residual-authored.js?v=1';
import {attachN12FitoutsBlender} from './m12-fitouts-blender.js?v=1';
import {createM12HFPhotoKit,skipObsoleteRockSamples} from './m12-hf-surfaces.js?v=3';
import {registerCampaignFixture} from './campaign-optics.js?v=1';
import {makeM12LightSelection} from './m12-light-selection.js';
import {mountTechnicalAnnex252,ANNEXE_252} from './m12-annexe-technique-v252.js?v=252';
import {mountQuayTower251,isQuayTower251} from './m12-vigie-quai-v251.js?v=251';
import {loadQuayMaterials250,paintQuay250,lensQuay250} from './m12-quai-matieres-v250.js?v=250';
import {createOpenSyncStation238} from './m12-centrale-v238.js?v=239';
import {createM12ReinforcementArt} from './m12-renforts-art.js?v=237';
import {createResonanceMissionKit236} from './m12-equipement-v236.js?v=238';
import {coveredByDome,domeRainCeiling,domeFloorUV,clipDomeDeck,createDomeInterior234} from './m12-dome-v234.js?v=234';
import {mountM12Entree233} from './m12-entree-v233.js?v=233';
import {mountM12Poste232} from './m12-poste-v232.js?v=232';
import {mountM12Seuil231} from './m12-seuil-v231.js?v=231';
import {mountM12Optiques230,resonanceOpticPoses} from './m12-optiques-v230.js?v=230';
import {mountM12Palier228} from './m12-palier-v228.js?v=228';
import {mountM12Montee227} from './m12-montee-v227.js?v=227';
import {mountM12Annexe226} from './m12-annexe-v226.js?v=226';
import {mountM12Baies225} from "./m12-baies-v225.js?v=225";
import {mountM12Toiture224} from "./m12-toiture-v224.js?v=224";
import {mountM12Descente223} from "./m12-descente-v223.js?v=223";
import {mountM12Facade222} from "./m12-facade-v222.js?v=222";
import {mountM12Palier221} from "./m12-palier-v221.js?v=221";
import {mountM12Rampe220} from "./m12-rampe-v220.js?v=220";
import {mountM12Gen219} from "./m12-gen-v219.js?v=219";
import {mountM12Camp218} from "./m12-camp-v218.js?v=218";
import {mountM12Triage217} from './m12-parvis-v217.js?v=217';
import {mountM12AccessPost216} from './m12-poste-v216.js?v=216';
import {createTechnicalFloorKit,isTechnicalRoom} from './campaign-technical-floor.js?v=1';
import {northDistrictRock,paintNorthDistrict,createNorthProfiles} from './m12-north-district.js?v=quartier-2';
import {pavementTint,pavementGrain} from './aegis-pavement.js?v=vent-1';
import {createGeologicalSurface} from './pw-geologic-surface.js?v=2';
import {createNeriticSurface} from './neritic-surface.js?v=vent-1';
import {createM12ExteriorModules} from './m12-outpost-foundations.js?v=refuge-strates-1';
import {createM12BridgeStructure} from './m12-bridge-structure.js';
import {BRIDGE_RUNS} from './m12-bridge-structure-plan.js';
import {createM12PerimeterMist,M12_RESERVOIR_HEIGHT} from './m12-perimeter-mist.js';
import {drawM12Buildings,planM12Buildings} from './m12-refuge-buildings.js?v=annexe226';
import {createM12CivilVans} from './m12-civil-vans.js';
import {createM12BreachWrecks} from './m12-breach-wrecks.js';
import {createM12Infirmary} from './m12-infirmary.js?v=hf-v1';
import {INFIRMARY} from './m12-infirmary-plan.js';
import {createResonanceEquipment} from './m12-resonance-equipment.js?v=centrale238';
import {createM12CoreEquipment} from './m12-core-equipment.js';
import {createDefenceYard,withoutDefencePost,yardCover} from './m12-defence-yard.js';
import {createOrdreRelay} from './m12-ordre-relay.js';
import {planEvacRailLights,drawEvacRailLights} from './m12-evac-guidance.js';
import {createM12Shuttle} from './m12-evac-shuttle.js';
import {SHUTTLE} from './m12-evac-shuttle-plan.js';
import {automaticStage} from './campaign-zone-progression.js';
import {mountM12Rampe240,isRelayDescent} from './m12-rampe-v240.js?v=240';
import {mountM12Parvis241,isRelayTower241} from './m12-parvis-v241.js?v=241';
import {mountM12Bridge242,isEvacSpan242} from './m12-passerelle-v242.js?v=243';
import {planBridgeEmitters243,loadBridgeSteel243,bindBridgeSteel243} from './m12-bridge-light-v243.js?v=243';
import {mountM12CivilQuay244,isCivilQuay244} from './m12-quai-civil-v244.js?v=244';
import {mountM12FinalHall245,isFinalHall245} from './m12-halle-finale-v250.js?v=250';
import {Assembly} from './geo.js';
import {drawM12OpenRail} from './m12-open-rails.js';
import {M12_RECEPTION_RAIN_ROOF} from './m12-refuge-accueil.js?v=1';
import {rainCoverHeight} from './weather-world-audio.js';
import {attachRefugeNightObjects} from './m12-room-objects.js?v=triage-1';
import {createBlenderTriageCots} from './m12-triage-blender.js?v=hf-v1';
import {refugeRouteBeacons} from './m12-refuge-guidance.js';
import {attachExhaust} from './m12-extractor-condensation.js';
import {attachM12PortalGuardrooms} from './m12-portal-guardrooms.js';
import {renderRefugeFacilityCrowns} from './m12-refuge-crowns.js?v=245';
import {RESONANCE_DOME,createResonanceDomeGeometry} from './m12-refuge-dome.js';
import {FRAME_GRID} from './m12-dome-frame-plan.js';
import {createDomeFrame} from './m12-dome-frame.js';
import {createRefugeGeneratorArt,REFUGE_GENERATOR_SITES} from './m12-generator-art.js?v=retour-1';
import {applyExteriorAtmosphere,gradeExteriorRock} from './campaign-exterior-profiles.js?v=1';
import {buildRefugeShell,refugeSpur,createRefugeMoon} from './m12-refuge-shell.js?v=parvis-217-hf-v2';
import {sculptRefugeFoundation} from './m12-refuge-geology.js?v=1';
import {aegisPlateFace} from './aegis-wayfinding.js?v=1';
import {REFUGE_SPURS} from './m12-refuge-shell-plan.js';
import {SNOW_FIELD_SKY,REFUGE_OUTPOSTS,refugeRidgeGeometry,paintRefugeDepth} from './m12-refuge-depth.js?v=cretes-1';
import {RESONANCE_HEADER,REFUGE_GATE_PLATES,refugeFacadePlates,refugeCoreCeiling} from './m12-refuge-plates.js?v=dome234';
import {renderResonanceBays} from './m12-resonance-bays.js?v=centrale238';
import {M12_FLOOR_BY_AREA,M12_FLOOR_METRIC} from './m12-floor-spec.js';
import {createObjectiveStation,tickObjectiveStations} from './physical-objectives.js';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import {createRefugeCivilians} from './m12-refuge-civilians.js';
import {createResonanceVisual,RESONANCE_HOME} from './m12-resonance-visual.js?v=dome234';
import * as L from './m12-layout.js?v=centrale238';
// AEGIS nocturnal siege — authored mobile art kit, instanced solids and texture atlases.
export function createM12Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',mobile=false}={}){
 const low=quality==='low',compact=low||mobile,root=new T.Group();root.name='M12 — Refuge AEGIS';scene.add(root);
 const resonanceModel=createResonanceVisual(T,root,{low:compact});
 const civilians=createRefugeCivilians(T,root);
 const noMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const roomPlan=L.midChapterSpaces();
 const serviceRooms=renderMidChapter(T,root,{...withoutDefencePost(roomPlan),furniture:[]},{low});
 const objects=attachRefugeNightObjects(T,root,roomPlan,{nativeTriage:false});
 scene.background=new T.Color(0x151c33);scene.fog=new T.FogExp2(0x202940,.0035);applyExteriorAtmosphere(T,scene,12);
 let photoSky=false, skyMap=null, skyDome=null, disposed=false;
 const skyTask=new T.TextureLoader().loadAsync(new URL(SNOW_FIELD_SKY,import.meta.url).href).then(tex=>{
  if(disposed){tex.dispose();return;}
  photoSky=true;skyMap=tex;tex.colorSpace=T.SRGBColorSpace;
  if(webgpu){
   const g=new T.SphereGeometry(1600,32,16), uv=g.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
   skyDome=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,side:T.BackSide,depthWrite:false,fog:false,toneMapped:false}));
   skyDome.renderOrder=-1000;skyDome.frustumCulled=false;skyDome.userData.noWorldShadow=true;skyDome.rotation.y=-.52;scene.add(skyDome);applyExteriorAtmosphere(T,scene,12,{sky:skyDome,photo:true});
  }else{
   tex.mapping=T.EquirectangularReflectionMapping;scene.background=tex;scene.backgroundRotation.y=-.52;applyExteriorAtmosphere(T,scene,12,{photo:true});
  }
 }).catch(()=>{});
 const ridge=new T.Mesh(refugeRidgeGeometry(T,{low:compact,vapor:true}),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false,toneMapped:false}));
 ridge.name='AEGIS / deux crêtes de l’arrière-pays';ridge.userData.noWorldShadow=true;root.add(ridge);
 const moon=createRefugeMoon(T,root);
 const sun=new T.DirectionalLight(0x8caef8,1.65);sun.position.set(-80,110,-75);scene.add(sun,new T.HemisphereLight(0xa3c7ff,0x4f3b3c,1.15));
 let seed=212;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mats={},geo={},batch=new Map(),textures=[],markers=new Map(),falls=[],beacons=[];
 // Tileable authored surface maps: independent albedo, roughness and tangent-space normal.
 const surfaceSets={},scanReadiness=[];
 let scanLoaded=0,scanFailed=0;
 const loader=new T.TextureLoader();
 const scans={concrete:['ligne9/l9-concrete_wall_006','nor','512'],steel:['ligne9/l9-metal_plate','nor','512'],road:['cc0/asphalt_03','normal',compact?'512':'1k'],grate:['ligne9/l9-rusty_metal_grid','nor','512'],};
 function surface(kind){if(surfaceSets[kind])return surfaceSets[kind];const scan=scans[kind];if(scan){const [stem,nor,res]=scan;const load=(channel,color=false)=>{let complete;scanReadiness.push(new Promise(resolve=>{complete=resolve;}));const t=loader.load('./assets/'+stem+'_'+channel+'_'+res+'.jpg',()=>{scanLoaded++;complete();},undefined,()=>{scanFailed++;complete();console.warn('M12 scan indisponible',stem,channel);});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;textures.push(t);return t;};return surfaceSets[kind]={map:load('diff',true),normalMap:compact&&kind.endsWith('Floor')?null:load(nor),roughnessMap:load('rough')};}const N=compact?256:512,H=new Float32Array(N*N),R=new Float32Array(N*N),base=new Float32Array(N*N),pi=Math.PI*2;
  const sample=(x,y)=>H[((y+N)%N)*N+(x+N)%N];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,u=x/N,v=y/N,grain=rnd()-.5,stain=Math.sin(pi*(u*3+v))*Math.cos(pi*(v*2-u)),mottle=Math.sin(pi*(u*9+v*5))*Math.sin(pi*(v*7-u*2)),wet=Math.max(0,stain*.7+mottle*.3-.12);
   let h=grain*.18+mottle*.13+stain*.1,c=150+grain*26+mottle*17+stain*21,rough=.8;
   if(kind==='road'){h=grain*.34+mottle*.13;c=92+grain*38+mottle*10-stain*12;rough=.78-wet*.44;}
   if(kind==='steel'){h=grain*.08+Math.sin(pi*u*55)*.037;c=174+grain*14+Math.sin(pi*u*55)*7+stain*15;rough=.55-wet*.2;}
   if(kind==='concrete'){const seam=Math.min(u,1-u,v,1-v)<.007?1:0;const crack=Math.abs(Math.sin(pi*(u*2+v*.98))+.16*Math.sin(pi*v*13))<.017&&stain>.12?1:0;h-=seam*.3+crack*.15;c-=seam*24+crack*24;rough=.86-wet*.22;}
   if(kind==='grate'){const gx=Math.min((u*8)%1,1-(u*8)%1),gy=Math.min((v*8)%1,1-(v*8)%1),rib=(gx<.095||gy<.095);h=rib?.34:-.28;c=rib?178:53;rough=rib?.54:.85;}
   if(kind==='rock'){h=grain*.25+mottle*.35+stain*.28;c=115+grain*25+mottle*26+stain*24;rough=.92-wet*.22;}
   H[i]=h;R[i]=rough;H[i]=h; base[i]=Math.max(18,Math.min(235,c));
  }
  function map(mode){const c=document.createElement('canvas');c.width=c.height=N;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,k=i*4;let red,green,blue;if(mode==='normal'){const dx=(sample(x+1,y)-sample(x-1,y))*.9,dy=(sample(x,y+1)-sample(x,y-1))*.9,len=Math.hypot(dx,dy,1);red=128-dx/len*127;green=128+dy/len*127;blue=128+127/len;}else if(mode==='rough'){red=green=blue=R[i]*255;}else{red=base[i];green=base[i]*(kind==='rock'?.99:1);blue=base[i]*(kind==='steel'?1.055:1.02);}im.data[k]=red;im.data[k+1]=green;im.data[k+2]=blue;im.data[k+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=compact?2:4;if(mode==='color')t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
  return surfaceSets[kind]={map:map('color'),normalMap:map('normal'),roughnessMap:map('rough')};
 }
 const concrete=surface('concrete'),steel=surface('steel'),asphalt=surface('road');
 const skippedRockTexels=skipObsoleteRockSamples(rnd,compact),grate=surface('grate');
 function mat(n,c,r=.75,m=.1,t=null){return mats[n]=new T.MeshStandardMaterial({color:c,roughness:t?1:r,metalness:m,...(t||{}),normalScale:new T.Vector2(.36,.36)});}
 mat('concrete',0xb1b8c4,.83,.04,concrete);mat('rock',0x66717e,.98,.02);mat('steel',0xaab9ca,.42,.67,steel);mat('dark',0x536272,.66,.3,steel);mat('road',0xadb3be,.58,.025,asphalt);mat('grate',0x99a9ba,.65,.65,grate);mat('rust',0x835542,.84,.2,steel);mat('gold',0xc49a4e,.49,.45);mat('white',0xd2d9e1,.64);mat('paint',0xb1c6d2,.62,.05);mat('fabric',0xaaa99c,.9);mat('leaf',0x2c493e,.94);mat('leaf2',0x203e34,.95);mat('rubber',0x191c23,.9);mat('glass',0x33687e,.18,.025);mat('water',0x265575,.22,.015);mat('puddle',0x41494b,.43,.015);
 // Distinct lived-in concrete, marine steel, and unlit architectural glazing.
 const skin=(key,...args)=>{mat(key,...args).vertexColors=true;};
 skin('m12Sand',0xada091,.82,.035,concrete);skin('m12Cement',0xa3adb0,.84,.026,concrete);
 skin('m12Marine',0x657584,.76,.19,steel);skin('m12Plinth',0x657176,.85,.05,concrete);
 skin('m12Trim',0x9caab0,.64,.20,steel);
 for(const name of ['m12Sand','m12Cement','m12Marine','m12Trim']){mats[name].emissive.setHex(name==='m12Sand'?0xb4a38c:0x9ba9b6);mats[name].emissiveIntensity=name==='m12Marine'?.035:.060;}
 mats.m12Glazing=new T.MeshStandardMaterial({color:0x39464b,roughness:.36,metalness:.27,emissive:0x2b3d47,emissiveIntensity:.13});
 mats.m12WindowLit=new T.MeshStandardMaterial({color:0xa0886c,roughness:.53,metalness:.04,emissive:0xe9a75d,emissiveIntensity:.58});
 // Thin alpha glass keeps night tint and a hint of outside light without
 // using refraction passes, opaque window decals or emissive glazing.
 mats.m12Pane=new T.MeshBasicMaterial({color:0x9db6c6,vertexColors:true,transparent:true,opacity:.18,depthWrite:false,forceSinglePass:true});
 mats.m12RoomGlass=new T.MeshStandardMaterial({color:0x8db7c7,roughness:.27,metalness:.09,transparent:true,opacity:.26,depthWrite:false,forceSinglePass:true});
 mats.m12BayInterior=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true});
 const grit=pavementGrain(T,{compact});textures.push(grit);
 for(const [id,color,rough] of [['wearFloor',0x7d8287,.89],['civicFloor',0xa6a7a5,.84],['domeFloor',0x8497a4,.87],['airFloor',0x737b81,.88],['deckRoad',0x474e57,.89]]){
  mat(id,color,rough,.014);Object.assign(mats[id],{map:grit,bumpMap:grit,bumpScale:.035,vertexColors:true});
 }
 const domeDeckMat=mats.domeFloor;
 const domeFallback=grit.clone();domeFallback.repeat.setScalar(36/1.55);domeFallback.needsUpdate=true;textures.push(domeFallback);
 domeDeckMat.map=domeFallback;domeDeckMat.bumpMap=domeFallback;
 domeDeckMat.color.setHex(0xc9c9bf);domeDeckMat.roughness=.92;domeDeckMat.vertexColors=false;
 domeDeckMat.emissive.setHex(0x736c5c);domeDeckMat.emissiveIntensity=.20;
 const domeFloorTask=new Promise(resolve=>{
  new T.TextureLoader().load(new URL('./assets/m12/refit234/dome-revetement.jpg?v=234',import.meta.url).href,t=>{
   if(disposed){t.dispose();resolve(false);return;}
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?2:4;textures.push(t);
   domeDeckMat.map=t;domeDeckMat.emissiveMap=t;domeDeckMat.bumpMap=t;domeDeckMat.bumpScale=.032;
   domeDeckMat.needsUpdate=true;resolve(true);
  },undefined,()=>resolve(false));
 });
 mat('serviceFloor',0x99a9b5,.79,.34,steel);
 const relayFloor=mats.relayFloor=mats.serviceFloor.clone();
 relayFloor.color.setHex(0x858f95);relayFloor.metalness=.36;relayFloor.roughnessMap=null;relayFloor.roughness=.76;
 relayFloor.emissive.setHex(0x697683);relayFloor.emissiveIntensity=.19;
 const evacFloor=mats.evacFloor=mats.serviceFloor.clone();
 evacFloor.color.setHex(0x9ca5a6);evacFloor.metalness=.29;evacFloor.roughnessMap=null;
 evacFloor.roughness=.76;evacFloor.normalScale.set(.48,.37);
 evacFloor.emissive.setHex(0x6a7582);evacFloor.emissiveIntensity=.21;
 let bridgeSteel243=null;
 const bridgeSteelReady243=loadBridgeSteel243(T,{loader,compact,keep:t=>textures.push(t),disposed:()=>disposed}).then(value=>(bridgeSteel243=value));
 for(const [n,c] of [['pink',0xff278c],['blue',0x50cfff],['red',0xff423e],['warm',0xffb56a],['green',0x74ffb7],['violet',0xb880ff]])mats[n]=new T.MeshBasicMaterial({color:c,toneMapped:false});
 const quayMat250=loadQuayMaterials250(T,loader,t=>textures.push(t),()=>disposed);
 mats.quayEdge=mats.gold.clone();mats.quayLine=mats.paint.clone();
 mats.quayOptic=new T.MeshStandardMaterial({color:0xf8b965,emissive:0xffbc6d,emissiveIntensity:1.13,roughness:.46});
 let quayMaps250=0;
 const quayReady250=quayMat250.ready.then(m=>{
  if(disposed)return m;
  paintQuay250(mats.quayEdge,m,true);paintQuay250(mats.quayLine,m,false);lensQuay250(mats.quayOptic,m,true);
  quayMaps250=Object.values(m).filter(Boolean).length;return m;
 });
 const photoKit=createM12HFPhotoKit(T,{compact});
 mats.civicIndoorFloor=mats.civicFloor.clone();
 const indoorFloorReady=photoKit.ready.then(()=>photoKit.bind(mats.civicIndoorFloor,'floor'));
 const triageCots=createBlenderTriageCots(T,root,mats,{photoKit});
 const infirmary=createM12Infirmary(T,root,mats,{photoKit});
 gradeExteriorRock(T,12,mats.rock,mats.rockDark,mats.wetRock);
 const geology=createGeologicalSurface(T,12,{compact});textures.push(geology.texture);
 geology.bind(mats.rock);geology.bind(mats.rockDark);geology.bind(mats.wetRock,{wet:true});
 geo.box=new T.BoxGeometry(1,1,1);geo.cyl=new T.CylinderGeometry(1,1,1,compact?10:12);geo.rock=new T.IcosahedronGeometry(1,compact?1:2);{const p=geo.rock.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.17*Math.sin(x*12.7+y*8.9+z*5.4)+.09*Math.cos(x*23.2-y*17.1+z*13.7);p.setXYZ(i,x*f,y*f,z*f);}geo.rock.computeVertexNormals();}geo.leaf=new T.IcosahedronGeometry(1,0);geo.needles=new T.ConeGeometry(1,1,7);geo.sphere=new T.SphereGeometry(1,12,8);
 const tmp=new T.Object3D();function push(g,m){const key=g+'|'+m+'|'+Math.floor(tmp.position.x/48)+'|'+Math.floor(tmp.position.z/48);if(!batch.has(key))batch.set(key,[]);tmp.updateMatrix();batch.get(key).push(tmp.matrix.clone());}
 function inst(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);push(g,m);}
 const box=(x,y,z,w,h,d,m='steel',ry=0)=>inst('box',m,x,y,z,w,h,d,0,ry,0);
 // Single-face markings, still on the same legacy axes. Use the existing spatial batches.
 geo.quayPaint=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const quayPaint=(x,y,z,w,d,m,ry=0)=>inst('quayPaint',m,x,y,z,w,1,d,0,ry,0);
 const cyl=(x,y,z,r,h,m='steel')=>inst('cyl',m,x,y,z,r,h,r);
 function beam(a,b,w=.12,m='steel',g='box'){let av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.length()<.001)return;tmp.position.copy(av.add(bv).multiplyScalar(.5));tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize());tmp.scale.set(w,d.length(),w);push(g,m);}
 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}
 // Diegetic signs: distinct faction emblems, condensed readable labels, small technical metadata.
 function sign(text,x,y,z,w=4,h=1,color='#a7e8ff',opts={}){const isOrdre=opts.faction==='ordre'||/ORDRE|BRÈCHE|DANGER/.test(text),ink=isOrdre?'#ff347f':color,c=document.createElement('canvas');c.width=compact?512:1024;c.height=compact?128:256;const p=c.getContext('2d');p.scale(c.width/512,c.height/128);
  p.fillStyle='#0b111b';p.fillRect(0,0,512,128);p.fillStyle=isOrdre?'#29111d':'#102831';p.fillRect(7,7,498,114);p.strokeStyle=ink;p.lineWidth=2;p.strokeRect(6,6,500,116);p.fillStyle=ink;p.fillRect(8,8,5,112);p.fillRect(499,8,5,112);
  p.beginPath();p.moveTo(29,78);p.lineTo(56,23);p.lineTo(83,78);p.lineTo(56,63);p.closePath();p.strokeStyle=ink;p.lineWidth=3;p.stroke();if(!isOrdre){p.beginPath();p.moveTo(36,84);p.lineTo(56,99);p.lineTo(76,84);p.stroke();}else{p.beginPath();p.moveTo(56,24);p.lineTo(56,63);p.stroke();}
  p.fillStyle=ink;p.textAlign='left';p.textBaseline='middle';p.font='bold 12px sans-serif';p.fillText(isOrdre?'ORDRE // DIRECTOIRE':'AEGIS // REFUGE VESPER',99,23);p.font='bold '+(text.length>25?26:text.length>19?32:41)+'px Arial, sans-serif';p.fillText(text,99,60,385);p.font='12px monospace';p.fillText(opts.sub|| (isOrdre?'SECTEUR SOUS CONTRÔLE':'CORRIDOR DE SECOURS // M12'),100,100,380);p.fillStyle=ink;for(let k=0;k<8;k++)p.fillRect(29+k*6,112,3,3);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,toneMapped:false}),x,y,z);o.rotation.y=opts.yaw||0;return o;
 }
 const fixedPanels=[];
 function fixed(p){
  const yaw=p.yaw||0,nx=Math.sin(yaw),nz=Math.cos(yaw);
  // Thin recessed face on a wall or an existing equipment housing. The
  // longer rear mount remains only where a facade needs a hidden bracket.
  if(p.back)box(p.x-nx*.105,p.y,p.z-nz*.105,p.w+.076,p.h+.048,.14,'steel',yaw);
  box(p.x-nx*.020,p.y,p.z-nz*.020,p.w+.029,p.h+.024,.037,'dark',yaw);
  const panel=aegisPlateFace(T,{title:p.title,subtitle:p.sub,w:p.w,h:p.h,
   accent:p.faction==='occupation'?'#d18a98':p.faction==='medical'?'#aacec5':'#84bdc7',low:compact});
  panel.position.set(p.x,p.y,p.z);root.add(panel);textures.push(panel.material.map);
  panel.name='AEGIS / plaque '+p.title;panel.rotation.y=yaw;panel.userData.noWorldShadow=true;fixedPanels.push(panel);
 }
 const lightSources=[],lightPool=Array.from({length:compact?3:5},()=>{const l=new T.PointLight(0xffffff,0,20,2);root.add(l);return l;});
 const selectLights=makeM12LightSelection(lightPool.length),lightSelectionWork={checks:0,sources:0};
 function light(x,y,z,color,energy=18,range=18){const l={position:new T.Vector3(x,y,z),color,intensity:energy,distance:range};lightSources.push(l);return l;}
 // Existing ceiling fixtures in the service rooms have visible emitters,
 // but previously emitted no actual light. Reuse the fixed pool.
 for(const p of roomPlan.shelters)if(p.room!=='assaut')light(p.x,p.y+3.0,p.z,p.kind==='medical'?0xd2e9ff:0xffe0b9,12,7);
 let lastLight=-10;
 function updateLights(t,p){
  if(t-lastLight>.18||t<lastLight){
   lastLight=t;const x=p?.x??-103,y=(p?.elevation??4)+1.5,z=p?.z??76;
   const selected=selectLights(lightSources,x,y,z);
   lightSelectionWork.checks++;lightSelectionWork.sources=lightSources.length;
   lightPool.forEach((l,i)=>{const a=selected[i];l.userData.source=a||null;if(a){l.position.copy(a.position);l.color.setHex(a.color);l.distance=a.distance;}});
  }
  lightPool.forEach(l=>{l.intensity=l.userData.source?.intensity||0;});
 }

 const rail=(a,b,road=false)=>drawM12OpenRail({box,beam},a,b,{road});
 function lamp(x,z,y,bright=false,lens='warm'){cyl(x,y+2.35,z,.085,4.7,'steel');box(x,y+4.75,z+.5,.22,.19,1.2,'steel');box(x,y+4.63,z+.9,.30,.07,.48,lens);registerCampaignFixture(root,{position:[x,y+4.63,z+.9],color:lens==='warm'?0xffae61:0xddeeff,size:[.30,.07,.48],kind:"bulb"});if(bright)light(x,y+4.5,z+.9,0xffae61,28,13);}

 function tower(x,z,y,h,drawBox=box,drawMesh=mesh){
  drawBox(x,y+h/2,z,2.6,h,2.6,'dark');drawBox(x,y+h,z,3.5,.60,3.5,'steel');
  const top=y+h;
  for(const a of [-1,1]){
   drawBox(x+a*1.25,top+.98,z,.045,1.30,2.43,'m12RoomGlass');
   drawBox(x,top+.98,z+a*1.25,2.43,1.30,.045,'m12RoomGlass');
   for(const b of [-1,1])drawBox(x+a*1.25,top+1.00,z+b*1.25,.12,1.42,.12,'m12Trim');
  }
  drawBox(x,top+.62,z+.83,1.78,.53,.42,'m12Plinth');
  drawBox(x-.37,top+.95,z+.76,.59,.22,.11,'dark');
  drawBox(x+.47,top+.67,z-.33,.47,.77,.40,'dark');
  drawBox(x,top+1.69,z,2.61,.14,2.61,'steel');
  drawBox(x,top+1.8,z,3.5,.20,3.5,'dark');
  for(const dx of [-1.5,1.5])for(const dz of [-1.5,1.5]){const lamp=drawMesh(new T.SphereGeometry(.16,8,6),mats.red.clone(),x+dx,top+2,z+dz);beacons.push(lamp);}
  drawBox(x,y+h*.45,z+1.34,.17,h*.6,.06,'blue');
 }
 function tree(x,z,y){const h=6+rnd()*8,lean=(rnd()-.5)*.55;beam([x,y,z],[x+lean,y+h*.94,z],.19,'rust','cyl');const tiers=compact?4:6;for(let i=0;i<tiers;i++){const frac=i/tiers,yy=y+h*(.32+frac*.63),r=h*(.205-frac*.16),n=compact?4:6,phase=rnd()*6.283;for(let j=0;j<n;j++){const a=phase+j*Math.PI*2/n,dx=Math.cos(a)*r,dz=Math.sin(a)*r;beam([x+lean*frac,yy,z],[x+dx,yy-.35,z+dz],.055,'rust','cyl');inst('needles',(i+j)%3?'leaf':'leaf2',x+dx*.64+lean*frac,yy+.06,z+dz*.64,r*.58,h*.16,r*.55,.17*Math.sin(a),a,.22*Math.cos(a));if(!compact)inst('leaf','leaf2',x+dx*.9,yy-.22,z+dz*.9,r*.44,h*.072,r*.38,0,a);}}inst('needles','leaf',x+lean,y+h*.94,z,h*.09,h*.23,h*.09);}
 // Construct disjoint decks from the union of the plan rectangles. One surface per cell.
 const cuts=(a,b)=>{const n=Math.max(1,Math.ceil((b-a)/3.2));return Array.from({length:n},(_,i)=>a+(b-a)*i/n);};
 const xs=[...new Set(L.FLOORS.flatMap(f=>[f.x1,f.x2]))].sort((a,b)=>a-b),zs=[...new Set(L.FLOORS.flatMap(f=>[f.z1,f.z2]))].sort((a,b)=>a-b);
 const tileFor=m=>m==='evacFloor'?1.68:m==='relayFloor'?1.48:m==='road'?1.35:m==='serviceFloor'?M12_FLOOR_METRIC[m].tile:1.55;
 const deckMat=m=>m==='road'?mats.deckRoad:mats[m];
 const technical=createTechnicalFloorKit(T,root,{low:compact});
 const deckBatches=new Map(),cells=[],technicalCells=new Map();let domeSavedTriangles=0;
 const domeArea=L.FLOORS.find(f=>f.id==='resonance');
 function quad(p,material){if(!deckBatches.has(material))deckBatches.set(material,{pos:[],uv:[],idx:[]});
  const {pos,uv,idx}=deckBatches.get(material),tile=tileFor(material),k=pos.length/3;
  for(const v of p){pos.push(...v);uv.push(...(material==='domeFloor'?domeFloorUV(v[0],v[2]):[(v[0]*.91+v[2]*.415)/tile,(v[0]*.415-v[2]*.91)/tile]));}idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
  const x1=xs[i],x2=xs[i+1],z1=zs[j],z2=zs[j+1],x=(x1+x2)/2,z=(z1+z2)/2;
  const f=L.FLOORS.filter(f=>x>f.x1&&x<f.x2&&z>f.z1&&z<f.z2).sort((a,b)=>b.height-a.height)[0];
  if(!f)continue;
  const y=f.height,material=M12_FLOOR_BY_AREA[f.id];cells.push({x1,x2,z1,z2,y});
  box(x,y-.62,z,x2-x1,1.24,z2-z1,'concrete');
  if(isTechnicalRoom('12',f.id)){if(!technicalCells.has(f))technicalCells.set(f,[]);technicalCells.get(f).push({x1,x2,z1,z2});continue;}
  const X=[...cuts(x1,x2),x2],Z=[...cuts(z1,z2),z2],Y=y+.008;
  if(material==='domeFloor'){
   quad([[x1,Y,z1],[x1,Y,z2],[x2,Y,z2],[x2,Y,z1]],material);
   domeSavedTriangles+=2*((X.length-1)*(Z.length-1)-1);continue;
  }
  for(let ix=1;ix<X.length;ix++)for(let iz=1;iz<Z.length;iz++)quad([[X[ix-1],Y,Z[iz-1]],[X[ix-1],Y,Z[iz]],[X[ix],Y,Z[iz]],[X[ix],Y,Z[iz-1]]],material);
 }
 for(const [f,rects] of technicalCells)technical.add(f.id,f,{y:f.height+.013,clamp:rects});
 for(const [material,{pos,uv,idx}] of deckBatches){
  const deck=new T.BufferGeometry();deck.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  deck.setAttribute('uv',new T.Float32BufferAttribute(uv,2));deck.setIndex(idx);deck.computeVertexNormals();
  const m=deckMat(material);if(m.vertexColors)pavementTint(T,deck);
  mesh(deck,m,0,0,0).name='AEGIS / sol '+material;
 }
 // One continuous rock skin per platform, never one rectangular extrusion per floor cell.
 for(const [i,f] of L.FLOORS.entries()){
  const stone=mesh(sculptRefugeFoundation(T,f,i,{compact}),mats.rock,0,0,0);
  stone.name='AEGIS / soubassement taillé – '+f.id;
 }
 const {floorAt,nearRoute}=L;
 for(const {p,q,x,y,z,nx,nz,span,railed,buttress} of L.EXPOSED_EDGES){
  box(x+nx*.08,y-4.6,z+nz*.08,nx?.25:span-.03,9.2,nz?.25:span-.03,'concrete');
  box(x+nx*.23,y-4.8,z+nz*.23,nx?.46:.42,9.6,nz?.46:.42,'steel');
  box(x+nx*.32,y-1.5,z+nz*.32,.32,.28,.32,'warm');
  if(railed)rail(p,q);
  if(buttress)inst('rock','rock',x+nx*1.1,y-13,z+nz*1.1,2.2+rnd(),6+rnd()*4,2.5+rnd()*6,0,rnd()*6);
 }
 // Jointed road ribbon with a shared miter at each bend.
 const strips=new Map(),detailedBridgeSpans=new Set(BRIDGE_RUNS.flat());let distance=0;
 for(const [spanIndex,{a,b,panels,edges}] of L.ROAD_DECKS.entries()){
  const mid=a.map((v,j)=>(v+b[j])*.5),de=L.FLOORS.find(f=>mid[0]>=f.x1&&mid[0]<=f.x2&&mid[2]>=f.z1&&mid[2]<=f.z2&&Math.abs(f.height-mid[1])<.4);
  const material=isEvacSpan242(spanIndex)?'evacFloor':isRelayDescent(spanIndex)?'relayFloor':de?M12_FLOOR_BY_AREA[de.id]:'serviceFloor',tile=tileFor(material);
  if(!strips.has(material))strips.set(material,{pos:[],uv:[],idx:[]});
  const {pos,uv,idx}=strips.get(material),span=Math.hypot(...b.map((v,j)=>v-a[j]));
  for(const [i,panel]of panels.entries()){
   if(material==='domeFloor'){
    let kept=0;
    for(const poly of clipDomeDeck(domeArea,panel)){
     const start=pos.length/3;
     for(const [x,y,z] of poly){pos.push(x,y+.008,z);uv.push(...domeFloorUV(x,z));}
     for(let q=1;q<poly.length-1;q++){idx.push(start,start+q,start+q+1);kept++;}
    }
    domeSavedTriangles+=2-kept;continue;
   }
   const k=pos.length/3,across=i===0?[1,0]:[0,-1];
   for(const [j,[x,y,z]] of panel.entries()){
    const end=j%2,side=j<2?across[0]:across[1],center=end?b:a;
    pos.push(x,y+.008,z);
    uv.push(de?(x*.91+z*.415)/tile:Math.hypot(x-center[0],z-center[2])*side/tile,de?(x*.415-z*.91)/tile:(distance+span*end)/tile);
   }
   idx.push(k,k+1,k+2,k+2,k+1,k+3);
  }
  for(const [p,q] of (detailedBridgeSpans.has(spanIndex)?[]:edges)){
   if(floorAt((p[0]+q[0])/2,(p[2]+q[2])/2)>=(p[1]+q[1])/2-.16)continue;
   beam([p[0],p[1]-.20,p[2]],[q[0],q[1]-.20,q[2]],.42,'steel');
  }
  distance+=span;
 }
 for(const [material,{pos,uv,idx}] of strips){
  if(!idx.length)continue;
  const ribbon=new T.BufferGeometry();ribbon.setAttribute('position',new T.Float32BufferAttribute(pos,3));ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ribbon.setIndex(idx);ribbon.computeVertexNormals();const m=deckMat(material).clone();if(m.vertexColors)pavementTint(T,ribbon);m.side=T.DoubleSide;mesh(ribbon,m,0,0,0).name='AEGIS / liaison '+material;
  if(material==='evacFloor')bridgeSteelReady243.then(spec=>{if(!disposed)bindBridgeSteel243(m,spec,{deck:true});});
 }
 // The AEGIS emergency route uses low amber studs. Magenta identifies only Résonance.
 mats.domeGuide=new T.MeshStandardMaterial({color:0xb19066,metalness:.18,roughness:.5,emissive:0xd9a66c,emissiveIntensity:.31});
 const routeBeacons=refugeRouteBeacons();
 for(const {x,y,z,material,yaw} of routeBeacons){
  const inside=Math.abs(y-16)<.10&&coveredByDome(x,z);
  if(inside)box(x,y-.009,z,.097,.012,.123,'domeGuide',yaw);
  else if(Math.abs(y-4)<.18&&x>75){
   box(x,y-.006,z,.148,.026,.186,'dark',yaw);
   box(x,y+.010,z,.113,.010,.143,'quayOptic',yaw);
  }else box(x,y,z,.138,.030,.174,material,yaw);
 }
 for(const [p,q] of L.ROAD_RAILS)rail(p,q,true);
 const bridgeStructure=createM12BridgeStructure(T,root,mats);
 // Dedicated warm guide repeaters on the descending bridge, aligned with the actual rail posts.
 const evacRailLights=planEvacRailLights(L.ROAD_DECKS,L.ROAD_RAILS);
 drawEvacRailLights(evacRailLights,(x,y,z,w,h,d,m,yaw)=>box(x,y,z,w,h,d,m==='warm'?'quayOptic':m,yaw));
 const deckEmitters243=planBridgeEmitters243(evacRailLights).map(spec=>{
  const source=light(...spec.position,spec.color,spec.intensity,spec.distance);
  source.evac243=true;return source;
 });
 // Route finish: separate lane paint, wet patches, bridge anti-slip plates, drainage and edge strips.
 const wetPos=[],wetUV=[],wetIndices=[],rampGrip=new Assembly(),rampGripRelay=new Assembly(),rampGripEvac=new Assembly();
 function pool(x,y,z,w,d,yaw){
  const k=wetPos.length/3,sections=11,c=Math.cos(yaw),s=Math.sin(yaw);
  wetPos.push(x,y,z);wetUV.push(.5,.5);
  for(let i=0;i<sections;i++){
   const a=i/sections*Math.PI*2+Math.sin(k*1.35)*.38;
   const uneven=.77+.15*Math.sin(3*a+k*.31)+.071*Math.cos(5*a+k*.093);
   const u=Math.cos(a)*w*.5*uneven,v=Math.sin(a)*d*.5*uneven;
   wetPos.push(x+u*c+v*s,y,z-u*s+v*c);wetUV.push(.5+.5*Math.cos(a)*uneven,.5+.5*Math.sin(a)*uneven);
  }
  for(let i=0;i<sections;i++)wetIndices.push(k,k+1+(i+1)%sections,k+1+i);
 }
 function flatPatch(x,y,z,w,d,m,ang=0){const p=mesh(new T.PlaneGeometry(w,d),mats[m],x,y,z);p.rotation.x=-Math.PI/2;p.rotation.z=ang;return p;}
 for(let i=0;i<L.ROUTE.length-1;i++){const a=L.ROUTE[i],b=L.ROUTE[i+1],dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len,slope=(b[1]-a[1])/len,ang=Math.atan2(dx,dz);
  for(let k=1.2;k<len-1.2;k+=4){const t=k/len,x=a[0]+dx*t,z=a[2]+dz*t,y=a[1]+(b[1]-a[1])*t;if(Math.abs(y-16)<.1&&coveredByDome(x,z)&&Math.abs(slope)<.04&&floorAt(x,z)>=y-.1){if(Math.floor(k/4)%4===0){rnd();rnd();rnd();}continue;}if(Math.abs(slope)<.04&&floorAt(x,z)>=y-.1){quayPaint(x,y+.077,z,.085,1.9,'quayLine',ang);for(const side of [-1,1]){const xx=x+nx*2.65*side,zz=z+nz*2.65*side;if(floorAt(xx,zz)>=y-.1){quayPaint(xx,y+.073,zz,.14,2.8,'quayEdge',ang);if(Math.floor(k/4)%3===0)box(xx,y+.071,zz,.40,.018,.60,'grate',ang);}}if(Math.floor(k/4)%4===0){const off=(rnd()-.5)*2.6;pool(x+nx*off,y+.067,z+nz*off,.72+rnd()*.82,1.45+rnd()*1.5,ang);}}}
  if(Math.abs(slope)>.04){for(let k=1;k<len-1;k+=1.7){const t=k/len,x=a[0]+dx*t,z=a[2]+dz*t,y=a[1]+(b[1]-a[1])*t;if(floorAt(x,z)<y-.1){
   const laneSurface=(x,z)=>L.walkSurfaces(x,z).find(p=>p.id==='route-'+i)?.height;
   const corners=[[-2.52,-.095],[-2.52,.095],[2.52,.095],[2.52,-.095]].map(([u,v])=>{
    const xx=x+nx*u+dx/len*v,zz=z+nz*u+dz/len*v,h=laneSurface(xx,zz);
    return [xx,h==null?null:h+.024,zz];
   });
   if(corners.every(p=>p[1]!=null)){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(corners.flat(),3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,1,1,1,0],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
    (isEvacSpan242(i)?rampGripEvac:isRelayDescent(i)?rampGripRelay:rampGrip).add(g,mats.grate,null,false);g.dispose();
   }
  }}}
 }
 rampGrip.build(root);for(const {geometry} of rampGrip.items)geometry.dispose();
 const legacyRelayGrip=new T.Group();legacyRelayGrip.name='N12 / Antidérapant de secours';root.add(legacyRelayGrip);
 rampGripRelay.build(legacyRelayGrip);for(const {geometry} of rampGripRelay.items)geometry.dispose();
 const descent240=mountM12Rampe240(T,root,mats,{compact,legacy:legacyRelayGrip});
 const legacyEvacGrip=new T.Group();legacyEvacGrip.name='N12 / Bandes de secours de la passerelle';root.add(legacyEvacGrip);
 rampGripEvac.build(legacyEvacGrip);for(const {geometry} of rampGripEvac.items)geometry.dispose();
 const bridge242=mountM12Bridge242(T,root,mats,{compact,legacy:legacyEvacGrip,steelReady:bridgeSteelReady243});
 const routeFilms=createNeriticSurface(T,{webgpu,low:compact,profile:'runoff',puddle:true,flow:.24,opacity:.48,color:0x344452,skyColor:0x899eaf,exposure:.39});
 if(wetPos.length){
  const wet=new T.BufferGeometry();wet.setAttribute('position',new T.Float32BufferAttribute(wetPos,3));
  wet.setAttribute('uv',new T.Float32BufferAttribute(wetUV,2));wet.setIndex(wetIndices);wet.computeVertexNormals();mesh(wet,routeFilms.material,0,0,0).name='AEGIS / flaques à contours irréguliers';
 }
 // Canyon forest, falls, and ORDRE's distant citadel.
 // The reservoir continues beneath the far ridges, not to the rectangular
 // edge formerly visible from the edge railing and inspection camera.
 const neritic=createNeriticSurface(T,{webgpu,low:compact,profile:'reservoir',color:0x234454,shallowColor:0x587e82,skyColor:0xa7bdd4,lightColor:0xc2dcff,flow:.73,opacity:1,refraction:false,light:[-.53,.32,-.79],swell:.23});
 const reservoir=mesh(new T.PlaneGeometry(1100,1100,compact?22:47,compact?22:47),neritic.material,0,M12_RESERVOIR_HEIGHT,0);
 reservoir.rotation.x=-Math.PI/2;reservoir.userData.noWorldShadow=true;reservoir.name='M12 / lac de retenue';
 const {texture:mistTexture,...perimeterMist}=createM12PerimeterMist(T,root,{compact});textures.push(mistTexture);
 for(const [i,position] of REFUGE_SPURS.entries()){
  const [x,z,y,w,d]=position;
  const spur=mesh(refugeSpur(T,position,i,{compact}),mats.rock,0,0,0);
  spur.name='AEGIS / versant rocheux '+(i+1);
  const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);spur.updateMatrixWorld(true);
  for(let k=0;k<(compact?21:34);k++){
   const A=rnd()*Math.PI*2,rx=(.15+rnd()*.31)*w,rz=(.14+rnd()*.35)*d;
   const xx=x-w*.14+Math.cos(A)*rx*.73,zz=z+Math.sin(A)*rz*.7;
   if(REFUGE_OUTPOSTS.some(o=>Math.abs(o.x-xx)<o.w/2+1&&Math.abs(o.z-zz)<o.d/2+1))continue;
   ray.set(new T.Vector3(xx,y+35,zz),down);
   const target=ray.intersectObject(spur,false)[0];
   if(target&&target.point.y>-19)tree(xx,zz,target.point.y-.11);
  }
 }

 // Burn the previous random sequence locally to keep unrelated props, trees
 // and the distant rain distribution at their previous coordinates.
 for(let i=0;i<18;i++){const x=-88+rnd()*175; rnd();const h=14+rnd()*35,w=6+rnd()*9;
  for(let xx=x-w/2+1;xx<x+w/2-.6;xx+=compact?3.2:2.8)for(let yy=2.8;yy<h-.7;yy+=compact?4.8:3.8)rnd();
 }
 const northRock=mats.rock.clone();northRock.vertexColors=true;geology.bind(northRock);
 const northShelf=mesh(northDistrictRock(T,{compact}),northRock,0,0,0);
 northShelf.name='AEGIS / assise rocheuse continue du quartier nord';
 const districtSurface=mats.deckRoad.clone();districtSurface.vertexColors=false;mats.northAsphalt=districtSurface;
 const northTint=(id,color,map,roughness,metalness=0,glow=0,power=0)=>{
  mats[id]=new T.MeshStandardMaterial({color,map:map?.map??null,roughness,metalness,emissive:glow,emissiveIntensity:power});
 };
 northTint('northConcrete',0xa2aaa7,concrete,.91,.025,0x828988,.16);
 northTint('northRoof',0x535f69,steel,.74,.36,0x596573,.071);
 northTint('northZinc',0x829293,steel,.63,.40,0x637982,.115);
 northTint('northRender',0xb6aca0,concrete,.91,.025,0x766c62,.092);
 northTint('northGlass',0x476879,null,.34,.23,0x37484e,.17);
 northTint('northWindow',0xccb49e,null,.41,.13,0xdd9559,.41);
 northTint('northGlow',0xffd3a6,null,.42,.07,0xffb775,.83);
 northTint('northRelay',0x914763,null,.51,.08,0xff396c,.44);
 const districtProfiles=createNorthProfiles(T,root,mats);
 const district=paintNorthDistrict({box,beam,light,prism:districtProfiles.prism},{compact});
 const northDistrict={...district,...districtProfiles.build()};

 const facadeSigns=refugeFacadePlates(L.BUILDINGS);
 const facadePlans=planM12Buildings(L.LOCKED_BUILDINGS,facadeSigns);
 const legacyQuai244=new T.Group();legacyQuai244.name='N12 / Façades de secours du quai';root.add(legacyQuai244);
 const legacyFinalHall245=new T.Group();legacyFinalHall245.name='N12 / Halle de secours';root.add(legacyFinalHall245);
 const rebuiltFacades=drawM12Buildings(T,root,facadePlans.filter(p=>!isCivilQuay244([p.x,p.z])&&!isFinalHall245([p.x,p.z])),mats,{compact});
 drawM12Buildings(T,legacyFinalHall245,facadePlans.filter(p=>isFinalHall245([p.x,p.z])),mats,{compact});
 drawM12Buildings(T,legacyQuai244,facadePlans.filter(p=>isCivilQuay244([p.x,p.z])),mats,{compact});
 for(const [x,z,y,w,d,h] of L.LOCKED_BUILDINGS){
  if(isCivilQuay244([x,z])){const o=new T.Mesh(new T.BoxGeometry(w,.24,d),mats.steel);o.position.set(x,y+h-.12,z);legacyQuai244.add(o);}
  else if(isFinalHall245([x,z])){const o=new T.Mesh(new T.BoxGeometry(w,.24,d),mats.steel);o.position.set(x,y+h-.12,z);legacyFinalHall245.add(o);}
  else box(x,y+h-.12,z,w,.24,d,'steel');
  // Keep the remaining chapter's seeded placements identical to the former art.
  for(let u=x-w/2+.7;u<x+w/2-.45;u+=2.4)for(let y0=y+2.35;y0<y+h-.6;y0+=2.65){rnd();rnd();}
 }
 const relayTower241=L.TOWERS.find(isRelayTower241);
 const quayTower251=L.TOWERS.find(isQuayTower251);
 for(const t of L.TOWERS.slice(2))if(t!==relayTower241&&t!==quayTower251)tower(...t);
 const vigie251=mountQuayTower251(T,root,mats,{compact,light,steelReady:bridgeSteelReady243,reflectionReady:()=>glassReflection,reflectionMap:()=>domeGlass.material.envMap,legacyTower(parent){
  if(!quayTower251)return;
  const drawMesh=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;};
  const drawBox=(x,y,z,w,h,d,m)=>{const o=drawMesh(new T.BoxGeometry(w,h,d),mats[m],x,y,z);
   o.receiveShadow=m!=='m12RoomGlass';o.userData.noWorldShadow=true;return o;};
  tower(...quayTower251,drawBox,drawMesh);
 }});

 const towerSpill241=light(95.08,21.40,-22.49,0xffcf9a,0,13);
 const apron241=mountM12Parvis241(T,root,mats,{compact,activateLight(){towerSpill241.intensity=76;},legacyTower(parent){
  if(!relayTower241)return;
  const drawMesh=(g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o;};
  const drawBox=(x,y,z,w,h,d,m)=>{const o=drawMesh(new T.BoxGeometry(w,h,d),mats[m],x,y,z);
   o.receiveShadow=m!=='m12RoomGlass';o.userData.noWorldShadow=true;return o;};
  tower(...relayTower241,drawBox,drawMesh);
 }});
 const portalGuardrooms=attachM12PortalGuardrooms(T,root,L.TOWERS,mats);
 for(const [x,y,z] of portalGuardrooms.roofCaps){
  beam([x,y,z],[x+.28,y+1.93,z],.085,'steel');
  beacons.push(mesh(new T.SphereGeometry(.14,8,6),mats.red.clone(),x+.28,y+1.98,z));
 }
 const crownMats={...mats};
 for(const [key,color,emission,source] of [
  ['steel',0x8394a0,0x7d93a3,'steel'],['white',0xa8adb0,0x8c989e,'steel'],
  ['dark',0x677780,0x8795a0,'concrete'],['concrete',0x8b9ba0,0x929fa8,'concrete']
 ]){
  const m=mats[source].clone();m.color.setHex(color);m.roughness=.85;m.metalness=.11;
  m.emissive.setHex(emission);m.emissiveIntensity=.08;crownMats[key]=m;
 }
 const isQuayCrown245=p=>isCivilQuay244([p.x,p.z]);
 const isHallCrown245=p=>isFinalHall245([p.x,p.z]);
 const facilityCrowns=renderRefugeFacilityCrowns(T,root,crownMats,{include:p=>!isQuayCrown245(p)&&!isHallCrown245(p)});
 renderRefugeFacilityCrowns(T,legacyQuai244,crownMats,{include:isQuayCrown245});
 renderRefugeFacilityCrowns(T,legacyFinalHall245,crownMats,{include:isHallCrown245});
 for(const [i,[x,z,y]] of L.COVER.entries()){if(yardCover(x,z))continue;const hostile=x>75&&z<0;box(x,y+.10,z,2.4,.20,.65,'dark');box(x,y+.35,z,2.36,.35,.60,'concrete');box(x,y+.72,z,2.23,.40,.43,'concrete');box(x,y+1.01,z,2.3,.18,.46,'steel');for(const side of [-1,1]){box(x+side*1.02,y+.57,z,.16,.76,.54,'steel');box(x+side*.95,y+.86,z+side*.24,.10,.11,.04,hostile?'pink':'gold');}for(let k=0;k<5;k++)box(x-.84+k*.42,y+.36,z+.308,.16,.12,.025,k%2?'dark':'gold');box(x,y+.74,z+.223,1.32,.16,.02,hostile?'pink':'paint');}
 // Fortress formed around the original open route and the civilian camp.
 const shell=buildRefugeShell(T,root,{box,beam,mesh,light,fixed,mats},{compact,triageParvis:true});
 const triage217=mountM12Triage217(T,root,mats,{compact});
 const camp218=mountM12Camp218(T,root,mats,{compact});
 const gen219=mountM12Gen219(T,root,mats,{compact});
 const rampe220=mountM12Rampe220(T,root,mats,{compact});
 const seuil231=mountM12Seuil231(T,root,mats,{compact});
 const palier228=mountM12Palier228(T,root,mats,{compact});
 const montee227=mountM12Montee227(T,root,mats,{compact});
 const annexe226=mountM12Annexe226(T,root,mats,{compact});
 const baies225=mountM12Baies225(T,root,mats,{compact});
 const toiture224=mountM12Toiture224(T,root,mats,{compact});
 const descente223=mountM12Descente223(T,root,mats,{compact});
 const facade222=mountM12Facade222(T,root,mats,{compact});
 const palier221=mountM12Palier221(T,root,mats,{compact});
 for(const p of REFUGE_GATE_PLATES)fixed({...p,faction:'aegis'});
 for(const l of INFIRMARY.lights)light(INFIRMARY.x+l.u,INFIRMARY.y+l.h-.23,INFIRMARY.z+l.v,0xd1e9e3,38,5.1);
 light(-103,9,69,0xff719f,31,11);
 const accessPost216=mountM12AccessPost216(T,root,mats,{compact,reflection:skyTask.then(()=>skyMap)});
 const civilVans=createM12CivilVans(T,root,{compact});
 lamp(-96,44,4,true);lamp(-66,37,4,true);lamp(-58,23,4,true);
 // Three generators, conduits, control displays and defensive gun silhouettes.
 const generators=createRefugeGeneratorArt(T,root,mats,{compact});
 const genExhaust=attachExhaust(T,root,REFUGE_GENERATOR_SITES.map(({id,x,y,z})=>({id,point:new T.Vector3(x+.67,y+3.46,z+1.23),dx:.72,dz:.68})),{low:compact});
 // A compact flange gives the vapour a visible outlet on the top of each casing.
 for(const {x,y,z} of REFUGE_GENERATOR_SITES){
   cyl(x+.67,y+3.49,z+1.23,.145,.12,'steel');
   cyl(x+.67,y+3.552,z+1.23,.092,.032,'dark');
 }

 for(const {label,x,z,y} of REFUGE_GENERATOR_SITES)
  fixed({title:label,sub:'CIRCUIT DU REFUGE',x,y:y+3.144,z:z+1.723,w:.76,h:.16,faction:'industrial'});

 for(const [x,z,y] of [[-109,-30,10],[-76,-16,10],[31,-55,16],[57,-48,16]]){cyl(x,y+.3,z,.95,.6);box(x,y+1,z,1.45,.75,1.3,'dark');beam([x,y+1.1,z],[x,y+1.25,z+2],.22,'steel','cyl');box(x,y+1.1,z+.68,.6,.12,.07,'blue');}
 // Fires at breach: animated emissive tongues and smoke sprites, restricted number for mobile.
 const smokeCanvas=document.createElement('canvas');smokeCanvas.width=smokeCanvas.height=128;const sp=smokeCanvas.getContext('2d'),grad=sp.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(140,135,145,.48)');grad.addColorStop(.4,'rgba(75,72,82,.25)');grad.addColorStop(1,'rgba(30,30,40,0)');sp.fillStyle=grad;sp.fillRect(0,0,128,128);const smokeTex=new T.CanvasTexture(smokeCanvas);textures.push(smokeTex);
 const breachWrecks=createM12BreachWrecks(T,root,{smokeMap:smokeTex,light,compact});
 lamp(-96,-18,10,true);
 // Subterranean control core: service tunnel, cable trays, server racks and ceiling, open ingress/egress.
 for(const x of [-53,-46,-39,-32,-26]){box(x,2.3,-46,.18,4.6,3,'steel');box(x,4.6,-36,.22,.23,18,'steel');}
 for(const wall of L.CORE_WALLS)box(wall.x,wall.height/2,wall.z,2*wall.hx,wall.height,2*wall.hz,'concrete');
 const roof=L.CORE_ROOF;box(roof.x,roof.y+roof.height/2,roof.z,2*roof.hx,roof.height,2*roof.hz,'dark');
 const coreCeiling=refugeCoreCeiling(roof);
 for(const c of coreCeiling)box(c.x,c.y,c.z,c.w,c.h,c.d,c.m);
 const coreEquipment=createM12CoreEquipment(T,root,L.CORE_RACKS);
 light(-48.9,3.54,-40.12,0xa9d0eb,32,8.5);
 light(-40,3.5,-36,0x5dbcfb,28,18);
 // The glass is supported by a Blender canopy, including the daylight crown and bolted piers.
 const {x:cx,z:cz,y:y0}=RESONANCE_DOME,{segments,rings}=FRAME_GRID;
 const paneGeometry=createResonanceDomeGeometry(T,segments,rings);
 const glazing=paneGeometry.toNonIndexed();paneGeometry.dispose();
 const paneUV=glazing.getAttribute('uv'),paneTint=[];
 for(let i=0;i<paneUV.count;i+=3){
  const u=Math.floor((paneUV.getX(i)+paneUV.getX(i+1)+paneUV.getX(i+2))/3*segments);
  const v=Math.floor((paneUV.getY(i)+paneUV.getY(i+1)+paneUV.getY(i+2))/3*rings);
  const strengths=[.83,.93,.97,.88,1,.91],k=strengths[(u*9+v*5)%strengths.length];
  for(let j=0;j<3;j++)paneTint.push(k,k*.99,Math.min(1,k*1.036));
 }
 glazing.setAttribute('color',new T.Float32BufferAttribute(paneTint,3));
 const glass=new T.MeshStandardMaterial({color:0xaab8bc,transparent:true,opacity:.30,roughness:.34,vertexColors:true,emissive:0x9caec0,emissiveIntensity:.065,
  metalness:.05,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
 const domeGlass=mesh(glazing,glass,cx,y0,cz);domeGlass.name='AEGIS / panneaux vitrés du dôme';domeGlass.castShadow=false;domeGlass.userData.noWorldShadow=true;
 const glassReflection=skyTask.then(()=>{
  if(!skyMap||disposed)return;
  const e=skyMap.clone();e.mapping=T.EquirectangularReflectionMapping;e.needsUpdate=true;textures.push(e);
  glass.envMap=e;glass.envMapIntensity=compact?.25:.41;glass.needsUpdate=true;
  const bay=mats.bayGlass;if(bay){bay.envMap=e;bay.envMapIntensity=.50;bay.needsUpdate=true;}
 });
 const dome234=createDomeInterior234(T,root,mats,{compact});
 // Existing shared light budget; pools under the two wings and suspended ring.
 light(5,21.5,-50.5,0xffddb4,108,15);
 light(5,21.8,-39,0xd4e7f2,90,14);

 const domeFrame=createDomeFrame(T,root,mats,{nearRoute});
 const header=RESONANCE_HEADER;
 box(header.x,header.y,header.z,header.backW,header.backH,header.backDepth,'dark');
 for(const t of header.hangers){
  const x=header.x+t,top=[x,28.24,-31.332];
  beam([x,header.y+.34,header.z],top,.071,'steel','cyl');
  box(x,header.y+.36,header.z,.24,.14,.23,'steel');
  box(...top,.24,.21,.23,'steel');
 }
 for(const s of [-1,1])fixed({title:'DÔME DE RÉSONANCE',sub:s===1?'AEGIS · ACCÈS':'AEGIS · SORTIE',
  x:header.x,y:header.y,z:header.z+s*.096,yaw:s===1?0:Math.PI,w:header.w,h:header.h,faction:'aegis'});
 // A flush rectangular maintenance aisle with steel side seams, not a
 // painted activation ring. The deck's metric material remains continuous.
 // Four short, anchored optical heads replace the luminous floor rings.
 const domeLensMat=new T.MeshBasicMaterial({color:0x416579,toneMapped:false});
 const domeLenses=new T.InstancedMesh(new T.CylinderGeometry(.119,.119,.052,compact?8:12),domeLensMat,L.DOME_EMITTERS.length);
 domeLenses.name='AEGIS / optiques des émetteurs';root.add(domeLenses);
 const projectionLight=light(cx,y0+1.6,cz,0x68bbff,0,9);
 const opticPoses=resonanceOpticPoses(L.DOME_EMITTERS);
 const optiques230=mountM12Optiques230(T,root,mats,opticPoses,{compact});
 const lensPose=new T.Object3D();
 opticPoses.forEach(({x,y,z,yaw},i)=>{
  lensPose.position.set(x,y+.57,z);lensPose.rotation.set(.72,yaw,0,'YXZ');lensPose.updateMatrix();domeLenses.setMatrixAt(i,lensPose.matrix);
 });
 domeLenses.instanceMatrix.needsUpdate=true;domeLenses.computeBoundingSphere();
 const resonanceBays=renderResonanceBays(T,{mats,geo,inst,cyl,beam,box,sign,light,compact,onlyTriage:true});
 const resonanceEquipment=createResonanceEquipment(T,root,mats,{onlyTriage:true});
 const missionKit236=createResonanceMissionKit236(T,root,mats,{compact,omitOptical:true});
 const central238=createOpenSyncStation238(T,root,mats,{compact});
 const centralLight238=light(13.55,18.55,-46.40,0xaccde1,51,7.0);
 const aerial237=createM12ReinforcementArt(T,root,{compact});
 // A weak light spills out of the lit cargo bay, in the existing N12 light pool.
 const cargoSpill237=light(0,0,0,0xffc692,0,8.0),cargoLocal237=new T.Vector3();
 // The relay is a sheltered apparatus. Operate it from the original station.
 const relay=createOrdreRelay(T,root,mats);
 const yard=createDefenceYard(T,root,roomPlan,mats,{low:compact});
 const poste232=mountM12Poste232(T,root,mats,{compact});
 const entree233=mountM12Entree233(T,root,mats,{compact});
 light(28.84,18.92,-29.996,0xffd5a5,56,7.6);
 const relayGlow=light(87.98,15.10,-31.85,0xc45c84,14,7.5);
 // Extraction pad and dropship, taxi lights and edge markings.
 // The aircraft keeps its H and uses actual perimeter lamps rather than a glowing floor outline.
 for(let i=0;i<12;i++){
  const angle=i*Math.PI/6,x=111+10*Math.cos(angle),z=35+10*Math.sin(angle);
  if(!nearRoute(x,z,4,1.1)){cyl(x,4.046,z,.13,.09,'dark');cyl(x,4.092,z,.084,.023,'quayOptic');}
 }
 const {x:shipX,y:shipY,z:shipZ}=SHUTTLE;
 const shuttle=createM12Shuttle(T,root,mats);
 // Thin markings on the deck; never sit on top of the perimeter lights.
 for(const s of [-1,1]){
  quayPaint(shipX+s*1.8,shipY+.038,shipZ,.32,5,'quayLine');
  for(const z of [-3.1,-.48,2.14]){
   quayPaint(shipX+s*6.4,shipY+.0395,shipZ+z,.13,1.30,'quayEdge',s*.29);
   quayPaint(shipX+s*6.78,shipY+.0395,shipZ+z,.13,1.30,'quayEdge',-s*.29);
  }
 }
 quayPaint(shipX,shipY+.038,shipZ,3.6,.34,'quayLine');
 lamp(78,28,4,true,'quayOptic');lamp(120,49,4,true,'quayOptic');
 // Waterfalls below platforms, actual curved mesh and animated water texture.
 const wc=document.createElement('canvas');wc.width=128;wc.height=256;const wctx=wc.getContext('2d');wctx.fillStyle='#507e99';wctx.fillRect(0,0,128,256);for(let i=0;i<180;i++){wctx.fillStyle='rgba(225,247,255,'+(.12+rnd()*.45)+')';wctx.fillRect(rnd()*128,rnd()*256,1+rnd()*4,12+rnd()*65);}const wt=new T.CanvasTexture(wc);wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(2,2);wt.colorSpace=T.SRGBColorSpace;textures.push(wt);
 for(const [x,z,y,w] of [[-55,45,4,6],[29,-23,16,4],[67,-16,12,5],[94,62,4,7],[128,59,4,5]]){const h=y+25,g=new T.PlaneGeometry(w,h,3,12),p=g.attributes.position;for(let j=0;j<p.count;j++){let t=(h/2-p.getY(j))/h;p.setZ(j,4.5*t*t);}g.computeVertexNormals();falls.push(mesh(g,new T.MeshStandardMaterial({map:wt,color:0xb8dfed,roughness:.36,side:T.DoubleSide}),x,y-h/2,z));}
 // The original trigger centre remains clear; each accessible face is on the shoulder.
 for(const it of L.OBJECTIVE_STATIONS){if(automaticStage(12,it.id))continue;
  const station=createObjectiveStation(T,root,it,{chapter:12,low:compact});
  station.root.traverse(o=>{if(o.isMesh&&o.material?.map)textures.push(o.material.map);});
  markers.set(it.id,{station,done:false,active:false});
 }
 // Architectural identity, facade paneling and external service walkways (outside the navigation centreline).
 for(const f of L.FLOORS){for(let x=f.x1+1.8;x<f.x2-1.8;x+=4.5){if(floorAt(x,f.z2+.45)>=f.height-.1)continue;box(x,f.height-3.2,f.z2+.38,2.8,.25,.32,'steel');box(x,f.height-3.55,f.z2+.4,.13,1.1,.25,'steel');} }
 for(const p of facadeSigns)if(p.id!=='embarquement'&&p.id!=='evacuation')fixed(p);
 const foam=[];for(const [x,z,y,w] of [[-55,45,4,6],[29,-23,16,4],[67,-16,12,5],[94,62,4,7],[128,59,4,5]]){for(let j=0;j<(compact?3:6);j++){const o=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0xc0e0e8,transparent:true,opacity:.55,depthWrite:false}));o.position.set(x+(rnd()-.5)*w,-24,z+4+rnd()*2);o.scale.set(w*.8,3,1);root.add(o);foam.push({o,x,z,w,phase:rnd()*6});}}
 const technical252=mountTechnicalAnnex252(T,root,mats,{compact,light,steelReady:bridgeSteelReady243,lensReady:quayReady250,
  reflectionReady:()=>glassReflection,reflectionMap:()=>domeGlass.material.envMap});
 const exteriorModules=createM12ExteriorModules(T,root,mats,{compact,replacement:{...ANNEXE_252,ready:technical252.ready}});
 const refugeDepth=paintRefugeDepth({box,inst,beam},{compact,buildingTrim:false,outpostTrim:false});
 let batchCount=0,total=0;for(const [key,list] of batch){const [g,m]=key.split('|'),o=new T.InstancedMesh(geo[g],mats[m],list.length);list.forEach((matrix,i)=>o.setMatrixAt(i,matrix));o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.castShadow=!low&&g!=='quayPaint'&&g!=='leaf'&&g!=='needles'&&m!=='m12RoomGlass';o.receiveShadow=m!=='m12RoomGlass';if(m==='m12RoomGlass')o.userData.noWorldShadow=true;root.add(o);batchCount++;total+=list.length;}
 // Rain uses one instanced batch, can be omitted on low quality.
 let rain=null;if(!low){const count=compact?180:360,geom=new T.BoxGeometry(.013, .48,.013),mat=new T.MeshBasicMaterial({color:0xb0cfff,transparent:true,opacity:.20,depthWrite:false});rain=new T.InstancedMesh(geom,mat,count);rain.frustumCulled=false;root.add(rain);}
 const partner=createHeroPartnerActor(T,scene,{characterId,low:compact,showcase:{x:-100,y:4,z:75}});
 const quai244=mountM12CivilQuay244(T,root,mats,{compact,legacy:legacyQuai244,light,fallbackPlaque:facadeSigns.find(p=>p.id==='embarquement'),steelReady:bridgeSteelReady243});
 const halle245=mountM12FinalHall245(T,root,mats,{compact,legacy:legacyFinalHall245,light,fallbackPlaque:facadeSigns.find(p=>p.id==='evacuation'),steelReady:bridgeSteelReady243,quayReady:quayReady250});
 let blenderFitouts=null,blenderResidual=null;
 const ready=Promise.all([photoKit.ready,indoorFloorReady,technical252.ready,vigie251.ready,quayReady250,halle245.ready,quai244.ready,bridge242.ready,apron241.ready,descent240.ready,central238.ready,missionKit236.ready,domeFloorTask,glassReflection,dome234.ready,entree233.ready,poste232.ready,seuil231.ready,optiques230.ready,palier228.ready,montee227.ready,annexe226.ready,baies225.ready,toiture224.ready,descente223.ready,facade222.ready,palier221.ready,rampe220.ready,gen219.ready,camp218.ready,triage217.ready,accessPost216.ready,partner.ready,civilians.ready,triageCots.ready,infirmary.ready,domeFrame.ready,shuttle.ready,relay.ready,yard.ready,breachWrecks.ready,civilVans.ready,bridgeStructure.ready,exteriorModules.ready,resonanceEquipment.ready,skyTask,...scanReadiness]).then(async()=>{blenderFitouts=await attachN12FitoutsBlender(T,root,roomPlan,{compact,fallbacks:[objects,coreEquipment]});blenderResidual=await prepareN12Residual(T,scene,{low:compact});if(blenderResidual&&!blenderResidual.apply())blenderResidual.dispose();return {batchCount,total};});
 let resonance=false,visualMode='off',visualStart=0,lastCenter=RESONANCE_HOME;function markDone(id,val=true){technical252.setMission(id,val);halle245.setMission(id,val);const p=markers.get(id);if(p){p.done=val;p.station.setState(val,p.active);}generators.setPowered(id,val);if(REFUGE_GENERATOR_SITES.some(a=>a.id===id))genExhaust.setPowered(id,val);if(id==='relais'){relay.setPowered(!val);relayGlow.intensity=val?0:14;}}
 function setResonance(active){resonance=!!active;resonanceBays.setActive(resonance);resonanceEquipment.setActive(resonance);
  domeLensMat.color.setHex(resonance?0x9bdcff:0x416579);projectionLight.intensity=resonance?32:0;
 }
 return {root,sun,ready,partner,civilVans,technical252,build(){},setDoor(){},setLine(){},openPortal(){},adapt(){},markDone,setResonance,setAvailable(ids){for(const [id,p] of markers){p.active=ids.includes(id);markDone(id,p.done);}},update(t,dt,camera,player,{stage,time=t,flight=null}={}){tickObjectiveStations(markers,dt);aerial237.update(time,flight);
 cargoSpill237.intensity=aerial237.root.visible&&time-flight?.startedAt>=3.25?55:0;
 if(cargoSpill237.intensity>0){
  cargoLocal237.set(0,2.25,2.50).applyEuler(aerial237.root.rotation).add(aerial237.root.position);
  cargoSpill237.position.copy(cargoLocal237);
 }
 genExhaust.update(t,camera);if(skyDome&&camera)camera.getWorldPosition(skyDome.position);wt.offset.y=-t*.55;mistTexture.offset.set((t*.003)%1,(t*.0011)%1);breachWrecks.update(t,player);updateLights(t,player);for(const f of foam){let q=(Math.sin(t*1.4+f.phase)+1)*.5;f.o.position.y=-24+q*1.8;f.o.material.opacity=.25+q*.23;f.o.scale.set(f.w*(.7+q*.3),2.3+q*1.6,1);}for(let i=0;i<beacons.length;i++)beacons[i].visible=Math.sin(t*4+i*.5)>.05;
 missionKit236.setState(resonance,stage);central238.update(resonance,stage,t);
 centralLight238.intensity=resonance&&stage==='resonance'?64:51;
 const desired=resonance?(stage==='assaut'?'assault':'sync'):
   stage==='relais'&&visualMode==='assault'?'memory':visualMode==='memory'&&stage==='relais'&&time-visualStart<12.5?'memory':'off';
 if(visualMode!==desired){visualMode=desired;visualStart=time;}
 civilians.update({mode:visualMode,stage,age:Math.max(0,time-visualStart),now:time,reduced:!!noMotion?.matches});
 const center=visualMode==='assault'&&player?{x:player.x,z:player.z,y:player.elevation}:visualMode==='memory'?lastCenter:RESONANCE_HOME;
 if(visualMode!=='memory')lastCenter=center;
 resonanceModel.update(dt,{mode:visualMode,age:Math.max(0,time-visualStart),center,reduced:!!noMotion?.matches});
 partner.setCompanionVisible(visualMode==='off');

 if(rain&&player){const roofs=[...L.M12_RAIN_ROOFS,M12_RECEPTION_RAIN_ROOF].filter(r=>Math.abs(player.x-r.x)<16+r.hx&&Math.abs(player.z-r.z)<16+r.hz);for(let i=0;i<rain.count;i++){const x=player.x+((i*7.919)%30)-15,z=player.z+((i*4.311)%30)-15,y=player.elevation+((i*1.137-t*13)%16+16)%16;tmp.position.set(x,y,z);tmp.rotation.set(.18,0,-.12);const sheltered=Math.min(rainCoverHeight(x,z,player.elevation+.2,roofs),domeRainCeiling(x,z,player.elevation+.2));tmp.scale.setScalar(Number.isFinite(sheltered)&&y<sheltered+.2?0:1);tmp.updateMatrix();rain.setMatrixAt(i,tmp.matrix);}rain.instanceMatrix.needsUpdate=true;}
 neritic.update(t);routeFilms.update(t);partner.update(t,dt,camera,{pulse:resonance?1:0});
 },stats:()=>({blenderResidual:blenderResidual?.report,blenderFitouts:blenderFitouts?.report,hf:{...photoKit.stats(),skippedRockTexels},halle245:halle245.stats(),quayMaps250,vigie251:vigie251.stats(),technical252:technical252.stats(),quai244:quai244.stats(),lumiere243:{sources:deckEmitters243.length,active:lightPool.filter(o=>o.userData.source?.evac243&&o.intensity>0).length,pool:lightPool.length,mapSize:bridgeSteel243?.map?.image?.width??0,normalSize:bridgeSteel243?.normalMap?.image?.width??0},bridge242:bridge242.stats(),apron241:apron241.stats(),descent240:descent240.stats(),optique238:central238.stats(),transport237:aerial237.stats(),missionKit236:missionKit236.stats(),dome234:{...dome234.stats(),domeSavedTriangles},entree233:entree233.stats(),poste232:poste232.stats(),seuil231:seuil231.stats(),optiques230:optiques230.stats(),palier228:palier228.stats(),montee227:montee227.stats(),annexe226:annexe226.stats(),baies225:baies225.stats(),toiture224:toiture224.stats(),descente223:descente223.stats(),facade222:facade222.stats(),palier221:palier221.stats(),rampe220:rampe220.stats(),gen219:gen219.stats(),camp218:camp218.stats(),triage217:triage217.stats(),accessPost216:accessPost216.stats(),technicalFloor:technical.stats(),routeBeacons:routeBeacons.length,evacRailLights:evacRailLights.length,triageCots:triageCots.stats(),infirmary:infirmary.stats(),domeFrame:domeFrame.stats(),shuttle:shuttle.stats(),relay:relay.stats(),yard:yard.stats(),breachWrecks:breachWrecks.stats(),civilVans:civilVans.stats(),bridgeStructure:bridgeStructure.stats(),exteriorModules:exteriorModules.stats(),coreEquipment:{sites:coreEquipment.sites.length,triangles:coreEquipment.triangles},roomObjects:{sites:objects.sites,drawCalls:objects.drawCalls,triangles:objects.triangles},genExhaust:genExhaust.stats(),portalGuardrooms,rebuiltFacades,perimeterMist,revision:'m12-art-v6',photoSky,facilityCrowns,shell:{arches:shell.arches,bays:shell.bays,panels:shell.panels,abris:shell.abris,entryRoom:shell.entryRoom,batches:shell.batches,reception:shell.reception,spurs:REFUGE_SPURS.length},skyRenderer:skyDome?'dome':photoSky?'equirectangular':'colour',refugeDepth,northDistrict,resonanceBays:resonanceBays.count,resonanceEquipment:resonanceEquipment.stats(),fixedPlaques:fixedPanels.length,coreCeiling:coreCeiling.length,batchCount,instances:total,deckCells:cells.length,objectiveStations:markers.size,floorMaterials:deckBatches.size,scanLoaded,scanFailed,localLights:lightPool.length,lightSelectionWork:{...lightSelectionWork},generators:REFUGE_GENERATOR_SITES.length,generatorArt:generators.stats(),waterfalls:falls.length,secondHero:partner.hero,partner:partner.stats(),resonance,resonanceVisual:resonanceModel.stats(),civilians:civilians.stats()}),dispose(){blenderResidual?.dispose();blenderFitouts?.dispose();technical252.dispose();vigie251.dispose();halle245.dispose();quai244.dispose();bridge242.dispose();apron241.dispose();descent240.dispose();central238.dispose();aerial237.dispose();missionKit236.dispose();dome234.dispose();entree233.dispose();poste232.dispose();seuil231.dispose();optiques230.dispose();palier228.dispose();montee227.dispose();annexe226.dispose();baies225.dispose();toiture224.dispose();descente223.dispose();facade222.dispose();palier221.dispose();rampe220.dispose();gen219.dispose();camp218.dispose();triage217.dispose();accessPost216.dispose();shell.dispose();moon.dispose();if(disposed)return;disposed=true;neritic.dispose();routeFilms.dispose();if(scene.background===skyMap)scene.background=null;if(skyDome){skyDome.removeFromParent();skyDome.geometry.dispose();skyDome.material.dispose();}skyMap?.dispose();triageCots.dispose();infirmary.dispose();photoKit.dispose();domeFrame.dispose();shuttle.dispose();relay.dispose();yard.dispose();breachWrecks.dispose();civilVans.dispose();bridgeStructure.dispose();exteriorModules.dispose();resonanceEquipment.dispose();if(!blenderFitouts){coreEquipment.dispose();objects.dispose();}resonanceModel.dispose();genExhaust.dispose();generators.dispose();civilians.dispose();partner.dispose();for(const p of fixedPanels){p.geometry.dispose();p.material.dispose();p.removeFromParent();}root.traverse(o=>{if(o.isMesh){o.geometry?.dispose();o.material?.dispose();}});textures.forEach(t=>t.dispose());root.removeFromParent();sun.removeFromParent();}};
}

