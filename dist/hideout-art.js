import {sectorizeRefugeGeometry} from './refuge-mesh-culling.js';
import {shadowsEnabled,watchShadows} from './shadow-options.js';
import {extendFitnessLayout} from './hideout-fitness.js';
import {createOutfitLockerArt,installOutfitLockers,replaceLooseOutfitCrates} from './aegis-outfit-lockers.js';
import {createGymFinish,installGymFurniture} from './aegis-gym-art.js';
import {createCompanionDockArt,replaceDockFoyer} from './aegis-companion-docks.js?v=vortex-v1';
import {removeOldDoorControls} from './aegis-door-controls.js?v=nano-docks-v1';
import {createPrivateRoomArt,removeObsoletePrivateDetails} from './aegis-private-rooms.js?v=coherence-v1';
import {createAegisShell} from './aegis-environment-depth.js';
import {createStreetDressing} from './hideout-district-dressing.js?v=access-v2';
import {removeObsoleteDistrictFaces,normalizeDistrictPlan} from './hideout-district-layout.js?v=access-v2';
import {createHideoutDistrictArt} from './hideout-district-art.js?v=access-v2';
import {replaceHideoutBathroom,createHideoutBathroom} from './hideout-bathroom-renovation.js?v=private-audit-v1';
import {makeRefugeFloors} from './aegis-refuge-floors.js?v=access-v2';
import {parsePWM} from './blender-models.js';
import {createHideoutEnhancements,diversifyHideoutScreens} from './hideout-enhancements.js?v=private-audit-v1';
import {extendAegisLayout,removeOriginalSideWalls,createAegisExpansion} from './hideout-aegis.js?v=quartier-1';
import {extendRefugeLayout} from './aegis-refuge-layout.js?v=archives-v1';
import {createRefugeArt} from './aegis-refuge-art.js?v=reserves-handoff-v1';
import {createApartmentDetail} from './aegis-apartment-detail.js?v=domestic-v2';
import {createAegisRoomFixtures,retireAegisRoomFixtures} from './aegis-room-fixtures.js';
import {createNanoWorkshopArt} from './nano-workshop-art.js';
export async function loadHideoutArt(T,{onProgress=()=>{},low=false,displayOutfits=true,deferExterior=false}={}){
 const root=new T.Group();root.name='La Planque · modélisation Blender';onProgress(.08,'Géométrie du refuge');
 const [meshResponse,materialResponse,layoutResponse]=await Promise.all(['planque.pwm.gz','materials.json','layout.json'].map(f=>fetch(new URL('./assets/hideout/'+f,import.meta.url))));
 for(const response of [meshResponse,materialResponse,layoutResponse])if(!response.ok)throw Error('Ressource de la planque indisponible ('+response.status+')');
 const compressed=await meshResponse.arrayBuffer();let bytes;
 if(String.fromCharCode(...new Uint8Array(compressed,0,4))==='PWM1')bytes=compressed;
 else if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 else{const {gunzipSync}=await import('./vendor/fflate.module.js');const raw=gunzipSync(new Uint8Array(compressed));bytes=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength);}
 const [definitions,layout]=await Promise.all([materialResponse.json(),layoutResponse.json()]);onProgress(.45,'Surfaces, néons et mobilier');
 const parsed=parsePWM(T,bytes),retiredRoomProps=retireAegisRoomFixtures(parsed.primitives);const bathroomReplacement=replaceHideoutBathroom(parsed.primitives,layout),privateRemovals=removeObsoletePrivateDetails(parsed.primitives),dockRemovals=replaceDockFoyer(parsed.primitives,layout);
 const retiredOutfitCrates=replaceLooseOutfitCrates(parsed.primitives,layout);
 const retiredDoorControls=removeOldDoorControls(parsed.primitives,layout.doors);
 const retiredFacades=removeObsoleteDistrictFaces(T,parsed.primitives),materials=new Map(),textures=[],loader=new T.TextureLoader();
 const maps=new Map();
 async function texture(name,{space='hideout',color=false,scale=1,clamp=false}={}){
  const key=space+'/'+name+'/'+color+'/'+scale;
  if(!maps.has(key))maps.set(key,loader.loadAsync(new URL('./assets/'+space+'/'+name,import.meta.url).href).then(t=>{t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=clamp?T.ClampToEdgeWrapping:T.RepeatWrapping;t.repeat.set(scale,scale);t.anisotropy=low?2:4;textures.push(t);return t;}));
  return maps.get(key);
 }
 await Promise.all(Object.entries(definitions).map(async([name,m])=>{
  const color=new T.Color(...m.color),space=m.panorama||m.textureSpace==='hideout'?'hideout':'cc0',scale=m.uvScale||1;
  const map=m.panorama||m.texture?await texture(m.panorama||m.texture,{space,color:true,scale,clamp:!!m.panorama||m.localUV}):null;
  // On phones retain the weave/tread relief. Smooth metal and ceramic keep their
  // authored normals, colour and roughness without an extra normal-map shader.
  const detailNormal=m.normalMap&&(!low||/^(fabric|deck)-/.test(m.normalMap));
  const [normalMap,roughnessMap]=await Promise.all([detailNormal?texture(m.normalMap,{space,scale}):null,m.roughnessMap&&!low?texture(m.roughnessMap,{space,scale}):null]);
  const Kind=m.frost&&!low?T.MeshPhysicalMaterial:T.MeshStandardMaterial;
  const parameters={color:m.localUV?0xffffff:color,map,normalMap,normalScale:new T.Vector2(low?.35:.55,low?.35:.55),roughnessMap,bumpMap:!normalMap&&!low&&!m.localUV?map:null,bumpScale:.009,metalness:m.metalness,roughness:roughnessMap?1:m.roughness,transparent:m.alpha<1,opacity:m.alpha,depthWrite:m.alpha>=1,side:m.alpha<1||m.doubleSided?T.DoubleSide:T.FrontSide,emissive:m.localUV?0xffffff:m.emissive?new T.Color(...m.color):0,emissiveMap:m.localUV?map:null,emissiveIntensity:m.localUV?.55:m.emissive||0};
  if(m.frost)Object.assign(parameters,{roughness:.64,metalness:0,emissive:new T.Color(.30,.40,.44),emissiveIntensity:.12});
  if(m.frost&&!low)Object.assign(parameters,{clearcoat:1,clearcoatRoughness:.16,specularIntensity:1.1,transmission:0,thickness:.042});
  const material=m.panorama?new T.MeshBasicMaterial({map,color:0xffffff,toneMapped:false}):m.emissive>=2?new T.MeshBasicMaterial({color:color.multiplyScalar(1.35),toneMapped:false}):new Kind(parameters);materials.set(name,material);
 }));
 for(const p of parsed.primitives){const mesh=new T.Mesh(p.geometry,materials.get(p.material));mesh.name='Blender / '+p.material;mesh.castShadow=p.material!=='Verre'&&!definitions[p.material]?.emissive;mesh.receiveShadow=true;mesh.userData.interior=!!definitions[p.material]?.interior;mesh.visible=!mesh.userData.interior;root.add(mesh);}
 const removedSideFaces=removeOriginalSideWalls(T,parsed.primitives);extendAegisLayout(layout);const aegis=createAegisExpansion(T,layout,materials,{low});root.add(aegis.root);
 extendRefugeLayout(layout);normalizeDistrictPlan(layout);installGymFurniture(layout);installOutfitLockers(layout);extendFitnessLayout(layout);const refuge=createRefugeArt(T,materials,{low});root.add(refuge.root);
 const [floorFinishes,newShell]=await Promise.all([makeRefugeFloors(T,materials,{low}),createAegisShell(T,materials,{low}),refuge.ready]);root.add(floorFinishes.root,floorFinishes.apartment,newShell.upper,newShell.lower);
 const screenArt=layout.enhancementRevision&&parsed.primitives.find(p=>p.material==='Écran sombre');const screens=screenArt?diversifyHideoutScreens(T,screenArt.geometry,materials.get('Écran sombre')):null;if(screens)textures.push(screens.map);
 const extras=layout.enhancementRevision?createHideoutEnhancements(T,layout,materials,{low}):null;if(extras)root.add(extras.root);
 const domestic=createApartmentDetail(T,materials,{low}),privateRooms=createPrivateRoomArt(T,materials,{low});root.add(domestic.root,privateRooms.root);
 const roomProps=createAegisRoomFixtures(T,{low});root.add(roomProps.root);
 const docks=createCompanionDockArt(T,materials,{low}),gymFinish=createGymFinish(T,materials,{low});root.add(docks.root,gymFinish.root);
 const lockers=createOutfitLockerArt(T,materials,{low});root.add(lockers.root);
 const bathroom=createHideoutBathroom(T,materials,{low});root.add(bathroom.root);
 const district=createHideoutDistrictArt(T,{low,facadeZ:11.9});root.add(district.root);
 const street=createStreetDressing(T,{low});root.add(street.root);
 const workshop=createNanoWorkshopArt(T,{low});root.add(workshop.root);
 const contacts=addHideoutContacts(T,root,layout);onProgress(.80,'Armes et tenues originales');
 const [{loadHideoutShowcase},{createHideoutCity},{createHideoutDoors}]=await Promise.all([import('./hideout-showcase-assets.js?v=vortex-v1'),import('./hideout-city.js?v=performance-20261204'),import('./hideout-doors.js?v=refuge-sectors-1')]);
 let city=null,cityPending=null,cityFailed=false,cityDisposed=false,cityIsOverview=false,windowLive=false;
 function startExterior(){
  if(city||cityPending||cityFailed||cityDisposed)return cityPending;
  cityPending=createHideoutCity(materials,{low}).then(loaded=>{
   if(cityDisposed){loaded.dispose();return;}
   city=loaded;city.backdrop.visible=cityIsOverview;root.add(city.backdrop);
  }).catch(error=>{cityFailed=true;console.warn('Planque / panorama statique conservé',error);}).finally(()=>{cityPending=null;});
  return cityPending;
 }
 const [showcase]=await Promise.all([loadHideoutShowcase(T,{low,displayOutfits,layout}),deferExterior?null:startExterior()]);root.add(showcase.root);
 const doors=createHideoutDoors(layout,materials,{low});root.add(doors.root);
 // The original opaque furniture meshes span walls and entire rooms.
 // Mobile submits only the sector bounds in view, using identical faces.
 const sectors=[],sectorGroups=[];
 if(low){
  const dense=new Set(['Métal brossé','Cadres anthracite','Tissu rose','Acier patiné']);
  for(const p of parsed.primitives){
   const original=root.children.find(m=>m.isMesh&&m.geometry===p.geometry);
   if(!original||!dense.has(p.material)||original.material.transparent)continue;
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
    for(const mesh of meshes)if(viewFrustum.intersectsSphere(sphere.copy(mesh.geometry.boundingSphere).applyMatrix4(group.matrixWorld)))visible+=mesh.geometry.index.count;
   }
   // In a wide view, keep the original single draw when splitting would
   // mostly add CPU draw calls rather than remove enough triangles.
   const split=total-visible>=Math.max(24000,total*.15);
   original.visible=!split;for(const mesh of meshes)mesh.visible=split;
  }
 }
 const apartment=root.children.filter(o=>o.name.startsWith('Blender / '));
 const upstairs=[aegis.root,showcase.root,extras?.root,domestic.root,privateRooms.root,docks.root,gymFinish.root,lockers.root,workshop.root,bathroom.root,district.root,street.root,floorFinishes.apartment,newShell.upper,contacts.mesh].filter(Boolean);
 let interior=false,showApartment=true;
 function syncVisibility(){
  for(const mesh of apartment)mesh.visible=showApartment&&(!mesh.userData.interior||interior);
  for(const group of upstairs)group.visible=showApartment;
  contacts.mesh.visible=showApartment&&shadowsEnabled();
 }
 const unwatchShadows=watchShadows(on=>{contacts.mesh.visible=showApartment&&on;});
 onProgress(.89,'Préparation de la planque');return{root,layout,materials,workshop,triangles:parsed.triangles,batches:parsed.primitives.length,downloadBytes:compressed.byteLength,source:'assets/hideout/PinkWars_Planque.blend',showcase:()=>showcase.snapshot(),updateEnhancements(t,player,complete,charging,training){
  const seen=!player||player.elevation>-7.4&&player.z<35;
  if(seen!==showApartment){showApartment=seen;syncVisibility();}
  cityIsOverview=!player;if(city)city.backdrop.visible=cityIsOverview;
  if(!player||player.z<14)extras?.update(t,training);if(!player||player.x>4&&player.z<5&&player.z>-7)workshop.update(t);domestic.update(player);bathroom.update(player);aegis.updateOperations(player);showcase.liftCompanions(docks.update(t,player,charging));district.update(t,player);street.update(player);refuge.update(t,player,complete);roomProps.update(player);
 },enhancements:()=>({...extras?.snapshot(),screenCount:screens?.count||0,roomProps:{...roomProps.snapshot(),retired:retiredRoomProps},apartment:{...domestic.snapshot(),roomAudit:privateRooms.snapshot(),retired:privateRemovals,docks:{...docks.snapshot(),retired:dockRemovals}},aegis:{...aegis.snapshot(),removedSideFaces},gymFinish:gymFinish.snapshot(),outfitLockers:{...lockers.snapshot(),retiredOutfitCrates},doorControls:{...doors.panels(),retiredDoorControls},refuge:refuge.snapshot(),floorFinishes:floorFinishes.stats(),environmentDepth:newShell.stats(),bathroom:{...bathroom.snapshot(),replacement:bathroomReplacement},district:{...district.snapshot(),...street.snapshot(),retiredFacades}}),setArmorLevel:showcase.setArmorLevel,setBenchWeaponVisible:showcase.setBenchWeaponVisible,doorColliders:doors.colliders,updateDoors:doors.update,applyRefugeCamera(camera){applySectorCamera(camera);doors.applyDoorCamera?.(camera);},doorPanelTarget:doors.panelTarget,doors:doors.snapshot,openDoor:doors.open,city:()=>city?.snapshot()??{real3D:false,frames:0,deferred:deferExterior,loading:!!cityPending,failed:cityFailed},get exteriorSky(){return city?.exteriorSky??null;},async renderExterior(renderer,camera,t,{load=true,wideView=false}={}){
  if(load&&!city)void startExterior();
  if(!city||(!wideView&&(camera.position.z>=22||camera.position.y<=-1)))return;
  await city.render(renderer,camera,t);
  if(!windowLive){const panorama=materials.get('Panorama Vesper');panorama.map=city.texture;panorama.needsUpdate=true;windowLive=true;}
 },get windowTarget(){return city?.target??null;},surfaces:{normalMapped:[...materials.values()].filter(m=>m.normalMap).length,roughnessMapped:[...materials.values()].filter(m=>m.roughnessMap).length,contactDraws:1},setInterior(value){interior=!!value;aegis.setInterior(value);refuge.setInterior(value);syncVisibility();},dispose(){unwatchShadows();root.removeFromParent();cityDisposed=true;city?.dispose();doors.dispose();showcase.dispose();extras?.dispose();domestic.dispose();roomProps.dispose();privateRooms.dispose();docks.dispose();gymFinish.dispose();lockers.dispose();workshop.dispose();bathroom.dispose();district.dispose();street.dispose();newShell.dispose();floorFinishes.dispose();refuge.dispose();aegis.dispose();contacts.dispose();for(const g of sectors)g.dispose();for(const p of parsed.primitives)p.geometry.dispose();for(const m of materials.values())m.dispose();for(const t of textures)t.dispose();}};
}

// Static furniture grounding is one instanced draw, also visible on phones where
// real-time shadow maps are disabled. No depth passes or screen-space AO needed.
function addHideoutContacts(T,root,layout){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const c=canvas.getContext('2d'),g=c.createRadialGradient(64,64,12,64,64,63);g.addColorStop(0,'rgba(1,3,8,.8)');g.addColorStop(.48,'rgba(1,3,8,.48)');g.addColorStop(1,'rgba(1,3,8,0)');c.fillStyle=g;c.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(canvas),geometry=new T.PlaneGeometry(1,1),material=new T.MeshBasicMaterial({map,transparent:true,opacity:.48,depthWrite:false,toneMapped:false});
 const footprints=[[-8.9,-8.5,2.3,3.7],[-6.4,-8.5,2.3,3.7],[0,-8,7.3,3.4],[-2.28,1,1.5,3.7],[2.28,1,1.5,3.7],[0,1,1.6,2.6],[6.25,-9.4,2.7,3],[8.65,-10.45,2.3,1.4],[10,-9.6,1.3,1.8],[5.3,-1.1,1.9,2.1],[9.3,-1.1,1.9,2.1],[7.7,1.2,1.6,1.6],[-2.15,7.3,2.8,2.8],[2.15,7.3,2.8,2.8],[-8.9,4.3,2.2,1.5],[-6.4,4.3,2.2,1.5]];
 if(layout.proportionsRevision){const sizes=[[1.65,2.7],[1.65,2.7],[4.9,2.35],[1.5,3.05],[1.5,3.05],[1.45,2.15],[1.65,1.9],[1.85,1.4],[1.0,1.4],[1.9,layout.proportionsRevision>=2?1.9:2.1],[1.9,layout.proportionsRevision>=2?1.9:2.1],[1.45,1.45],[2.15,2.15],[2.15,2.15]];sizes.forEach(([w,d],i)=>{footprints[i][2]=w;footprints[i][3]=d;});}
 for(const x of (layout.gymRevision?[-10,-8.4,-6.8]:[-10,-8.4,-6.8,6,7.6,9.2]))footprints.push([x,10,1.65,1.3]);
 if(layout.gymRevision)footprints.push([8.75,5.02,2.55,3.3],[10.03,7.65,1.05,3.0],[7.3,10.14,2.9,1.0],[10.1,10.55,1.05,1.2]);
 const mesh=new T.InstancedMesh(geometry,material,footprints.length),o=new T.Object3D();mesh.name='Ombres de contact du mobilier';mesh.renderOrder=1;
 footprints.forEach(([x,z,w,d],i)=>{o.position.set(x,.061,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);});mesh.instanceMatrix.needsUpdate=true;root.add(mesh);
 return{mesh,dispose(){mesh.dispose();geometry.dispose();material.dispose();map.dispose();}};
}
