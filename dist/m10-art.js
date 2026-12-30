import {mountN10Envelopes} from './m10-enveloppes.js?v=1';
import {prepareN10Residual} from './m10-residual-authored.js?v=44';
import {attachN10ServiceEquipment} from './m10-helix-service-equipment.js?v=1';
import {attachBastionAnnexe195,isBastionAnnexeFixture} from './m10-refonte-annexe-v195.js?v=195';
import {attachHelixQuai194,isHelixQuaiObject} from './m10-refonte-quai-v194.js?v=194';
import {attachHelixTerraces,splitHelixApron,isHelixStabilizer,isHelixEdgeFixture} from './m10-refonte-terrasses-v193.js?v=193';
import {attachHelixHall,isHelixHallFixture} from './m10-refonte-hall-v192.js?v=192-hf-v1';
import {attachHelixGallery,isHelixGalleryFixture} from './m10-refonte-esplanade-v191.js?v=191';
import {mountBastionCenter,BASTION_CENTER_FLOOR} from './m10-travee-annexe-v190.js?v=190';
import {mountBastionTravee,BASTION_FIRST_FLOOR} from './m10-travee-annexe-v188.js?v=188';
import {mountHelixNavette,stripLegacyHelixAegis} from './m10-navette-aegis-v189.js?v=189';
import {mountHelixBastionThreshold,stripBakedBastionRail} from './m10-sas-annexe-v185.js?v=185b';
import {mountHelixPosteQuai,isWestQuayRail} from './m10-poste-quai-v184.js?v=184';
import {mountHelixQuai} from './m10-liaison-quai-v183.js?v=183';
import {mountHelixSurete,isHelixSurete} from './m10-surete-v182.js?v=182';
import {mountArchiveInterior,HELIX_ARCHIVE_INSET} from './m10-interieur-archives-v181.js?v=181';
import {mountArchiveApproach,isHelixArchiveMarker} from './m10-approche-archives-v180.js?v=180';
import {mountKesslerLinkRefit} from './m10-raccord-kessler-v179.js?v=179';
import {mountHelixLabInterior,HELIX_LAB_INSET} from './m10-interieur-laboratoire-v178.js?v=178';
import {mountHelixLabApproach,isHelixLabCrate} from './m10-approche-laboratoire-v177.js?v=177';
import {mountHelixRisingVaults} from './m10-voutes-montantes-v176.js?v=176';
import {attachHelixUpperAccess,HELIX_UPPER_STAIRS} from './m10-acces-couronne-v175.js?v=175';
import {attachHelixParvis,isHelixLobbySkin,isHelixReception,isHelixParvisBarrier} from './m10-parvis-helix-v174.js?v=174';
import {attachHelixStairRefit,HELIX_STAIR_IDS} from './m10-voles-helix-v173.js?v=173';
import {attachEsplanadeRefit,replKiosk} from './m10-esplanade-v170.js?v=171';
import {applyHelixDoorMotion,attachHelixEntry} from './m10-entry-refit.js?v=172';
import {createTechnicalFloorKit} from './campaign-technical-floor.js?v=1';
import {automaticStage} from './campaign-zone-progression.js';
import {midRailParts} from './mid-campaign-cover-shapes.js';
import {attachServerCableLooms} from './server-cable-looms.js';
import {attachHelixRoomObjects} from './m10-room-objects.js?v=181';
import {attachFountainCirculation} from './m10-fountain-circulation.js?v=170-fluide-1';
import {attachM10RoofVaults} from './m10-helix-roof-vaults.js';
import {addM10LateralEaves} from './m10-lateral-eaves.js';
import {addM10RoomBridgeProfiles} from './m10-room-bridge-profiles.js';
import {createHelixLabInstrumentation} from './m10-lab-instrumentation.js';
import {buildHelixLabPods} from './m10-crown-icon.js';
import {createKesslerScene,stripLegacyKessler} from './m10-kessler-scene.js?v=179';
import {buildCrownDepth} from './m10-crown-depth.js?v=entry166';
import {createHelixFloorMaterials,helixCrownPatches,helixParvisPatches,helixDeckPatches,stripHelixDeckTops,stripHelixPadRings} from './m10-floor-finishes.js?v=parvis174';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {createObjectiveStation,tickObjectiveStations} from './physical-objectives.js';
import {createModernSwitch} from './modern-switch.js';
import {createHeroPartnerActor} from './hero-partner-actor.js';
import {createMapInfoPanel} from './world-info-panel.js';
import {helixFixedThresholds,helixRoomOverhead} from './m10-fixed-thresholds.js?v=arena1';
import {createCouronneArt} from './m10-couronne-art.js?v=helix195-late-neons-1';
import {parsePWM} from './blender-models.js';
import {batchStaticGeometry} from './static-geometry-batch.js';
import {Assembly,bevelBox,limb,matrix} from './geo.js';
import {createHelixAccents} from './m10-atmosphere.js';
import * as L from './m10-layout.js?v=195-veille-enveloppes1';
import {buildBastionArena} from './m10-bastion-arena.js?v=195';

// Existing HELIX courtyard + genuinely authored Blender laboratories and east deck.
export function createM10Art(T,scene,{quality='normal',webgpu=false,characterId='ghju',onPortalClose=()=>{},inspection=false}={}){
 const low=quality==='low',compactEnvelopes=low||/iPhone|iPod/i.test(globalThis.navigator?.userAgent||''),floors=createHelixFloorMaterials(T,{low});
 const base=createCouronneArt(T,scene,{quality,webgpu,onPortalClose,chapter:10,deferArcadeLights:true,deferStairs:[...HELIX_STAIR_IDS,...HELIX_UPPER_STAIRS],floorFinishes:{get:floors.get,crownPatches:f=>splitHelixApron(helixCrownPatches(f,L.ROOMS)),parvisPatches:helixParvisPatches}}),root=base.root;
 const parvisRefit=attachHelixParvis(T,root,{low,env:scene.environment});
 let completedParvis=null;
 const envelopes=mountN10Envelopes(T,root,{low:compactEnvelopes,env:scene.environment});
 let historicalVaults=null;
 const risingVaults={ready:envelopes.ready.then(ok=>{if(!ok&&!disposed){historicalVaults=mountHelixRisingVaults(T,root,{low,env:scene.environment});return historicalVaults.ready;}}),surface(m){historicalVaults?.surface(m);},stats:()=>historicalVaults?.stats()??{loaded:envelopes.report.state==='ready',variant:envelopes.report.variant,source:'Blender / deux ascensions fermées'},dispose(){historicalVaults?.dispose();}};
 const labApproach=mountHelixLabApproach(T,root,{low,env:scene.environment});
 let labReady=false;
 const labInterior=mountHelixLabInterior(T,root,{low,env:scene.environment});
 const kesslerLink=mountKesslerLinkRefit(T,root,{low,env:scene.environment});
 const archiveApproach=mountArchiveApproach(T,root,{low,env:scene.environment});
 const archiveInterior=mountArchiveInterior(T,root,{low,env:scene.environment});
 const surete=mountHelixSurete(T,root,{low,env:scene.environment});
 const liaisonQuai=mountHelixQuai(T,root,{low,env:scene.environment});
 const posteQuai=mountHelixPosteQuai(T,root,{low,env:scene.environment});
 const sasAnnexe=mountHelixBastionThreshold(T,root,{low,env:scene.environment});
 const navetteAegis=mountHelixNavette(T,root,{low,env:scene.environment});
 let removedLegacyNavette=0;
 const centerAnnexe=mountBastionCenter(T,root,{low,env:scene.environment});
 const traveeAnnexe=mountBastionTravee(T,root,{low,env:scene.environment});
 const upperAccess=attachHelixUpperAccess(T,root,{low,env:scene.environment});
 const stairRefit=attachHelixStairRefit(T,root,{low,env:scene.environment});
 const entry=attachHelixEntry(T,root,{low,env:scene.environment});let doorMotion=0;
 const fountain=attachFountainCirculation(T,root,{low});
 const annexe195=attachBastionAnnexe195(T,root,{low,env:scene.environment});
 const quai194=attachHelixQuai194(T,root,{low,env:scene.environment});
 const terraces193=attachHelixTerraces(T,root,{low,env:scene.environment});
 const hall192=attachHelixHall(T,root,{low,env:scene.environment});let hallLegacy=0;
 const gallery191=attachHelixGallery(T,root,{low,env:scene.environment});let galleryLegacy=0;
 const esplanade=attachEsplanadeRefit(T,root,{low,env:scene.environment});
 const arena=buildBastionArena(T,root,{low,floorMaterial:floors.get('deck'),deferThreshold:true,deferFirstBenches:true,deferCenterBenches:true,deferShell:true});
 const technical=createTechnicalFloorKit(T,root,{low});
 const bastionDeck=L.FLOORS.find(r=>r.id==='bastion-annexe');

 const deckGeometries=[];
 let culledDeckFaces=0,removedPadFaces=0,legacyFeedFaces=0,removedBastionRail=0;
 const kessler=createKesslerScene(T,root,{low});
 const serverLooms=attachServerCableLooms(T,root,10,L,{compact:low});
 const roomPlan=L.midChapterSpaces();
 const serviceRooms=renderMidChapter(T,root,{...roomPlan,furniture:[]},{low,materials:base.M});
 let objects=null,serviceEquipment=null,residual=null;
 const roofVaults=attachM10RoofVaults(T,root,L.ROOMS,{low});
 const accents=createHelixAccents(T,root,base.M,{low});
 const partner=inspection?null:createHeroPartnerActor(T,scene,{characterId,low,showcase:{x:-4,y:12,z:-49,yaw:.3}});
 const sun=scene.children.find(o=>o.isDirectionalLight);if(sun)sun.castShadow=false;
 const doors=new Map(),markers=new Map(),materials=new Map();let compiled=null,downloadBytes=0,disposed=false,batching=null;
 const physicalDoorSigns=[],doorGeometry=new Set();
 const dark=new T.MeshStandardMaterial({color:0x26333e,metalness:.62,roughness:.48});
 const steel=new T.MeshStandardMaterial({color:0x97a2ad,metalness:.75,roughness:.44});
 const seal=new T.MeshStandardMaterial({color:0x171d27,roughness:.86});
 const frost=new T.MeshStandardMaterial({color:0x93a9b9,metalness:.26,roughness:.49});
 const labPods=buildHelixLabPods(T,root,base.M,{low});
 const instruments=createHelixLabInstrumentation(T,root,{low});
 const crownDepth=buildCrownDepth(T,root,{low,stone:base.M.white,steel,seal,frost,entryRefit:true,glassRefit:true});
 const glow=new T.MeshBasicMaterial({color:0x80d9ef,toneMapped:false});
 function mesh(g,m,p,parent=root){const o=new T.Mesh(g,m);o.position.set(...p);parent.add(o);return o;}
 function finishDoor(parts,parent){
  for(const o of parts.build(parent))doorGeometry.add(o.geometry);
  for(const item of parts.items)item.geometry.dispose();
 }
 const arrivalFrame=new T.Group();arrivalFrame.name='Sas HELIX / rail et carter de motorisation';root.add(arrivalFrame);
 arrivalFrame.userData.keepDynamic=true;
 const frameParts=new Assembly();
 function framePart(size,position,radius,material,destination=frameParts){
  const geometry=bevelBox(...size,radius,1);
  destination.add(geometry,material,matrix(position),false);
  geometry.dispose();
 }
 framePart([8.26,.44,.69],[0,3.96,60],.073,steel);
 framePart([6.24,.13,.31],[0,3.77,60.16],.04,seal);
 framePart([2.08,.27,.23],[0,4.04,60.365],.046,dark);
 for(const x of [-3.65,-2.45,2.45,3.65])framePart([.13,.18,.076],[x,3.98,60.348],.024,seal);
 for(const x of [-3.44,3.44]){
  framePart([.265,.332,.398],[x,3.723,60.227],.038,steel);
  for(const z of [59.722,60.272]){
   framePart([.35,.157,.075],[x,3.946,z],.018,seal);
  }
 }
 for(const x of [-1.12,-.72,-.32,.08,.48,.88])framePart([.307,.028,.021],[x,4.058,60.49],.005,steel);
 finishDoor(frameParts,arrivalFrame);
 const scannerFallback=new T.Group();scannerFallback.name='Portiques HELIX / ancien habillage';scannerFallback.userData.keepDynamic=true;root.add(scannerFallback);
 const scannerIndicator=new T.Group();scannerIndicator.name='Portiques HELIX / indicateurs intégrés';scannerIndicator.userData.keepDynamic=true;scannerIndicator.visible=false;root.add(scannerIndicator);
 const fallbackScannerParts=new Assembly();
 const readerPlate=(...args)=>framePart(...args,fallbackScannerParts);
 const accessSignal=glow.clone();
 // Faces bolted onto the existing reader pillars, outside the sliding leaves' envelope.
 for(const x of [-3.6,3.6]){
  readerPlate([.61,2.52,.092],[x,1.58,60.698],.032,seal);
  readerPlate([.54,.48,.116],[x,1.73,60.765],.036,dark);
  readerPlate([.425,.335,.045],[x,1.76,60.84],.019,seal);
  readerPlate([.314,.091,.022],[x,1.80,60.868],.013,accessSignal);
  readerPlate([.275,.033,.020],[x,1.706,60.868],.008,steel);
  for(const u of [-.244,.244]){
   readerPlate([.074,2.32,.119],[x+u,1.60,60.741],.017,steel);
   for(const y of [.48,2.69])readerPlate([.064,.082,.043],[x+u,y,60.812],.01,dark);
  }
  for(let i=0;i<5;i++)readerPlate([.37,.030,.026],[x,.67+i*.11,60.797],.006,steel);
  readerPlate([.63,.18,.148],[x,2.93,60.734],.027,steel);
 }
 finishDoor(fallbackScannerParts,scannerFallback);
 for(const x of [-3.6,3.6]){
  const g=bevelBox(.329,.036,.014,.006,1);doorGeometry.add(g);
  mesh(g,accessSignal,[x,1.796,60.681],scannerIndicator);
 }
 const walkway=new T.Group();walkway.name='AEGIS / éclairage et fixations des garde-corps';root.add(walkway);
 const bridgeParts=new Assembly();
 function railGeom(destination,mat,size,xyz,r=.018,yaw=0){
  const g=bevelBox(...size,r,1);destination.add(g,mat,matrix(xyz,[0,yaw,0]),false);g.dispose();
 }
 const originalRail=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 function legacyRail(o,assembly){
  const railPart=(...args)=>railGeom(assembly,...args);
  for(const p of midRailParts(10,o))railPart(({steel,dark,seal})[p.role],[p.w,p.h,p.d],[p.x,p.y+p.h/2,p.z],.012);
  const along=o.hx>o.hz, half=along?o.hx:o.hz,yaw=along?0:Math.PI/2;
  for(let u=-half+2;u<half-.8;u+=4){
   const x=o.x+(along?u:0),z=o.z+(along?0:u),y=o.y;
   railPart(steel,[.24,.058,.195],[x,y+.035,z],.017,yaw);
   railPart(frost,[.205,.39,.194],[x,y+.807,z],.028,yaw);
   railPart(seal,[.218,.059,.203],[x,y+1.02,z],.015,yaw);
   railPart(steel,[.231,.051,.209],[x,y+.598,z],.013,yaw);
   for(const side of [-1,1]){
    const face=.108*side,x1=x+(along?0:face),z1=z+(along?face:0);
    railPart(seal,[.155,.175,.032],[x1,y+.807,z1],.017,yaw);
    const lens=.126*side;
    railPart(glow,[.102,.106,.022],[x+(along?0:lens),y+.817,z+(along?lens:0)],.008,yaw);
   }
  }
 }
 for(const o of originalRail.filter(c=>c.kind==='rail AEGIS'&&!isWestQuayRail(c)))legacyRail(o,bridgeParts);
 const roomBridgeProfiles=addM10RoomBridgeProfiles(T,bridgeParts,{steel,frost,dark,seal});
 const lateralEaves=addM10LateralEaves(T,bridgeParts,L.ROOMS,{steel,frost,seal});
 finishDoor(bridgeParts,walkway);
 for(const d of L.DOORS){
  const group=new T.Group();group.name='Sas HELIX / '+d.id;group.position.set(d.x,d.y,d.z-(d.id==='access'?.115:0));if(d.axis==='z')group.rotation.y=-Math.PI/2;root.add(group);group.userData.keepDynamic=true;
  const indicator=glow.clone();
  const leaves=[-1,1].map(side=>{
   const leaf=new T.Group();group.add(leaf);
   const w=d.width/2-.04,h=d.height,inward=-side*(w/2-.15),parts=new Assembly();
   function piece(geometry,material,position){
    parts.add(geometry,material,position?matrix(position):null,false);
    geometry.dispose();
   }
   const plate=(size,at,radius,material)=>piece(bevelBox(...size,radius,1),material,at);
   plate([w,h,.188],[0,h/2,0],.064,dark);
   if(d.id==='access'){
    plate([w-.17,h*.775,.075],[0,h*.551,.115],.039,steel);
    plate([w-.25,h*.707,.051],[0,h*.558,.158],.031,seal);
    plate([w-.33,h*.636,.030],[0,h*.569,.183],.017,dark);
    for(const sy of [.334,.624,.817])plate([w-.45,.097,.046],[0,h*sy,.213],.021,steel);
    for(const x of [-(w*.5-.20),w*.5-.20]){
     plate([.097,h*.593,.064],[x,h*.58,.213],.021,dark);
     if(!low)for(const y of [.42,.59,.78])plate([.055,.052,.025],[x,y*h,.258],.008,steel);
    }
    const bolted=[-.43,0,.43];
    for(const x of bolted)plate([.075,.061,.024],[x,2.77,.221],.013,seal);
   }else{
    plate([w-.25,h*.68,.065],[0,h*.542,.108],.031,seal);
    plate([w-.36,h*.625,.042],[0,h*.557,.139],.019,frost);
   }
   plate([w-.21,.34,.081],[0,.235,.107],.04,steel);
   plate([.185,.69,.079],[inward,h*.45,.132],.032,steel);
   for(const rise of [-.21,.21]){
    const y=h*.45+rise;
    piece(limb([inward,y,.148],[inward,y,.235],.034,.034,low?6:10),seal);
   }
   piece(limb([inward,h*.45-.21,.235],[inward,h*.45+.21,.235],.027,.027,low?6:10),steel);
   plate([.135,.68,.069],[side*(w/2-.14),h*.75,.133],.031,dark);
   piece(new T.CylinderGeometry(.022,.022,.54,low?6:10),indicator,[side*(w/2-.14),h*.75,.175]);
   finishDoor(parts,leaf);
   leaf.position.x=side*d.width/4;leaf.updateMatrix();leaf.matrixAutoUpdate=false;return{leaf,side};
  });
  doors.set(d.id,{data:d,group,leaves,indicator,target:0,open:0});
 }
 for(const p of helixFixedThresholds(L.DOORS)){
  const panel=createMapInfoPanel(T,{title:p.title,subtitle:p.subtitle,sector:p.id==='evacuation'?'AEGIS / TRANSIT':'HELIX / CIRCULATION',
   width:p.w,height:p.h,low,style:'physical'});
  panel.position.set(p.x,p.y,p.z);panel.rotation.y=p.yaw;root.add(panel);physicalDoorSigns.push(panel);
 }
 const ceilings=new Assembly(),overhead={};
 const materialByRole={steel,seal,dark,frost,glow};
 for(const room of L.ROOMS){
  const plan=helixRoomOverhead(room);overhead[room.id]=plan.length;
  for(const p of plan){
   const g=bevelBox(...p.size,.014,1);ceilings.add(g,materialByRole[p.role],matrix(p.at),false);g.dispose();
  }
  // Existing Blender lettering stays legible against a physical backing.
  const backing=bevelBox(3.35,.20,.034,.014,1);
  ceilings.add(backing,dark,matrix([room.doorX,room.y+4.007,room.z2+.255]),false);backing.dispose();
 }
 finishDoor(ceilings,root);
 // Reuse the actual room hardware instead of putting a second pedestal in front of it.
 const integratedKinds={laboratoires:'terminal laboratoire',archives:'terminal archives',confinement:'terminal confinement',extraction:'terminal extraction'};
 const integratedLamps=[];
 for(const it of L.INTERACTIONS){if(automaticStage(10,it.id))continue;
  if(it.id==='security')continue; // original reception desk, setConsole('securite') controls its lamp.
  const fixture=L.FIXTURES.find(f=>f.kind===integratedKinds[it.id]);
  if(fixture){
   const parts=new Assembly(),x=fixture.x-.28,y=fixture.y+1.052,z=fixture.z+.219;
   const body=bevelBox(.21,.105,.052,.016,1);
   parts.add(body,seal,matrix([x,y,z]),false);body.dispose();finishDoor(parts,root);
   const material=glow.clone();material.color.setHex(0x526275);
   const geo=bevelBox(.137,.042,.022,.009,1);doorGeometry.add(geo);
   const lamp=mesh(geo,material,[x,y,z+.03]);lamp.name='Voyant intégré / '+it.id;lamp.userData.keepDynamic=true;
   integratedLamps.push(material);markers.set(it.id,{ring:lamp,done:false,available:false});continue;
  }
  const face=L.OBJECTIVE_STATIONS.find(s=>s.id===it.id);
  if(face){
   const mount=new T.Group();mount.name='Fixation / '+face.support;
   mount.position.set(face.x,face.y,face.z);mount.rotation.y=face.yaw;root.add(mount);
   const control=createModernSwitch(T,mount,{y:1.26,z:.024,scale:.66,variant:it.id==='access'?'access':'breaker',id:it.id,label:it.label,low});
   markers.set(it.id,{control,done:false,available:false});continue;
  }
  const station=createObjectiveStation(T,root,it,{chapter:10,low});markers.set(it.id,{station,ring:station.lamp,done:false,available:false});
 }
 // The old baked feed is replaced by the two actual transmission receivers.
 const ready=(async()=>{
  await Promise.all([base.ready,floors.ready,entry.ready,esplanade.ready,stairRefit.ready,parvisRefit.ready,upperAccess.ready,risingVaults.ready,labApproach.ready,labInterior.ready,kesslerLink.ready,archiveApproach.ready,archiveInterior.ready,surete.ready,liaisonQuai.ready,posteQuai.ready,sasAnnexe.ready,navetteAegis.ready,traveeAnnexe.ready,centerAnnexe.ready,gallery191.ready,hall192.ready,terraces193.ready,quai194.ready,annexe195.ready]);
  if(disposed)return;
  if(!gallery191.replacing)base.addLegacyArcadeLights();
  if(!annexe195.replacingShell)arena.addLegacyShell();
  if(!centerAnnexe.replacing)arena.addLegacyCenter();
  if(!traveeAnnexe.replacing)arena.addLegacyBenches();
  if(bastionDeck)technical.add('bastion-annexe',bastionDeck,{y:bastionDeck.height+.032,details:false,exclusions:[...(traveeAnnexe.replacing?[BASTION_FIRST_FLOOR]:[]),...(centerAnnexe.replacing?[BASTION_CENTER_FLOOR]:[])]});
  if(!sasAnnexe.replacing)arena.addLegacyThreshold();
  if(!liaisonQuai.replacing){
   const parts=new Assembly();
   for(const o of originalRail.filter(c=>c.kind==='rail liaison'))legacyRail(o,parts);
   finishDoor(parts,walkway);
  }
  if(!posteQuai.replacing){
   const parts=new Assembly();
   for(const o of originalRail.filter(isWestQuayRail))legacyRail(o,parts);
   finishDoor(parts,walkway);
  }
  const labRoom=L.ROOMS.find(r=>r.id==='laboratoires');
  technical.add(labRoom.id,labRoom,{y:labRoom.y+.028,approach:{axis:'x',side:1,centre:labRoom.doorX,width:3.74},
   exclusions:labInterior.interiorReady?[HELIX_LAB_INSET]:[]});
  const archiveRoom=L.ROOMS.find(r=>r.id==='archives');
  technical.add(archiveRoom.id,archiveRoom,{y:archiveRoom.y+.028,approach:{axis:'x',side:1,centre:archiveRoom.doorX,width:3.74},
   exclusions:archiveInterior.interiorReady?[HELIX_ARCHIVE_INSET]:[]});
  objects=attachHelixRoomObjects(T,root,roomPlan,{replaceCart:labInterior.equipmentReady,replaceArchiveTransfer:archiveInterior.cassettesReady});
  serviceEquipment=attachN10ServiceEquipment(T,root,roomPlan,{low,fallback:objects,replaceCart:labInterior.equipmentReady,replaceArchiveTransfer:archiveInterior.cassettesReady});
  labReady=true;
  base.useUpperApronRefit(terraces193.replacingFloor);
  base.useHallRefit(hall192.replacing);
  base.addDeferredSupply(o=>{if(isBastionAnnexeFixture(o))return !annexe195.replacingFixture(o);if(isHelixQuaiObject(o))return !quai194.replacingFixture(o);if(isHelixStabilizer(o))return !terraces193.replacingStabilizers;if(isHelixEdgeFixture(o))return !terraces193.replacingFixture(o);if(isHelixHallFixture(o)){if(hall192.replacing)return false;hallLegacy++;return true;}if(isHelixGalleryFixture(o)){if(gallery191.replacing)return false;galleryLegacy++;return true;}return isHelixSurete(o)?!surete.replacing:isHelixArchiveMarker(o)?!archiveApproach.markerReady:!labApproach.crateReady;});
  completedParvis=parvisRefit.stats();
  base.addDeferredParvis(o=>(isHelixLobbySkin(o)||isHelixParvisBarrier(o))?!completedParvis.envelope:!completedParvis.desk);
  base.addDeferredStairs(s=>HELIX_UPPER_STAIRS.includes(s.id)?!upperAccess.replacing:!stairRefit.replacing);
  stairRefit.surface(floors.get('esplanade'));
  const approach=entry.stats();
  if(!approach.shuttle.loaded)base.addDeferredShuttle();
  if(!approach.scanner.loaded)base.addDeferredScanners();
  else{
   scannerIndicator.visible=true;
   scannerFallback.traverse(o=>{if(o.geometry&&doorGeometry.delete(o.geometry))o.geometry.dispose();});
   scannerFallback.removeFromParent();
  }
  if(!gallery191.replacing)base.refreshPlanting();
  if(!esplanade.stats().bassin.loaded)base.addDeferredFountain();
  base.useTerraceWestRefit(esplanade.stats().terrace.loaded);
  base.finishDeferredNeons();
  const concrete=floors.get('concrete');
  entry.surface(concrete);esplanade.surface(floors.get('esplanade'));
  const assetBase=new URL('./assets/m10/',import.meta.url);
  async function loadModel(path){
   const response=await fetch(new URL(path,assetBase));
   if(!response.ok)throw Error('Modèle HELIX indisponible : '+path);
   const packed=await response.arrayBuffer();downloadBytes+=packed.byteLength;
   let bytes;if(String.fromCharCode(...new Uint8Array(packed,0,4))==='PWM1')bytes=packed;else if(typeof DecompressionStream!=='undefined')bytes=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();else{const{gunzipSync}=await import('./vendor/fflate.module.js');const b=gunzipSync(new Uint8Array(packed));bytes=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}
   return parsePWM(T,bytes);
  }
  const [main,freight,defs]=await Promise.all([loadModel('helix.pwm.gz?v=archives-blender-1'),approach.cargo.loaded?null:loadModel('helix-fret.pwm.gz'),fetch(new URL('materials.json',assetBase)).then(r=>r.json())]);
  if(navetteAegis.replacing){removedLegacyNavette=stripLegacyHelixAegis(T,main.primitives);if(!removedLegacyNavette)navetteAegis.hide();}
  compiled={...main,triangles:main.triangles-removedLegacyNavette+(freight?.triangles??0),primitives:[...main.primitives,...(freight?.primitives??[])]};
  const loader=new T.TextureLoader(),cache=new Map();
  const texture=(path,scale,color=false)=>{
   const key=path+'/'+scale+'/'+color;
   if(!cache.has(key)){
    const shared=base.atmosphere?.texture(path);
    const source=shared?Promise.resolve(shared.clone()):loader.loadAsync(new URL('./assets/'+path,import.meta.url).href);
    cache.set(key,source.then(t=>{t.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(scale);t.anisotropy=low?2:4;return t;}));
   }
   return cache.get(key);
  };
  await Promise.all(Object.entries(defs).map(async([name,m])=>{const scale=m.uvScale??.5,[map,normalMap,roughnessMap]=await Promise.all([m.texture?texture(m.texture,scale,true):null,m.normalTexture&&!low?texture(m.normalTexture,scale):null,m.roughTexture?texture(m.roughTexture,scale):null]);const color=new T.Color(...m.color);
   const mat=m.emissive>=2||name==='terminal-ui'?new T.MeshBasicMaterial({color,map,toneMapped:false}):new T.MeshStandardMaterial({color,map,normalMap,normalScale:new T.Vector2(name==='ceramic'?.23:.35,name==='ceramic'?.23:.35),roughnessMap,roughness:m.roughness,metalness:m.metalness,transparent:m.alpha<1,opacity:m.alpha,depthWrite:m.alpha>=1,side:m.alpha<1?T.DoubleSide:T.FrontSide,forceSinglePass:name==='pane'});materials.set(name,mat);
  }));
  // Share the scanned steel response with the existing door hardware, not new collision volumes.
  const steelScan=materials.get('steel');if(steelScan){steel.map=steelScan.map;steel.normalMap=steelScan.normalMap;steel.roughnessMap=steelScan.roughnessMap;steel.normalScale.set(.27,.27);steel.needsUpdate=true;}
  annexe195.surface(floors.get('parvis'),steelScan);
  quai194.surface(floors.get('parvis'),steelScan,floors.get('deck'));
  terraces193.surface(floors.get('parvis'),steelScan);
  hall192.surface(floors.get('parvis'),steelScan);
  gallery191.surface(floors.get('esplanade'),steelScan);
  centerAnnexe.surface(floors.get('parvis'),steelScan,floors.get('deck'));
  traveeAnnexe.surface(floors.get('parvis'),steelScan,floors.get('deck'));
  navetteAegis.surface(steelScan);
  sasAnnexe.surface(floors.get('parvis'),steelScan,floors.get('bridge'));
  posteQuai.surface(floors.get('parvis'),steelScan,floors.get('deck'));
  liaisonQuai.surface(floors.get('parvis'),steelScan,floors.get('bridge'));
  surete.surface(floors.get('parvis'),steelScan);
  archiveInterior.surface(floors.get('parvis'),steelScan);
  archiveApproach.surface(floors.get('parvis'),steelScan);
  kesslerLink.surface(floors.get('parvis'),steelScan);
  labInterior.surface(floors.get('parvis'),steelScan);
  labApproach.surface(floors.get('parvis'),steelScan);
  risingVaults.surface(steelScan);
  upperAccess.surface(floors.get('parvis'),steelScan);
  parvisRefit.surface(floors.get('parvis'),steelScan);
  for(const p of compiled.primitives){if(p.material==='paving')culledDeckFaces+=stripHelixDeckTops(T,p.geometry);removedPadFaces+=stripHelixPadRings(T,p.geometry,p.material);legacyFeedFaces+=stripLegacyKessler(T,p.geometry,p.material);removedBastionRail+=stripBakedBastionRail(T,p.geometry,p.material);const o=mesh(p.geometry,materials.get(p.material),[0,0,0]);o.name='Blender HELIX / '+p.material;o.castShadow=!/glass|ice|rose|screen/.test(p.material);o.receiveShadow=true;}
  // Model the connecting surfaces without coplanar tops in the bridge/dock overlap.
  for(const f of helixDeckPatches(L.FLOORS.find(f=>f.id==='liaison-aegis'),L.FLOORS.find(f=>f.id==='quai-aegis'))){
   if(f.id==='quai-aegis'&&quai194.replacingFloor)continue;
   const material=floors.get(f.id),tile=material.userData.tile,w=f.x2-f.x1,d=f.z2-f.z1;
   const g=new T.PlaneGeometry(w,d),uv=g.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,(f.x1+uv.getX(i)*w)/tile,(f.z1+uv.getY(i)*d)/tile);
   deckGeometries.push(g);const o=mesh(g,material,[(f.x1+f.x2)/2,f.height,(f.z1+f.z2)/2]);
   o.rotation.x=-Math.PI/2;o.name='Platelage HELIX / '+f.id;o.receiveShadow=true;
  }
  const padCorners=new Assembly();
  const enamel=new T.MeshStandardMaterial({color:0xd3ae66,roughness:.82,metalness:0});materials.set('padCornerEnamel',enamel);
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const x=58+sx*10.8,z=-64+sz*11.1;
   for(const [w,d,px,pz] of [[1.75,.18,x-sx*.78,z],[.18,1.75,x,z-sz*.78]]){
    const g=new T.BoxGeometry(w,.006,d);padCorners.add(g,enamel,matrix([px,12.008,pz]),false);g.dispose();
   }
  }
  finishDoor(padCorners,root);
  // Glazed labs: metal base channels, top channels and individual vertical frames.
  // The existing door openings remain separate and unaltered.
  const labTrim=new Assembly();
  for(const o of L.buildCollisions({open:[]}).filter(c=>c.kind==='verrière laboratoire')){
    const along=o.hx>o.hz,len=Math.max(o.hx,o.hz)*2;
    const put=(u,y,w,h,d)=>{const g=bevelBox(along?w:d,h,along?d:w,.012,1);labTrim.add(g,steel,matrix([o.x+(along?u:0),y,o.z+(along?0:u)]),false);g.dispose();};
    put(0,o.y+.09,len,.15,.24);put(0,o.y+o.height-.075,len,.15,.24);
    const count=Math.max(1,Math.ceil(len/2.6));
    for(let i=0;i<=count;i++)put(-len/2+.045+(len-.09)*i/count,o.y+o.height/2,.075,o.height-.20,.24);
  }
  finishDoor(labTrim,root);
  await Promise.all([partner?.ready,kessler.ready,serviceEquipment.ready]);
  residual=await prepareN10Residual(T,scene,{low});if(disposed){residual?.dispose();}else if(residual&&!residual.apply())residual.dispose();
  return{...compiled,source:'assets/m10/PinkWars_N10_Couronne_HELIX.blend'};
 })();
 function markDone(id,value=true){const p=markers.get(id);if(p){p.done=value;if(p.station)p.station.setState(value,p.available,{palette:{done:0x73e3b5,active:0x62dfff,idle:0x526275}});else p.ring?.material.color.setHex(value?0x73e3b5:p.available?0x62dfff:0x526275);p.control?.setState(value,{available:p.available,dt:0});}if(id==='security')base.setConsole('securite',value);if(id==='confinement')base.setConsole('ancrage-est',value);}
 return{root,sun,ready,partner,get envelopesReady(){return envelopes.report.state==='ready';},
  build(collisions){base.build(collisions.filter(c=>!L.isHelixAirfreight(c)&&!c.id?.startsWith('s10-')&&!['verrière laboratoire','linteau laboratoire','paillasse','baies archives','terminal laboratoire','terminal archives','terminal confinement','terminal extraction','rail liaison','rail AEGIS','porte opaque HELIX','support Vigie HELIX','bastion-annexe','poste de recherche'].includes(c.kind)),{deferShuttle:true,deferFountain:true,deferScanners:true,deferSupply:o=>(!labReady&&(isBastionAnnexeFixture(o)||isHelixQuaiObject(o)))||(!labReady&&(isHelixStabilizer(o)||isHelixEdgeFixture(o)))||isHelixHallFixture(o)||isHelixGalleryFixture(o)||(!labReady&&(isHelixLabCrate(o)||isHelixArchiveMarker(o)||isHelixSurete(o))),deferParvis:completedParvis?false:o=>isHelixLobbySkin(o)||isHelixParvisBarrier(o)||isHelixReception(o),dressFilter:o=>!(isBastionAnnexeFixture(o)&&annexe195.replacingFixture(o))&&!(isHelixQuaiObject(o)&&quai194.replacingFixture(o))&&!(isHelixStabilizer(o)&&terraces193.replacingStabilizers)&&!(isHelixEdgeFixture(o)&&terraces193.replacingFixture(o))&&!(surete.replacing&&isHelixSurete(o))&&!(archiveApproach.markerReady&&isHelixArchiveMarker(o))&&!(labApproach.crateReady&&isHelixLabCrate(o))&&!(completedParvis?.envelope&&(isHelixLobbySkin(o)||isHelixParvisBarrier(o)))&&!(completedParvis?.desk&&isHelixReception(o))&&o.kind!=='filter-wall'&&!replKiosk(o)});batching=batchStaticGeometry(T,root);},
  update(t,dt,camera,player,playback){fountain.update(t,camera?.position);arena.setNearby(player?.x||0,player?.z||0);kessler.update(t,playback?.done,playback?.speaking);base.update(t,dt,camera);accents.update(t,dt,camera?.position);for(const p of doors.values())doorMotion+=applyHelixDoorMotion(p,dt);for(const p of markers.values())p.control?.tick?.(dt);tickObjectiveStations(markers,dt);partner?.update(t,dt,camera);}
  ,setDoor(id,open){if(id==='security')base.setGatesOpen(open);if(id==='bastion-airlock')sasAnnexe.setDoor(open);if(id==='access')accessSignal.color.setHex(open?0x79d9a5:0x80d9ef);const p=doors.get(id);if(p){p.target=open?1:0;p.indicator.color.setHex(open?0x79d9a5:0x80d9ef);}},setLine:on=>base.setAnchorPower(on?1:0),
  callKessler:(name,t)=>kessler.call(name,t),resetKessler:()=>kessler.reset(),
  markDone,setAvailable(ids){const active=new Set(ids);for(const[id,p]of markers){p.available=active.has(id);markDone(id,p.done);}},adapt(){},
  openPortal:(...args)=>base.openPortal(...args),
  stats:()=>({envelopes:envelopes.report,inspection,annexe195:annexe195.stats(),quai194:quai194.stats(),terraces193:terraces193.stats(),hall192:{...hall192.stats(),legacy:hallLegacy},gallery191:{...gallery191.stats(),legacy:galleryLegacy},centerAnnexe:{...centerAnnexe.stats(),fallbackBenches:arena.stats.legacyCenter},traveeAnnexe:{...traveeAnnexe.stats(),fallbackBenches:arena.stats.legacyBenches},navetteAegis:{...navetteAegis.stats(),removedLegacy:removedLegacyNavette},sasAnnexe:{...sasAnnexe.stats(),removedBastionRail},posteQuai:posteQuai.stats(),liaisonQuai:liaisonQuai.stats(),surete:surete.stats(),interieurArchives:archiveInterior.stats(),approcheArchives:archiveApproach.stats(),kesslerLink:kesslerLink.stats(),interieurLabo:labInterior.stats(),approcheLabo:labApproach.stats(),voutesMontantes:risingVaults.stats(),accesCouronne:{...upperAccess.stats(),gateWrites:base.getGateWrites()},parvisRefit:parvisRefit.stats(),entry:entry.stats(),stairRefit:stairRefit.stats(),esplanade:esplanade.stats(),doorMotion,technicalFloor:technical.stats(),bastionAnnex:arena.stats,serverCables:serverLooms.stats,roomObjects:{sites:objects?.sites??[],drawCalls:objects?.drawCalls??0,triangles:objects?.triangles??0},serviceEquipment:serviceEquipment?.report,residualBlender:residual?.report,fountainCirculation:fountain.stats(),roofVaults:roofVaults.stats,lateralEaves,source:'assets/m10/PinkWars_N10_Couronne_HELIX.blend',triangles:compiled?.triangles||0,batches:compiled?.primitives.length||0,downloadBytes,rooms:2,floors:{...floors.stats(),culledDeckFaces,removedPadFaces},doors:doors.size,physicalDoorSigns:physicalDoorSigns.length,roomBridgeProfiles,overhead,batching,legacyFeedFaces,reunionHero:partner?.hero,secondSphere:partner?.sphereName,partner:partner?.stats(),confrontation:kessler.stats(),...base.stats(),...base.atmosphere?.stats(),roseAccents:accents.stats(),crownDepth:crownDepth.stats(),labPods:labPods.stats(),instruments:instruments.stats()}),
  dispose(){if(disposed)return;disposed=true;envelopes.dispose();residual?.dispose();annexe195.dispose();quai194.dispose();terraces193.dispose();hall192.dispose();gallery191.dispose();centerAnnexe.dispose();traveeAnnexe.dispose();navetteAegis.dispose();sasAnnexe.dispose();posteQuai.dispose();liaisonQuai.dispose();surete.dispose();archiveInterior.dispose();archiveApproach.dispose();kesslerLink.dispose();labInterior.dispose();labApproach.dispose();risingVaults.dispose();upperAccess.dispose();parvisRefit.dispose();entry.dispose();stairRefit.dispose();esplanade.dispose();technical.dispose();arena.dispose();serverLooms.dispose();if(serviceEquipment)serviceEquipment.dispose();else objects?.dispose();fountain.dispose();roofVaults.dispose();floors.dispose();deckGeometries.forEach(g=>g.dispose());accents.dispose();labPods.dispose();instruments.dispose();crownDepth.dispose();base.dispose();for(const p of physicalDoorSigns)p.userData.dispose?.();for(const geometry of doorGeometry)geometry.dispose();for(const p of doors.values())p.indicator.dispose();for(const p of markers.values())p.control?.dispose();for(const material of [dark,steel,seal,frost,glow,accessSignal,...integratedLamps])material.dispose();partner?.dispose();kessler.dispose();for(const p of compiled?.primitives||[])p.geometry.dispose();const textures=new Set();for(const m of materials.values()){for(const k of ['map','normalMap','roughnessMap'])if(m[k])textures.add(m[k]);m.dispose();}for(const t of textures)t.dispose();root.removeFromParent();}
 };
}
