import {loadResidentAnnex} from './aegis-resident-annex-art.js?v=1';
import {finishRefugeMetal} from './aegis-refuge-metal.js?v=1';
import {maraArrivedInBrowser} from './story-contacts.js';
import {attachWorkshopBench} from './aegis-workshop-placement.js';
import {createWorkshopChair} from './aegis-workshop-chair.js';
import {deferredRefugeShowcase} from './refuge-deferred-showcase.js';
import {shadowOverlay} from './shadow-reach-policy.js';
import {createGabAssistant} from './aegis-gab-routine.js?v=conversation-v2';
import {APARTMENT_CEILING_ZONES,createAegisCeilingKit,retireApartmentCeiling} from './aegis-ceiling-kit.js?v=nuits-1';
import {loadAegisCourPlanterKit} from './aegis-cour-planter-blender.js';
import {loadAegisBriefingKit} from './aegis-briefing-blender.js';
import {loadAegisCourSidesKit} from './aegis-cour-sides-blender.js';
import {loadAegisCourEntryKit} from './aegis-cour-entry-blender.js';
import {loadAegisSasKit} from './aegis-service-sas-blender.js';
import {loadAegisVestiaireKit} from './aegis-service-vestiaire-blender.js';
import {loadAegisLogisticsKit} from './aegis-logistics-blender.js';
import {loadAegisLandingKit} from './aegis-landing-blender.js?v=forum-bridge-2-raccords-3';
import {loadAegisStairKit} from './aegis-stair-blender.js';
import {loadOptionalAegisDecor} from './aegis-optional-decor.js';
import {loadAegisArchiveKit} from './aegis-archive-blender.js';
import {loadAegisLoungeKit} from './aegis-lounge-blender.js';
import {loadAegisForumKit} from './aegis-forum-welcome.js?v=accueil-2-rd3';
import {loadAegisCanteenKit} from './aegis-canteen-art.js?v=blender-1';
import {loadAegisCommandKit} from './aegis-operations-art.js?v=clinic-command-v1';
import {loadAegisClinicKit} from './aegis-clinic-blender.js?v=formes-clinique-2';
import {loadAegisWorkshopKit} from './aegis-workshop-blender.js';
import {fetchBlenderGym,makeBlenderGym,retireLegacyRower} from './aegis-gym-blender.js';
import {REFUGE_WINDOW_PLATE,setupRefugeWindowMap,moveRefugeWindowMap} from './refuge-window-panorama.js';
import {sectorizeRefugeGeometry} from './refuge-mesh-culling.js';
import {installApartmentV3,redistributeApartmentMesh,attachRoomTransform,APARTMENT_V3_DOORS} from './aegis-apartment-v3.js?v=carrelage-1';
import {fetchBlenderSalon,makeBlenderSalon,retireLegacySalonFurniture} from './aegis-salon-blender.js';
import {loadAegisDoorKit} from './aegis-door-blender.js';
import {loadAegisSuiteKit} from './aegis-suite-blender.js';
import {createApartmentV3Art} from './aegis-apartment-v3-art.js?v=ceramique-2';
import {shadowsEnabled,watchShadows} from './shadow-options.js';
import {extendFitnessLayout} from './hideout-fitness.js';
import {createOutfitLockerArt,installOutfitLockers,replaceLooseOutfitCrates,loadAegisLockerKit} from './aegis-outfit-lockers.js?v=blender-1';
import {createGymFinish,installGymFurniture} from './aegis-gym-art.js';
import {createCompanionDockArt,replaceDockFoyer,loadAegisDockKit} from './aegis-companion-docks.js?v=blender-v1';
import {removeOldDoorControls} from './aegis-door-controls.js?v=nano-docks-v1-outils-1-dortoir-est1';
import {createPrivateRoomArt,removeObsoletePrivateDetails} from './aegis-private-rooms.js?v=coherence-v1';
import {createAegisShell} from './aegis-environment-depth.js?v=refuge-dortoir-lylu-1';
import {createStreetDressing} from './hideout-district-dressing.js?v=access-v2';
import {removeObsoleteDistrictFaces,normalizeDistrictPlan} from './hideout-district-layout.js?v=access-v3';
import {createHideoutDistrictArt} from './hideout-district-art.js?v=plaques-1';
import {replaceHideoutBathroom} from './hideout-bathroom-renovation.js?v=private-audit-v1';
import {createVie,loadAegisVie} from './aegis-vie.js';
import {makeRefugeFloors} from './aegis-refuge-floors.js?v=refuge-dortoir-lylu-5-rd3-b03-dortoir-est1';
import {finishMaterial,loadAegisFinishMaps} from './aegis-material-finishes.js';
import {parsePWM} from './blender-models.js';
import {readRefugePWM,createRefugeBootMaps} from './refuge-boot-assets.js';
import {createHideoutEnhancements,diversifyHideoutScreens} from './hideout-enhancements.js?v=homepod-direct-1';
import {extendAegisLayout,removeOriginalSideWalls,createAegisExpansion} from './hideout-aegis.js?v=formes-clinique-2';
import {extendRefugeLayout} from './aegis-refuge-layout.js?v=radio-v26-b03-dortoir-est1';
import {createRefugeArt} from './aegis-refuge-art.js?v=nano-techniciens-1-tenues-1-boot-budget2-n07-life2-outils-1-dortoir-est1';
import {createApartmentDetail} from './aegis-apartment-detail.js?v=chambres-eteintes-2';
import {createAegisRoomFixtures,retireAegisRoomFixtures} from './aegis-room-fixtures.js?v=atelier-mur-nord-2-outils-1';
import {createNanoWorkshopArt} from './nano-workshop-art.js';
export async function loadHideoutArt(T,{onProgress=()=>{},low=false,webgpu=false,displayOutfits=true,deferExterior=false,deferShowcase=false,hero='ghju',macCompact=false,iosUltra=false,compactBoot=false,recoveryBoot=false,renderer=null}={}){
 const root=new T.Group();root.name='La Planque · modélisation Blender';onProgress(.08,'Géométrie du refuge');
 const annexTask=loadResidentAnnex(T,{low}).then(annex=>({annex}),error=>({error}));
 let [meshResponse,materialResponse,layoutResponse]=await Promise.all(['planque.pwm.gz','materials.json','layout.json'].map(f=>fetch(new URL('./assets/hideout/'+f,import.meta.url))));
 for(const response of [meshResponse,materialResponse,layoutResponse])if(!response.ok)throw Error('Ressource de la planque indisponible ('+response.status+')');
 let modeLabel='Géométrie du refuge',readProgress=.10;
 let payload=await readRefugePWM(meshResponse,{
  onMode(format){modeLabel=format==='gzip'?'Décompression de la géométrie':'Lecture du maillage natif';onProgress(readProgress,modeLabel);},
  onDownload(n,total){const ratio=total>0?Math.min(1,n/total):Math.min(.95,n/(n+1024*1024));readProgress=Math.max(readProgress,.10+.28*ratio);onProgress(readProgress,modeLabel+' · '+(n/1048576).toFixed(2)+' Mo');}
 });
 const downloadBytes=payload.downloadBytes,decodedBytes=payload.decodedBytes;meshResponse=null;
 const [definitions,layout]=await Promise.all([materialResponse.json(),layoutResponse.json()]);materialResponse=layoutResponse=null;
 onProgress(.40,'Décodage des maillages du refuge');
 const parsed=parsePWM(T,payload.buffer);
 // parsePWM copies all quantized attributes AND the index (including UV0 and
 // colour slices). No geometry still refers to this 14.99 MB input buffer.
 payload.buffer=null;payload=null;
 onProgress(.45,'Découpage des surfaces du refuge');
 if(compactBoot)await new Promise(resolve=>setTimeout(resolve,0));
 const retiredRoomProps=retireAegisRoomFixtures(parsed.primitives);const bathroomReplacement=replaceHideoutBathroom(parsed.primitives,layout),privateRemovals=removeObsoletePrivateDetails(parsed.primitives),dockRemovals=replaceDockFoyer(parsed.primitives,layout);
 const retiredOutfitCrates=replaceLooseOutfitCrates(parsed.primitives,layout);
 const retiredDoorControls=removeOldDoorControls(parsed.primitives,layout.doors);
 const retiredFacades=removeObsoleteDistrictFaces(T,parsed.primitives),materials=new Map(),textures=[],loader=new T.TextureLoader();
 const expectedTextureSources=new Set(),texKey=(space,name,color,clamp)=>JSON.stringify([space,name,!!color,!!clamp]);
 for(const m of Object.values(definitions)){
  const space=m.panorama||m.textureSpace==='hideout'?'hideout':'cc0';
  if(m.panorama)expectedTextureSources.add(texKey(space,REFUGE_WINDOW_PLATE,true,true));
  else if(!recoveryBoot&&m.texture)expectedTextureSources.add(texKey(space,m.texture,true,m.localUV));
  const enhanced=iosUltra&&/^(steel|concrete)-/.test(m.normalMap||'');
  if(m.normalMap&&!compactBoot&&!enhanced&&(!low||/^(fabric|deck)-/.test(m.normalMap)))expectedTextureSources.add(texKey(space,m.normalMap,false,false));
  if(m.roughnessMap&&!compactBoot&&!enhanced&&!low)expectedTextureSources.add(texKey(space,m.roughnessMap,false,false));
 }
 const expectedTextures=Math.max(1,expectedTextureSources.size);
 const bootMaps=createRefugeBootMaps(T,{loader,compact:compactBoot,low,onTexture:t=>textures.push(t),onSettled:({name,ok,loaded,failed})=>{
  const n=loaded+failed;onProgress(.50+.10*Math.min(1,n/expectedTextures),'Textures du refuge · '+n+'/'+Math.max(expectedTextures,n)+' · '+name+(ok?'':' (repli)'));
 }});
 const texture=bootMaps.load,configureTexture=bootMaps.configure;
 onProgress(.50,'Textures du refuge · '+expectedTextures+' images');
 const optionalDecor=(load,options)=>compactBoot?Promise.resolve(null):loadOptionalAegisDecor(load,options);
 const lifeTask=optionalDecor(read=>loadAegisVie(T,read),{low});
 const planterTask=optionalDecor(loadAegisCourPlanterKit, {low});
 const briefingTask=optionalDecor(loadAegisBriefingKit, {low});
 const courSidesTask=optionalDecor(loadAegisCourSidesKit, {low});
 const courEntryTask=optionalDecor(loadAegisCourEntryKit, {low});
 const sasTask=optionalDecor(loadAegisSasKit, {low});
 const vestiaireTask=optionalDecor(loadAegisVestiaireKit, {low});
 const logisticsTask=optionalDecor(loadAegisLogisticsKit, {low});
 const landingTask=optionalDecor(loadAegisLandingKit, {low});
 const stairTask=optionalDecor(loadAegisStairKit, {low});
 const archiveTask=optionalDecor(loadAegisArchiveKit, {low});
 const loungeTask=optionalDecor(loadAegisLoungeKit, {low});
 const forumTask=optionalDecor(loadAegisForumKit, {low});
 const canteenTask=optionalDecor(loadAegisCanteenKit, {low});
 const commandTask=optionalDecor(loadAegisCommandKit, {low});
 const clinicTask=optionalDecor(loadAegisClinicKit, {low});
 const lockerTask=optionalDecor(loadAegisLockerKit, {low});
 const dockTask=optionalDecor(loadAegisDockKit, {low});
 const workshopTask=optionalDecor(loadAegisWorkshopKit, {low});
 const gymBytes=optionalDecor(fetchBlenderGym, {low});
 const salonBytes=optionalDecor(fetchBlenderSalon, {low});
 const doorTask=optionalDecor(read=>loadAegisDoorKit({read}), {low});
 const suiteTask=optionalDecor(read=>loadAegisSuiteKit({read}), {low});
 async function finishTexture(name,{space,color=false,scale=1}){
  const t=await optionalDecor(async(_read,signal)=>{
   const response=await fetch(new URL('./assets/'+space+'/'+name,import.meta.url),{signal});
   if(!response.ok)throw Error('Optional finish unavailable');
   const blob=await response.blob();
   if(signal.aborted)return null;
   const url=URL.createObjectURL(blob);
   try{return configureTexture(await loader.loadAsync(url),{color,scale});}
   finally{URL.revokeObjectURL(url);}
  }, {low});
  if(!t)throw Error('Optional finish bypassed');
  textures.push(t);return t;
 }
 const finishTask=loadAegisFinishMaps(finishTexture,{low});
 const detailMaps=new Map();
 function optionalDetail(name,space,scale){
  const key=[name,space,scale].join('/');
  if(!detailMaps.has(key))detailMaps.set(key,finishTexture(name,{space,scale}).catch(()=>null));
  return detailMaps.get(key);
 }
 await Promise.all(Object.entries(definitions).map(async([name,m])=>{
  const color=new T.Color(...m.color),space=m.panorama||m.textureSpace==='hideout'?'hideout':'cc0',scale=m.uvScale||1;
  let map=null;
  try{map=recoveryBoot&&!m.panorama?null:m.panorama?
   await texture(REFUGE_WINDOW_PLATE,{space,color:true,clamp:true}).catch(()=>texture(m.panorama,{space,color:true,clamp:true})):
   m.texture?await texture(m.texture,{space,color:true,scale,clamp:m.localUV}):null;
  }catch(error){if(!compactBoot)throw error;}
  if(m.panorama&&map)setupRefugeWindowMap(map);
  // Mobile Ultra adds shared 512px steel/concrete detail; keep other mobile
  // materials and meshes compact and allow missing maps to fall back cleanly.
  const enhanced=iosUltra&&/^(steel|concrete)-/.test(m.normalMap||'');
  const extra=path=>optionalDetail(path,space,scale);
  const detailNormal=m.normalMap&&!compactBoot&&(!low||enhanced||/^(fabric|deck)-/.test(m.normalMap));
  const [normalMap,roughnessMap]=await Promise.all([detailNormal?(enhanced?extra(m.normalMap):texture(m.normalMap,{space,scale})):null,m.roughnessMap&&!compactBoot&&(!low||enhanced)?(enhanced?extra(m.roughnessMap):texture(m.roughnessMap,{space,scale})):null]);
  const Kind=m.frost&&!low?T.MeshPhysicalMaterial:T.MeshStandardMaterial;
  const normalStrength=low&&!enhanced ? .35 : .55;
  const parameters={color:m.localUV?0xffffff:color,map,normalMap,normalScale:new T.Vector2(normalStrength,normalStrength),roughnessMap,bumpMap:!normalMap&&!low&&!m.localUV?map:null,bumpScale:.009,metalness:m.metalness,roughness:roughnessMap?1:m.roughness,transparent:m.alpha<1,opacity:m.alpha,depthWrite:m.alpha>=1,side:m.alpha<1||m.doubleSided?T.DoubleSide:T.FrontSide,emissive:m.localUV?0xffffff:m.emissive?new T.Color(...m.color):0,emissiveMap:m.localUV?map:null,emissiveIntensity:m.localUV?.55:m.emissive||0};
  if(m.frost)Object.assign(parameters,{roughness:.64,metalness:0,emissive:new T.Color(.30,.40,.44),emissiveIntensity:.12});
  if(m.frost&&!low)Object.assign(parameters,{clearcoat:1,clearcoatRoughness:.16,specularIntensity:1.1,transmission:0,thickness:.042});
  const material=m.panorama?new T.MeshBasicMaterial({map,color:map?0xffffff:0x70849b,toneMapped:false}):m.emissive>=2?new T.MeshBasicMaterial({color:color.multiplyScalar(1.35),toneMapped:false}):new Kind(parameters);materials.set(name,material);
 }));
 onProgress(.61,'Assemblage des matériaux et du mobilier');
 const [finishes,suiteKit]=await Promise.all([finishTask,suiteTask]);
 const brushed=materials.get('Métal brossé');
 if(finishes.get('brushed')){brushed.roughnessMap=null;brushed.normalMap=null;brushed.bumpMap=null;}
 finishMaterial(brushed,finishes,'brushed');
 const polished=finishRefugeMetal(T,materials,{low});
 const [salon,gymBlender]=await Promise.all([
  makeBlenderSalon(T,materials,{low,finishes,bytesTask:salonBytes}).catch(()=>null),
  makeBlenderGym(T,materials,{low,finishes,bytesTask:gymBytes}).catch(()=>null)
 ]);
 const retiredRower=gymBlender?retireLegacyRower(parsed.primitives):0;
 const salonRetired=salon?retireLegacySalonFurniture(parsed.primitives):null;
 if(salon)root.add(salon.root);
 onProgress(.64,'Réaménagement des pièces de la planque');
 const oldPlan=redistributeApartmentMesh(T,parsed.primitives),retiredRoof=retireApartmentCeiling(T,parsed.primitives);
 const apartmentCeiling=createAegisCeilingKit(T,materials,APARTMENT_CEILING_ZONES,{low});root.add(apartmentCeiling.root);apartmentCeiling.setVisible(false);
 for(const p of parsed.primitives){const mesh=new T.Mesh(p.geometry,materials.get(p.material));mesh.name='Blender / '+p.material;mesh.castShadow=p.material!=='Verre'&&!definitions[p.material]?.emissive;mesh.receiveShadow=true;mesh.userData.interior=!!definitions[p.material]?.interior;mesh.visible=!mesh.userData.interior;root.add(mesh);}
 const removedSideFaces=removeOriginalSideWalls(T,parsed.primitives);extendAegisLayout(layout);const [clinicKit,commandKit]=await Promise.all([clinicTask,commandTask]),aegis=createAegisExpansion(T,layout,materials,{low,finishes,apartmentDoors:APARTMENT_V3_DOORS,clinicKit,commandKit});clinicKit?.dispose();commandKit?.dispose();root.add(aegis.root);
 extendRefugeLayout(layout);normalizeDistrictPlan(layout);installGymFurniture(layout);installOutfitLockers(layout);extendFitnessLayout(layout);installApartmentV3(layout,{hero});const privateV3=createApartmentV3Art(T,materials,{low,webgpu,finishes,suiteKit});suiteKit?.dispose();root.add(privateV3.root);const [canteenKit,forumKit,loungeKit,archiveKit,stairKit,landingKit,logisticsKit,vestiaireKit,sasKit,courEntryKit,courSidesKit,briefingKit,planterKit]=await Promise.all([canteenTask,forumTask,loungeTask,archiveTask,stairTask,landingTask,logisticsTask,vestiaireTask,sasTask,courEntryTask,courSidesTask,briefingTask,planterTask]);
 const district=createHideoutDistrictArt(T,{low,facadeZ:11.9,courEntryKit,courSidesKit});courEntryKit?.dispose();courSidesKit?.dispose();
 const refuge=createRefugeArt(T,materials,{low,renderer,finishes,apartmentV3:true,canteenKit,forumKit,loungeKit,archiveKit,stairKit,landingKit,logisticsKit,vestiaireKit,sasKit,courEntryBlender:district.snapshot().courEntryBlender,briefingKit,planterKit,maraHere:maraArrivedInBrowser(hero)});briefingKit?.dispose();planterKit?.dispose();canteenKit?.dispose();forumKit?.dispose();loungeKit?.dispose();archiveKit?.dispose();stairKit?.dispose();landingKit?.dispose();logisticsKit?.dispose();vestiaireKit?.dispose();sasKit?.dispose();root.add(refuge.root);
 const annexResult=await annexTask;if(annexResult.error)throw annexResult.error;const residentAnnex=annexResult.annex;root.add(residentAnnex.root);
 const life=createVie(T,layout,await lifeTask,low);if(life)root.add(life.root);
 onProgress(.72,'Installation des couloirs et des plafonds');
 const [floorFinishes,newShell]=await Promise.all([makeRefugeFloors(T,materials,{low,finishes,apartmentV3:true,objects:life?.objects}),createAegisShell(T,materials,{low}),refuge.ready]);root.add(floorFinishes.root,floorFinishes.apartment,newShell.upper,newShell.lower);
 const screenArt=layout.enhancementRevision&&parsed.primitives.find(p=>p.material==='Écran sombre');const screens=screenArt?diversifyHideoutScreens(T,screenArt.geometry,materials.get('Écran sombre')):null;if(screens)textures.push(screens.map);
 const extras=layout.enhancementRevision?createHideoutEnhancements(T,layout,materials,{low}):null;if(extras)root.add(extras.root);
 const domestic=createApartmentDetail(T,materials,{low,finishes,apartmentV3:true}),privateRooms=createPrivateRoomArt(T,materials,{low});root.add(domestic.root,privateRooms.root);
 for(const child of [...privateRooms.root.children]){
  const id=child.name.split(' / ').at(-1);
  if(['dortoir','bain','salon'].includes(id))child.removeFromParent();
 }
 const roomProps=createAegisRoomFixtures(T,{low,apartmentV3:true,clinicBlender:!!aegis.snapshot().clinicBlender,sasBlender:refuge.snapshot().sasBlender,planterBlender:refuge.snapshot().courtyardTree.planterBlender});root.add(roomProps.root);
 const dockKit=await dockTask,docks=createCompanionDockArt(T,materials,{low,dockKit});dockKit?.dispose();
 const gymFinish=createGymFinish(T,materials,{low,finishes,blender:!!gymBlender});if(gymBlender)gymFinish.root.add(gymBlender.root);root.add(docks.root);const gymFrame=attachRoomTransform(T,root,gymFinish.root,'gym');
 const lockerKit=await lockerTask,lockers=createOutfitLockerArt(T,materials,{low,lockerKit}),lockersFrame=lockers.root;lockerKit?.dispose();lockersFrame.position.set(10.32,0,-6.90);lockersFrame.rotation.y=-Math.PI/2;lockersFrame.scale.x=.84;root.add(lockersFrame);
 root.add(district.root);
 const street=createStreetDressing(T,{low});root.add(street.root);
 onProgress(.77,'Assemblage de l’atelier');
 const workshopKit=await workshopTask;
 let workshop;
 try{workshop=createNanoWorkshopArt(T,{low,finishes,workshopKit});}
 catch(e){if(!workshopKit)throw e;workshop=createNanoWorkshopArt(T,{low,finishes});}
 finally{workshopKit?.dispose();}
 const workshopFrame=attachWorkshopBench(workshop.root);root.add(workshopFrame);
 const workshopChair=createWorkshopChair(T,{low});root.add(workshopChair.root);
 const contacts=addHideoutContacts(T,root,layout);onProgress(.80,'Armes et tenues originales');
 const [{loadHideoutShowcase},{createHideoutCity},{createHideoutDoors}]=await Promise.all([import('./hideout-showcase-assets.js?v=spheres-hall-2-mission-cycle-1'),import('./hideout-city.js?v=exterior-only-1'),import('./hideout-doors.js?v=battues-toutes-portes-1-outils-1')]);
 let city=null,cityPending=null,cityFailed=false,cityDisposed=false,cityIsOverview=false,citySuspended=false,cityEpoch=0;
 const windowMap=materials.get('Panorama Vesper')?.map;
 function startExterior(){
  if(city||cityPending||cityFailed||cityDisposed||citySuspended)return cityPending;
  const epoch=cityEpoch;
  cityPending=createHideoutCity(materials,{low,windowPass:false}).then(loaded=>{
   if(cityDisposed||citySuspended||epoch!==cityEpoch){loaded.dispose();return;}
   city=loaded;city.backdrop.visible=cityIsOverview;root.add(city.backdrop);
  }).catch(error=>{cityFailed=true;console.warn('Planque / panorama statique conservé',error);}).finally(()=>{cityPending=null;});
  return cityPending;
 }
 function suspendExterior(on){
  if(citySuspended===on)return;
  citySuspended=on;
  if(!on)return;
  cityEpoch++;
  // No offscreen window pass is running on this release. The picture never
  // depends on the city resource, even if a pending aerial load is dropped.
  city?.dispose();city=null;
 }
 const loadShowcase=()=>loadHideoutShowcase(T,{low,displayOutfits,layout,maxTextureEdge:compactBoot?384:0});
 const showcase=deferShowcase?deferredRefugeShowcase(new T.Group(),loadShowcase,{
  onError:error=>console.warn('Planque / présentoirs décoratifs',error)
 }):await loadShowcase();
 if(!deferExterior)await startExterior();
 root.add(showcase.root);
 const doors=createHideoutDoors(layout,materials,{low,doorKit:await doorTask});root.add(doors.root);
 // The original opaque furniture meshes span walls and entire rooms.
 // Mobile submits only the sector bounds in view, using identical faces.
 const sectors=[],sectorGroups=[];
 if((low||macCompact)&&!compactBoot){
  const dense=new Set(['Métal brossé','Cadres anthracite','Tissu rose','Acier patiné']);
  for(const p of parsed.primitives){
   const original=root.children.find(m=>m.isMesh&&m.geometry===p.geometry);
   if(!original||original.material.transparent)continue;
   if(!dense.has(p.material)&&!(macCompact&&p.geometry.index.count>=36000))continue;
   const chunks=sectorizeRefugeGeometry(T,p.geometry);
   if(!chunks)continue;
   const group=new T.Group();group.name=original.name;group.userData={...original.userData};
   group.visible=original.visible;root.add(group);group.add(original);original.visible=true;
   const meshes=[];
   for(const [i,geometry] of chunks.entries()){
    const mesh=new T.Mesh(geometry,original.material);mesh.name=original.name+' / secteur '+(i+1);
    mesh.castShadow=original.castShadow;mesh.receiveShadow=original.receiveShadow;group.add(mesh);mesh.visible=false;meshes.push(mesh);sectors.push(geometry);
   }
   sectorGroups.push({original,meshes,group,total:p.geometry.index.count});
  }
 }
 const viewFrustum=new T.Frustum(),viewClip=new T.Matrix4(),sphere=new T.Sphere();
 function applySectorCamera(camera){
  const valid=camera?.isCamera&&!camera.isArrayCamera;
  if(valid){camera.updateMatrixWorld();viewClip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);viewFrustum.setFromProjectionMatrix(viewClip,camera.coordinateSystem,camera.reversedDepth);}
  for(const {original,meshes,group,total} of sectorGroups){
   let visible=total;
   if(valid&&group.visible){
    group.updateWorldMatrix(true,false);visible=0;
    // planque-coupe.js peut avoir recoupé ou vidé un secteur : sa sphère est alors à recalculer, et il peut ne plus avoir d'index.
    for(const mesh of meshes){
     const g=mesh.geometry;if(mesh.parent!==group||!g.index)continue;
     if(!g.boundingSphere)g.computeBoundingSphere();
     if(viewFrustum.intersectsSphere(sphere.copy(g.boundingSphere).applyMatrix4(group.matrixWorld)))visible+=g.index.count;
    }
   }
   // In a wide view, keep the original single draw when splitting would
   // mostly add CPU draw calls rather than remove enough triangles.
   const split=total-visible>=Math.max(24000,total*.15);
   original.visible=!split;for(const mesh of meshes)mesh.visible=split;
  }
 }
 const gabAssistant=createGabAssistant(T,root,{layout,doorRuntime:doors});
 const apartment=root.children.filter(o=>o.name.startsWith('Blender / '));
 const upstairs=[aegis.root,showcase.root,extras?.root,domestic.root,privateRooms.root,docks.root,gymFrame,lockersFrame,workshopFrame,workshopChair.root,privateV3.root,salon?.root,district.root,street.root,floorFinishes.apartment,newShell.upper,contacts.mesh].filter(Boolean);
 // Below the landing the opaque upper slab hides the private furniture.
 // Keep the shell, glazed facade and street visible over the parapet.
 const privateContents=[showcase.root,extras?.root,domestic.root,privateRooms.root,docks.root,gymFrame,lockersFrame,workshopFrame,workshopChair.root,salon?.root].filter(Boolean);
 let interior=false,showApartment=true,showPrivate=true;
 function syncVisibility(){
  for(const mesh of apartment)mesh.visible=showApartment&&(!mesh.userData.interior||interior);
  for(const group of upstairs)group.visible=showApartment;
  if(!showPrivate)for(const group of privateContents)group.visible=false;
  contacts.mesh.visible=showApartment&&shadowsEnabled();
  apartmentCeiling.setVisible(showApartment&&interior);
 }
 const unwatchShadows=watchShadows(on=>{contacts.mesh.visible=showApartment&&on;});
 onProgress(.89,'Préparation de la planque');return{root,layout,materials,briefingDisplay:refuge.briefingDisplay,rdDialogue:refuge.rdDialogue,tenues:refuge.tenues,habilleur:refuge.habilleur,workshop,triangles:parsed.triangles-oldPlan.removed,batches:parsed.primitives.length,downloadBytes,source:'assets/hideout/PinkWars_Planque.blend',startShowcase:()=>showcase.start?.(),setGabNavigation(nav,options={}){gabAssistant.setNavigation(nav);refuge.setResidentNavigation?.(nav,{doors:()=>doors.states,openDoor:id=>doors.open(id),...options});},nanoStaffVisualsReady:refuge.nanoStaffVisualsReady,residentOccupants:refuge.residentOccupants,gabTVPlaying:gabAssistant.tvPlaying,gab:gabAssistant,showcase:()=>showcase.snapshot(),saySphere:(...a)=>showcase.saySphere?.(...a),stopSpheres:()=>showcase.stopSpheres?.(),sphereStatus:()=>showcase.sphereStatus?.()??{ready:false,spheres:[]},updateEnhancements(t,player,complete,charging,training,sphereOptions={}){
  const seen=!player||player.elevation>-7.4&&player.z<35;
  const roomsVisible=!player||player.elevation>-3.1||player.z<17;
  if(seen!==showApartment||showPrivate!==roomsVisible){showApartment=seen;showPrivate=roomsVisible;syncVisibility();}
  apartmentCeiling.applyPlayer(player);aegis.updateCeilings(player);refuge.updateCeilings(player);
  cityIsOverview=!player;if(city)city.backdrop.visible=cityIsOverview;
  if(!player||player.z<14)extras?.update(t,training);if(!player||player.x>4&&player.z<12&&player.z>1.8)workshop.update(t);domestic.update(player);privateV3.updateWater(t);aegis.updateOperations(player);showcase.liftCompanions(docks.update(t,player,charging),{time:t,player,charging,...sphereOptions});district.update(t,player);street.update(player);refuge.update(t,player,complete);roomProps.update(player);gabAssistant.update(t,player);life?.update(player);
 },annexFlareZone:residentAnnex.flareZone,enhancements:()=>({dormAnnex:residentAnnex.stats(),life:life?.stats(),gabAssistant:gabAssistant.stats(),ceilings:{...apartmentCeiling.stats(),retiredRoof},...extras?.snapshot(),screenCount:screens?.count||0,roomProps:{...roomProps.snapshot(),retired:retiredRoomProps},apartment:{...domestic.snapshot(),roomAudit:privateRooms.snapshot(),salonBlender:salon?{...salon.stats(),retired:salonRetired}:null,retired:privateRemovals,docks:{...docks.snapshot(),retired:dockRemovals}},aegis:{...aegis.snapshot(),removedSideFaces},gymFinish:{...gymFinish.snapshot(),blender:gymBlender?{...gymBlender.stats(),retiredRower}:null},nanoWorkbenchBlender:workshop.blender,outfitLockers:{...lockers.snapshot(),retiredOutfitCrates},doorControls:{...doors.panels(),blender:doors.root.userData.blender,retiredDoorControls},refuge:refuge.snapshot(),floorFinishes:floorFinishes.stats(),environmentDepth:newShell.stats(),bathroom:{revision:3,suites:2,replacement:bathroomReplacement},apartmentV3:{...privateV3.stats(),base:oldPlan},district:{...district.snapshot(),...street.snapshot(),retiredFacades}}),setArmorLevel:showcase.setArmorLevel,setBenchWeaponVisible:showcase.setBenchWeaponVisible,doorColliders:doors.colliders,updateDoors:doors.update,applyRefugeCamera(camera,{compactDisplayRange=0}={}){refuge.updateDaylight(camera);moveRefugeWindowMap(windowMap,camera);applySectorCamera(camera);residentAnnex.applyCamera(camera);doors.applyDoorCamera?.(camera);showcase.applyDisplayDistance(compactDisplayRange>0?camera:null,compactDisplayRange);},doorPanelTarget:doors.panelTarget,doors:doors.snapshot,openDoor:doors.open,city:()=>city?.snapshot()??{real3D:false,frames:0,deferred:deferExterior,loading:!!cityPending,failed:cityFailed},windowView:()=>({mode:'panorama',offscreenPasses:0,texture:windowMap?.image?.width||0}),get exteriorSky(){return city?.exteriorSky??null;},suspendExterior,renderExterior(renderer,camera,t,{load=false}={}){
  // Outside / aerial only. The apartment glass never samples this scene.
  if(load&&!city&&!citySuspended)void startExterior();
 },get windowTarget(){return city?.target??null;},surfaces:{iosUltra,bootMaps:{...bootMaps.stats(),downloadBytes,decodedBytes},finishes:finishes.stats(),normalMapped:[...materials.values()].filter(m=>m.normalMap).length,roughnessMapped:[...materials.values()].filter(m=>m.roughnessMap).length,contactDraws:1},setInterior(value,{cutaway=!value}={}){interior=!!value;aegis.setInterior(value);refuge.setInterior(value,cutaway);residentAnnex.setCutaway(cutaway);syncVisibility();},dispose(){unwatchShadows();gabAssistant.dispose();life?.dispose();root.removeFromParent();cityDisposed=true;city?.dispose();doors.dispose();showcase.dispose();extras?.dispose();domestic.dispose();roomProps.dispose();privateRooms.dispose();docks.dispose();gymBlender?.dispose();gymFinish.dispose();lockers.dispose();workshop.dispose();workshopChair.dispose();privateV3.dispose();salon?.dispose();district.dispose();street.dispose();newShell.dispose();apartmentCeiling.dispose();floorFinishes.dispose();residentAnnex.dispose();refuge.dispose();polished.dispose();aegis.dispose();contacts.dispose();for(const g of sectors)g.dispose();for(const p of parsed.primitives)p.geometry.dispose();for(const m of materials.values())m.dispose();for(const t of textures)t.dispose();}};
}

// Static furniture grounding is one instanced draw, also visible on phones where
// real-time shadow maps are disabled. No depth passes or screen-space AO needed.
function addHideoutContacts(T,root,layout){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,12,64,64,63);g.addColorStop(0,'rgba(1,3,8,.8)');g.addColorStop(.48,'rgba(1,3,8,.48)');g.addColorStop(1,'rgba(1,3,8,0)');c.fillStyle=g;c.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(canvas),geometry=new T.PlaneGeometry(1,1),material=new T.MeshBasicMaterial({map,transparent:true,opacity:.48,depthWrite:false,toneMapped:false});
 const contactKinds=/Dortoir|suite-|Gym |Salon central|table des archives|socle|Atelier nanométrique|tenue exposée|Mur d’armes|réserve des accessoires/i;
 const footprints=layout.colliders.filter(c=>(c.y??0)<.42&&(c.y??0)>-.04&&Math.abs(c.x)<10.7&&Math.abs(c.z)<11.4&&contactKinds.test(c.kind))
  .map(c=>[c.x,c.z,Math.min(5.55,c.hx*2+.32),Math.min(3.55,c.hz*2+.32)]);
 const mesh=new T.InstancedMesh(geometry,shadowOverlay(material),footprints.length),o=new T.Object3D();mesh.name='Ombres de contact du mobilier';mesh.renderOrder=1;
 footprints.forEach(([x,z,w,d],i)=>{o.position.set(x,.061,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});mesh.instanceMatrix.needsUpdate=true;root.add(mesh);
 return{mesh,dispose(){mesh.dispose();geometry.dispose();material.dispose();map.dispose();}};
}
