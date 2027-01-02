import {nanoWorkSupervised} from './aegis-nano-work-routine.js?v=1';
import {rdDeparturePreparation,rdAtExitApproach,createRDViewBudget} from './aegis-rd-runtime-budget.js?v=zoneb-1';
import {HANGAR_ACCESS,HANGAR_FOOT,HANGAR_OUTER_ACCESS,hangarSealed,nearHangarAccess,createHangarTrip,readHangarReturn,hangarArrival,hangarWorn,consumeHangarTrip,hangarSpheres,saveHangarSpheres,hangarLoading} from './aegis-hangar-passage.js?v=grand-hall-2';
import {astraPicker} from './astra-picker.js';
import {ASTRA_FINISHES,astraFinish,setAstraFinish} from './astra-colors.js';
import {installRefugeSpatialBudget} from './refuge-spatial-budget.js?v=79';
import {createCampaignVoicePlayer} from './campaign-voice.js?v=1';
import {radioReports,radioCurrent,radioSession,radioNear,RADIO_ROOM,RADIO_NEAR_POINT} from './refuge-radio-life.js?v=26';
import {SHAHEEN_STATION,SHAHEEN_ARRIVEE,shaheenEssaiURL,isShaheenReturn,shaheenReturnWorn,nearShaheenStation,shaheenStationModel} from './shaheen-refuge-station.js?v=grand-hall-1';
import {loadAegisRD} from './aegis-rd-art.js?v=grand-hall-1-gpu-2-b03-n07-collecte1-boot-budget2-zoneb-1-n07-life2';
import {createNanoLogistics} from './aegis-rd-nano-logistics.js?v=n07-collecte-1-zoneb-1';
import {nanoInterlockedDoors} from './nano-techniciens.js?v=n07-recovery-1';
import {installT01,T01_STATION,T01_ARRIVEE,essaiURL} from './aegis-t01.js?v=grand-hall-1';
import {RD_STATIONS,RD_AIRLOCK_STATIONS,isRDPortalObstacle,rdLocal,rdPoint,RD_ORIGIN,installRDNanoLayout} from './aegis-rd-layout.js?v=rd7-b03-n07-life2';
import {createZoneC} from './aegis-zone-c.js?v=3-gpu-2-tenues-1';
import {cabineColliders} from './aegis-service.js';
import {installZoneCLayout,wrapZoneCNavigation} from './aegis-zone-c-layout.js?v=3';
import {RD_C_TUNNEL,RD_C_SOLID,isRDCourFurnitureObstacle,rdRefugeIsolated,createRDMainOcclusion} from './aegis-rd-refuge-links.js?v=2-zc-tunnel-b03-n07-r1';
import {RD_CUT_BOXES} from './aegis-rd-portal.js';
import {viderPieces} from './planque-coupe.js';
import {missionMinimumSuit} from './armor-progression.js';
import {beginRefugeCycle,readRefugeCycle,cycleAction,cycleChecklist,cycleEnforced,cycleTarget,sameCycleTarget,authorizeRefugeDeparture,sphereFor} from './refuge-mission-cycle.js';
import {campaignStorySource} from './campaign-story-source.js?v=gold-beats-1-prison-cote-3';
import {nextStoryChapter} from './story-map-model.js';
import {campaignBeatURL} from './campaign-pending-beat.js?v=prison-cote-3';
import {prisonCampaignURL} from './prison-campaign-route.js';
import {resetShoulderBoom,smoothShoulderBoom} from './shoulder-camera-boom.js';
import {meleeCameraYaw} from './melee-camera.js';
import {createRefugeSphereConversation} from './refuge-sphere-conversation.js';
import {createCourtyardSphere} from './hideout-zoz.js?v=refuge-3';
import {installZozDock,nearZozDock,ZOZ_STATION} from './zoz-cour.js?v=dock2';
import {createCompanionFlightAudio} from './companion-flight-audio.js';
import {mountRefugePause} from './planque-pause.js?v=2';
import {createTouchOrbit, TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-edge-v56';
import {REFUGE_BRIEFING_MAPS} from './aegis-refuge-briefing-map.js?v=1';
import {createSceneCeilingProbe} from './player-ceiling.js?v=1';
import {mountWorkshopEclipse,workshopEclipseOffer} from './workshop-eclipse.js';
import {restoreHudContrast} from './hud-appearance.js';
import {WORKSHOP_APPROACH,workshopBenchPoint} from './aegis-workshop-placement.js';
import {localShadowMapsAllowed,applyWorldShadows} from './world-shadows.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {createRefugeShadowCadence,refugeCameraClearance} from './hub-performance.js?v=hub-ios-ultra-1';
import {RESISTANCE_ROOMS,REFUGE_SUN_DIRECTION} from './aegis-resistance-layout.js';
import {chooseCreatorLaunch,fromStart} from './creator-mode.js';
import {apartmentPoint,ROOM_MOVES,GYM_DUMBBELLS} from './aegis-apartment-v3.js?v=carrelage-1';
import {playWorldControl} from './world-controls-audio.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js?v=compact-1';
import {createSoftShadowCoverage} from './soft-shadow-coverage.js';
import {shadowsEnabled,watchShadowMode,shadowAppearance,SHADOW_MODE_ORDER,getShadowMode,setShadowMode} from './shadow-options.js';
import {refugeStartupPolicy,canLoadRefugeExterior,refugeRecoveryURL,beginRefugeMobileBoot,noterCoupure,lireReprise,createRefugeBootTrace} from './refuge-startup.js?v=visible-first-25-reprise-2-boottrace';
import {mettreAuRepos} from './sortie-memoire.js?v=3';
import {readMissionQuality} from './mission-quality.js';
import {FORUM_WELCOME,FORUM_DESTINATIONS} from './aegis-forum-welcome.js?v=rd2';
import {canteenMenu,CANTEEN_SERVICE_ID} from './aegis-canteen-service.js';
import {refugeLifePhase,AEGIS_LIFE,AEGIS_EXTRA_SEATS,AEGIS_ROUTINE_RESIDENTS} from './aegis-refuge-life.js?v=nano-techniciens-1-tenues-boot-budget-1-n07-life2';
import {refugeDayPeriod,planRefugeResidents} from './aegis-resident-clock.js';
import {allegerVent} from './nature-audio.js';
import {createVieSonore} from './planque-ambiance.js';
import {DISTRICT_PLACES} from './hideout-district-layout.js';
import {refugeBriefingFor} from './mission-briefing.js';
import {ANTONY,MARA,maraArrivedInBrowser,contactForLevel,antonyBriefingLine} from './story-contacts.js';
import {createNoxBench} from './hideout-nox-bench.js';
import {createRDNox,installRDNoxStation} from './aegis-rd-nox.js?v=n07-collecte1-radio-v26-zones-abc';
import {createChargeCables} from './hideout-charge-cables.js';
import {le0DockForLayout} from './hideout-le0.js?v=hall-2';
import {NOX_TABLE,NOX_STAGES,NOX_TARGET,NOX_DEPOSITS,noxStatus,installNoxTable,planNoxDeposit,applyNoxDeposit} from './nox-repair.js';
import {createNoxTalk} from './nox-character.js?v=voix-1';
import {speakNox,stopNoxVoice} from './nox-voice.js?v=jeune-1';
import {noxMemoryAt} from './nox-story.js?v=histoire-2';
import {createResearchView} from './nox-research-panel.js?v=recherche-1';
import {createHideoutLoungeMedia,tvControlPoint,APARTMENT_TV_WALL} from './hideout-lounge-media.js?v=cinema-v26';
import {refugeSkyVisible} from './aegis-environment-depth.js';
import {createRefugeValleyView,applyValleySky} from './refuge-valley-view.js?v=grand-hall-2-b03-fix1';
import {createHideoutRobotWorkshop} from './hideout-robot-workshop.js?v=hall-2';
import {createHideoutLE0} from './hideout-le0.js?v=le0-v4-hall-2';
import {AEGIS_MEDIA_AREA,AEGIS_ROBOT_AREA,loungeTVMenu,robotWorkshopMenu} from './hideout-immersion-controls.js?v=cinema-v26';
import {mountFractureTV} from './hideout-fracture-tv.js?v=cartouche-v2';
import {createSalonStereo,inSalonApartment,salonSpeakerTarget,salonSpeakerLineBlocked,SALON_TRACKS} from './planque-salon-stereo.js?v=homepod-direct-1';
import {createAmbience} from './ambience.js?v=pas-1';
import {createSurfaceSteps} from './surface-steps.js?v=pas-1';
import {SOLS_DU_REFUGE} from './refuge-sols.js?v=pas-1';
import {createRefugeAcoustics,refugeRoom,refugeSurface} from './aegis-refuge-acoustics.js?v=pas-1';
import {createRefugeReverb} from './aegis-refuge-reverb.js?v=refuge-versant-v1-rd2-b03';
import {readNanoProfile,equipNanoSuit,setRefugeSuitWorn,fitNanoModule,nanoRecipes,nanoMagazineCapacity,saveNanoProfile,rebuildEclipseAtLab} from './nano-forge.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer,WebGLRenderTarget} from './vendor/three.module.min.js';
import {ArenaGame,WEAPONS,clamp,segmentBox} from './game-logic.js';
import {graphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {frameDelta} from './frame-timing.js';
import {installHudInputMode} from './hud-input-mode.js?v=pad-1';
import {loadHideoutArt} from './hideout-art.js?v=n07-life2-radio-v26-zones-abc-rd-work-b03-n07-r1-tenues-1-boot-budget2-dortoir-est1';
import {createPlanqueDecor} from './planque-decor.js?v=6-halos-campagne-optique-1-circulation-2-repos-3-rd2-c1-zc-tunnel-boot-budget2-dortoir-est1';
import {createRefugeLensFlares} from './planque-lens.js?v=4-campaign';
import {createLightBudget} from './light-budget.js';
import {planqueSolides,planqueVide} from './planque-solides.js?v=3-circulation-dortoir-est2';
import {createHideoutNavigation} from './hideout-navigation.js?v=refuge-raccords-1-rd5-z2-hangar2-b03-n07-r1-tenues-1';
import {readHideoutProfile,saveHideoutProfile,nextHideoutChapter,chapterURL,hideoutRangeURL,isMissionRefugeArrival,serviceRefugeSuitShield,prepareHideoutDeparture,historyForHero,HIDEOUT_HISTORY,CHAPTER_ROUTES,missionWeaponSlots,armoryWeaponAvailable,isDorsalWeapon} from './hideout-state.js';
import {arriveeSurface,valleeURL,confirmerArriveeVallee,storyIntroStep} from './vallee-route.js?v=arrival-receipt-3';
import {createRefugeTraversal,REFUGE_ARRIVAL,REFUGE_MISSION_ARRIVAL,refugeStationAction} from './aegis-refuge-layout.js?v=refuge-salle-repos-1-raccords-3-perimetre-1-rd5-z2-zones-abc-rd-work-zc1-hangar2-b03-n07-r1';
import {createNanoForgePanel} from './nano-forge-ui.js';
import {nanoWorkshopVRMenu} from './nano-workshop-panel.js';
import {mountWeaponCarousel} from './workshop-weapon-carousel.js';
import {createWorkshopTerminal,playTerminalBeep} from './workshop-terminal-ui.js?v=terminal-weapon-carousel-2';
import {createTerminalView} from './workshop-terminal-view.js?v=terminal-integre-1';
import {GAB_PLAYER_SOFA,GAB_SOFA_ACCESS,isGabHabitArea} from './aegis-gab-habits.js';
import {createGabDialogue,gabTalkTarget,queueGabMaintenance} from './aegis-gab-dialogue.js';
import {createGameTerminalProfile,equipmentRepairOffer,repairAllEquipment} from './workshop-terminal-game.js?v=terminal-integre-1';
import {terminalItems,isWeaponOptionPart} from './workshop-terminal-catalog.js?v=terminal-carousel-2';
import {loadTerminalWeapons} from './workshop-terminal-models.js?v=terminal-integre-1';
import {createBakedHero} from './workshop-terminal-baked.js?v=terminal-plat-1';
import {createFlatTerminalView} from './workshop-terminal-flat.js?v=terminal-plat-1';
import {createNanoForgeFX} from './nano-forge-fx.js?v=recherche-1';
import {ARMOR_STAGES} from './armor-progression.js';
import {createHideoutNanoChambers,NANO_ARMOR_TIERS,outfitReturnStation} from './hideout-nano-chambers.js?v=armor-compact-1';
import {createRefugeSuitService,suitServiceAvailability} from './refuge-suit-service.js';
import {createPinkWarsInput,touchAnalogSprint} from './level2-input.js';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {setScreenMusic} from './menu-music.js';
import {GAME_VERSION} from './launch-ui.js';
import {createCivilHero} from './lylu-civil-hideout.js?v=saut-2';
import {strikePhase,sessionBlow} from './lylu-civil-motion.js?v=civil-mocap-1-bag-1';
import {createMeleeLimbFX,createWorldStrikeFX} from './melee-limb-fx.js?v=3-flow';
import {meleeCombo} from './armor-combat.js';
import {ECHELLE,ECHELLE_SOLIDE,creerAlerte,condamnerEchelle} from './planque-alerte.js';
import {alerteActive,alerteURL,contreAttaqueURL} from './i3-recit.js';
import {readStoryMode} from './story-map-model.js';
import {playLaserImpact} from './laser-sound.js';
import {BAG_SITE,FITNESS_PROGRAMS,FITNESS_TARGET,createFitnessSession,advanceFitness,claimFitness,fitnessProgress,fitnessTime} from './hideout-fitness.js';
import {createFitnessProps} from './hideout-fitness-props.js?v=integral-aegis-1-bag-1';
import {drawGymActivity} from './hideout-gym-equipment.js';
import {createHelmetVisor,createHelmetSounds} from './helmet-visor.js?v=casque-dock-5';
import {savePreferredView,readPreferredView} from './view-options.js';
import {createGlove} from './hands.js';
import {immersiveRendererPreferred} from './mission-xr.js';
import {createHideoutVR,headsetAvailable} from './planque-vr.js';
import {missionVRRequested,mountMissionVRContinuation,rememberMissionVR} from './mission-view-continuity.js';
import {stationMenu,archiveEntryMenu,pauseMenu,stationHint,nearestStation,faceYaw,arrivalSpot} from './planque-vr-stations.js?v=cantine-v1-zoz3-cycle-1';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
let savedHero='ghju';try{savedHero=localStorage.getItem('pink-war-character')||'ghju';}catch{}
// Poste de commandement : Tony prépare les briefings jusqu'au chapitre 15 ; Mara Voss les reprend au forum quand elle a rejoint AEGIS.
function commandPlaceModel(place){
 const target=activeBriefingTarget(),b=refugeBriefingFor(target,characterId),mara=contactForLevel(target?.level??20)===MARA;
 if(mara)return {title:place.name,kicker:'AEGIS · QUARTIER',body:[place.copy,MARA.name+' tient désormais les briefings au forum. Je garde le commandement et les rapports des équipes.'],buttons:[]};
 const text=b?.text||'';
 return {title:place.name,kicker:ANTONY.signature.toUpperCase(),body:[antonyBriefingLine(b?.title,text),'Le plan de l’opération est sur la table du forum. Consulte-le avant de repartir : consulter le plan ne lance pas la mission.'],buttons:[]};
}
const characterId=(params.get('character')||savedHero)==='lylu'?'lylu':'ghju',lylu=characterId==='lylu';
const hangarRetour=readHangarReturn(sessionStorage,params,characterId),hangarReveal=hangarLoading(hangarRetour,$('loading'));
try{localStorage.setItem('pink-war-character',characterId);}catch{}
document.body.classList.add('hideout-page');restoreHudContrast(document);installHudInputMode(document);document.documentElement.style.setProperty('--accent',lylu?'#65bfff':'#ff6cae');document.documentElement.style.setProperty('--fracture',lylu?'#80baff':'#ef91b4');$('refuge-hero-name').textContent=characterId.toUpperCase();
for(const b of document.querySelectorAll('[data-hero]')){b.setAttribute('aria-pressed',String(b.dataset.hero===characterId));b.onclick=()=>{saveCurrent();const u=new URL(location.href);u.searchParams.set('character',b.dataset.hero);location.assign(u.href);};}
let savedQuality=readMissionQuality(params);
const cycleOn=()=>cycleEnforced(localStorage,params);
function nextCycleTarget(){
 const source=campaignStorySource(()=>characterId),n=nextStoryChapter(source.progress(),source.maps);
 return n?cycleTarget(n,source.pendingBeat()):null;
}
// Story mode follows the shared campaign and its mandatory interludes.
// A replay keeps the selected hero's existing per-profile operation.
function activeBriefingTarget(){
 if(cycleOn())return nextCycleTarget();
 const level=nextHideoutChapter(profile);return level?{level,beat:'chapter'}:null;
}

let cycleState=null,cycleEscort=null,cycleEscortLoading=false;
function refreshCycle(){
 if(!cycleOn()){cycleState=null;return null;}
 return cycleState=readRefugeCycle(characterId);
}
function changeCycle(action,value){
 if(!cycleOn())return true;
 const t=nextCycleTarget();if(!readRefugeCycle(characterId)&&t)cycleState=beginRefugeCycle(characterId,{level:t.level,beat:t.beat});
 const result=cycleAction(characterId,action,value,{nextLevel:t?.level,nextBeat:t?.beat});
 if(result){cycleState=result;return true;}
 message('Dépose d’abord tout l’équipement de la mission précédente, puis recommence la préparation.',6);return false;
}
function cycleBlockedTaking(){return cycleOn()&&refreshCycle()?.phase==='returning';}
function missionCycleNotice(){
 const s=refreshCycle();return s?cycleChecklist(s):[];
}
function initMissionCycle(){
 if(!cycleOn())return null;
 const t=nextCycleTarget(),s=readRefugeCycle(characterId);
 const continuingI3=s?.phase==='deployed'&&s.beat==='ordre-contre-attaque'&&params.get('alerte')==='1';
 cycleState=beginRefugeCycle(characterId,{level:t?.level??s?.level,beat:t?.beat,returning:!continuingI3&&!isShaheenReturn(params)&&!hangarRetour});
 return cycleState;
}
let cycleNoticeBottom=0;
function positionCycleNotice(){
 const el=$('mission-cycle-status'),bottom=el&&!el.hidden?Math.ceil(el.getBoundingClientRect().bottom+8):0;
 if(bottom===cycleNoticeBottom)return;cycleNoticeBottom=bottom;
 document.documentElement.style.setProperty('--mission-cycle-notice-top',bottom+'px');
}
function refreshCycleHUD(){
 const list=cycleChecklist(cycleState),el=$('mission-cycle-status');
 if(el){const text=list.length?(cycleState.phase==='returning'?'RETOUR · ':'PRÉPARATION · ')+list.join(' · '):'Équipement opérationnel',hidden=!cycleOn()||!cycleState||cycleState.phase==='deployed';
  // Reflow only when the checklist changes, not on every rendered frame.
  if(el.hidden!==hidden||el.textContent!==text){el.hidden=hidden;el.textContent=text;positionCycleNotice();}}
}
if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(positionCycleNotice);observer.observe($('mission-cycle-status'));}else addEventListener('resize',positionCycleNotice);
function takeMissionSphere(id){
 if(!cycleOn()||id!=='charge-'+sphereFor(characterId))return false;
 const s=refreshCycle();
 if(s?.sphere){if(changeCycle('stow-sphere')){cycleEscort?.reset();message('Sphère déposée sur son socle.',5);}return true;}
 if(cycleBlockedTaking()){message('Dépose la tenue et les armes avant de repartir.',5);return true;}
 const status=robotWorkshop?.spheres()?.[sphereFor(characterId)];
 if(status&&status.phase!=='standby'){robotWorkshop?.recall(sphereFor(characterId));message('La sphère revient au hall. Attends son arrivée.',6);return true;}
 if(changeCycle('sphere')){message('Sphère récupérée. Elle t’accompagne jusqu’au départ.',5);}
 return true;
}
function depositMissionWeapons(){
 if(!cycleOn())return stowLongGun();
 if(!changeCycle('stow-weapon'))return false;
 const slots=missionWeaponSlots(characterId,[]);game.hideoutLoadout=slots;game.player.carriedWeapons=slots;
 game.selectWeapon(slots[0]);civil?.setStowed(null,[],false);saveCurrent();message('Armes déposées à l’armurerie.',5);return true;
}
function takeSidearm(){
 if(cycleBlockedTaking()){message('Dépose d’abord ton équipement.',5);return false;}
 const slots=missionWeaponSlots(characterId,[]);game.hideoutLoadout=slots;game.player.carriedWeapons=slots;
 game.selectWeapon(slots[0]);saveCurrent();return changeCycle('weapon',slots[0]);
}
function confirmCycleDeparture(level,beat='chapter'){
 if(!cycleOn())return true;
 let s=refreshCycle();if(!s){const t=nextCycleTarget();s=cycleState=beginRefugeCycle(characterId,{level:t?.level,beat:t?.beat});}const missing=cycleChecklist(s);
 if(armorTransferBusy()){message('Attends la fin du transfert de la tenue.',5);return false;}
 if(!sameCycleTarget(s,level,beat)||s?.phase!=='preparing'||missing.length||civilMode||armorTransferBusy()||s.suit!==armorLevel||!game.hideoutLoadout.includes(s.weapon)){
  message(missing.length?missing.join(' · '):'Prépare l’équipement et le briefing de la mission au refuge.',9);return false;}
 if(armorLevel<missionMinimumSuit(level)){message('Cette mission exige la tenue '+missionMinimumSuit(level)+' ou une tenue supérieure : sélectionne-la au vestiaire.',8);return false;}
 if(!prepareHideoutDeparture(game,{level,armorLevel})) {message('La préparation n’a pas pu être sauvegardée.',6);return false;}
 if(!authorizeRefugeDeparture(characterId,{level,beat,suit:armorLevel,weapon:s.weapon})){message('Le départ n’a pas été validé. Réessaie.',6);return false;}
 refreshCycle();return true;
}

let profile=readHideoutProfile(characterId),renderer,canvas=$('world'),scene,camera,overview,visit,drone,art,game,navigation,rig,nanoFx,nanoPanel,nanoChambers,nanoUI=null,ready=false,view='overview',cameraYaw=0,cameraPitch=-.13,armorLevel=readNanoProfile(characterId).equippedSuit;
let droneSpeed=8,droneLift=0,droneCapture=false;
let zoz=null,apartmentMedia=null,loungeMedia=null,robotWorkshop=null,immersionPanel=null,noxBench=null,le0=null,chargeCables=null,nanoLogistics=null,nanoLogisticsRefresh=0;
const noxTalk=createNoxTalk(20261212,{onSay:line=>speakNox(line)});
let noxMem=-1;
const researchView=createResearchView({speak:line=>speakNox(line),refresh:()=>refreshImmersionPanel(),stage:()=>{const st=noxStatus(profile);return st.repaired?NOX_STAGES:st.stage;}});
let outfitPreview=null,outfitTarget=null,outfitCamera=null,outfitReading=false,outfitPreviewUnavailable=false,outfitPreviewWidth=384,workshopFamily='laser',workshopTerminal=null,terminalBooted=false,workshopFocus=null,training=null,fitnessProps=null,fitnessHUDStamp='';
let vr=null,vrMessage=null,vrMenuId=null,vrEye=null,vrView='third',vrGraphics=null,vrWorkshopSlot=null;
let civil=null,civilMode=true,civilLoading=false,portrait=null,third=null,paused=false,refugePause=null,explicitPause=false,lastPlayView='third',returningArmor=false,returnStation=null;
let refugeSpatial=null;
let zoneC=null,rdArt=null,rdMainOcclusion=null,rdViewBudget=null,rdViewBudgetFailed=false,decor=null,refugeFlares=null,refugeFlaresFailed=false,refugeLampes=null,refugeShadowCoverage=null,syncRefugeShadows=()=>{},refreshRefugeShadowMaps=()=>{},portraitFill=null,stagedRefuge=false,firstFrameDone=false,renderStopped=false,playerRigPending=null;
const safeRefuge=params.get('safe')==='1';
let civilPending=null,arrivalArmorPending=false,mobileBoot=null,autoRecoveryStarted=false,viewVersion=0;
function autoRefugeRecovery(){
 if(autoRecoveryStarted||!compactAppleRefuge||safeRefuge||firstFrameDone||leaving)return false;
 autoRecoveryStarted=true;mobileBoot?.clear();renderer?.setAnimationLoop(null);
 location.replace(refugeRecoveryURL(location.href));return true;
}
let refugeCivilTextureEdge=0,mobileRefuge=false,compactAppleRefuge=false,refugeMacEconomy=false,refugeMacUltra=false;
function visibleHero(){if(rig)rig.model.root.visible=(view==='overview'||view==='third')&&!civilMode;if(civil)civil.root.visible=civilMode&&view!=='visit';}
function setCivilMode(on){if(!on){stopTraining();standFromGabSofa();}civilMode=!!on;if(mobileRefuge&&!civilMode)civil?.releaseRenderResources();setRefugeSuitWorn(game,!civilMode);if(civilMode&&game?.player){game.player.crouched=false;refugeCrouch=false;}$('civil-outfit').textContent=civilMode?'Récupérer la tenue':'Reposer la tenue';$('civil-portrait').disabled=!civilMode||!civil;if(!civilMode&&view==='portrait')setView(lastPlayView);visibleHero();}
// Casque vu de l'intérieur : en FPS, tenue portée. En 3P le personnage montre sa tête nue (hero-bare-head.js).
// L'enfilage est rejoué quand une tenue vient d'être prise ; il attend que le panneau de la capsule soit fermé.
let helmetVisor=null,helmetSounds=null,helmetEntrance=false;
function syncHelmet({animate=false}={}){
 if(!ready||!game)return;
 if(!helmetVisor){
  helmetSounds=createHelmetSounds({context:()=>refugeAudio?refugeContext:null,destination:()=>refugeReverb?.input});
  helmetVisor=createHelmetVisor({hero:characterId,sounds:helmetSounds,dockRoot:$('refuge-hud')});
 }
 const inside=!civilMode&&!!rig&&view==='visit'&&!vr?.active&&!leaving&&!(helmetEntrance&&(opened||paused));
 if(inside&&helmetEntrance){helmetEntrance=false;animate=true;}
 if(inside&&refugeAudio)void helmetSounds.preload();
 helmetVisor.setLevel(armorLevel);
 helmetVisor.setShown(inside,{animate});
 const present=inside||!civilMode&&!!rig&&view==='third'&&!vr?.active&&!leaving;
 helmetVisor.exert(.016,{running:moving&&Math.hypot(game.playerVelocity?.x||0,game.playerVelocity?.z||0)>5,quiet:!present||paused||!!opened||document.hidden});
 helmetVisor.setAvailable(present&&!paused&&!opened&&!training&&!refugeMenuOpen()&&!armorTransferBusy());
}
function setView(next){
 if(view!==next){refugeLook.reset();resetShoulderBoom(third);}
 view=next;
 if(next==='visit'||next==='third')lastPlayView=next;
 camera=next==='overview'?overview:next==='drone'?drone:next==='portrait'?portrait:next==='third'?third:visit;
 if(portraitFill)portraitFill.visible=next==='portrait';
 document.body.dataset.view=next;art.setInterior(next!=='overview',{cutaway:next==='overview'});visibleHero();
 $('view').textContent=next==='visit'?'Passer en 3P':'Passer en FPS';$('view').setAttribute('aria-pressed',String(next==='visit'));$('overview-view').setAttribute('aria-pressed',String(next==='overview'));$('drone-view').setAttribute('aria-pressed',String(next==='drone'));$('drone-controls').hidden=next!=='drone';$('civil-portrait').setAttribute('aria-pressed',String(next==='portrait'));
}
function frameDrone(){
 if(params.get('entrance')==='b03'){
  const cible=rdPoint(-22.8,66.9,1.22);
  drone.position.copy(rdPoint(-15.8,64.4,2.7));drone.lookAt(cible.x,cible.y,cible.z);
 }else{drone.position.set(11.9,4.7,24.5);drone.lookAt(0,-1.7,35);}
 drone.rotation.reorder('YXZ');
}
function enterDrone(){if(!ready||paused||opened||leaving)return;clearMotion();frameDrone();setView(view==='drone'?'overview':'drone');}
async function selectPlayView(value){
 const next=value==='fps'?'visit':'third',version=++viewVersion;
 if(next==='third'&&compactAppleRefuge&&!civil&&!rig){
  message('Chargement du personnage…',6);
  if((arrivalArmorPending||!civilMode)&&!await equipArrivalArmor()){
   if(version===viewVersion&&!leaving)message('Tenue indisponible. Tu peux continuer en FPS.',5);return;
  }
  if(!rig&&!await loadHero({soft:true})){
   if(version===viewVersion&&!leaving)message('Personnage indisponible. Tu peux continuer en FPS.',5);
   return;
  }
 }
 if(version!==viewVersion||leaving||renderStopped)return;
 savePreferredView(value);setView(next);
}
const refugeLook=createTouchOrbit({swipe:true});
function clearMotion(){refugeLook.reset();keys.clear();touch.x=touch.z=0;touch.jump=false;refugeJump=false;refugeCrouch=false;path=[];destination=null;const knob=$('stick')?.querySelector('i');if(knob)knob.style.transform='';}
function pauseHideout(){
 if(!ready||paused||opened||leaving||vr?.active)return;
 explicitPause=true;try{refugePause?.show();}finally{explicitPause=false;}
}
function pauseRefugeWorld(){
 if(paused)return;
 setRefugeMenu(false);paused=true;clearMotion();heroAudio.stop();document.exitPointerLock?.();setScreenMusic('paused');
}
function resumeRefugeWorld(){
 if(!paused)return;
 paused=false;clearMotion();setScreenMusic('menu',1,undefined,{mode:'planque'});
}
function resumeHideout(){if(refugePause?.isOpen)refugePause.hide();else resumeRefugeWorld();}
function armorTransferBusy(hero=characterId){
 return returningArmor||['connected','running'].includes(suitService?.snapshot().phase)||['loading','injecting','retrieving','storing'].includes(nanoChambers.phase(hero)?.phase)||stagedRefuge&&['ghju','lylu'].some(id=>id!==hero&&['loading','injecting','retrieving','storing'].includes(nanoChambers.phase(id)?.phase));
}
function canReturnArmor(){
 return !!(rig&&!civilMode&&!armorTransferBusy());
}
function nearbyReturnStation(){
 const p=game.player,s=returnStation;
 return s&&rig&&!civilMode&&navigation.inRoom(p,s.room)&&Math.hypot(p.x-s.x,p.z-s.z)<s.radius?s:null;
}
function syncEquippedArmor(){
 armorLevel=game.nano.profile.equippedSuit;
 rig?.model.setLevel(armorLevel);
 saveCurrent();
}
async function equipCapsuleSuit(tier){
 if(cycleBlockedTaking()){message('Dépose d’abord l’équipement de la mission précédente.',6);return;}
 const level=NANO_ARMOR_TIERS[tier-1].gameLevel;
 if(level>game.nano.profile.suitStage||stagedRefuge&&!civilMode||leaving||renderStopped)return;
 if(!stagedRefuge&&!rig&&!await ensurePlayerRig()){message('La tenue n’a pas pu être chargée. Réessaie.',5);return;}
 if(leaving||renderStopped||!nanoChambers.recover(characterId,{allowPreview:true}))return;
 if(level!==game.nano.profile.equippedSuit&&!equipNanoSuit(game,level)){nanoChambers.close(characterId);message('La tenue n’a pas pu être sauvegardée.',6);return;}
 if(stagedRefuge){
  rig=nanoChambers.takeRig(characterId);
  if(!rig){nanoChambers.close(characterId);message('La tenue n’a pas pu être transférée. Réessaie.',5);return;}
  rig.model.setWeapon(game.weaponIndex);
  civil?.setMotionSource(rig.model);
 }else nanoChambers.equip(characterId);
 syncEquippedArmor();setCivilMode(false);helmetEntrance=true;changeCycle('suit',level);
 message('Tenue '+tier+' équipée pour '+characterId.toUpperCase()+'.',5);
}
async function returnArmor(){
 if(!canReturnArmor())return false;
 returningArmor=true;
 try{
  const stored=stagedRefuge?nanoChambers.returnRig(characterId,rig):await nanoChambers.store(characterId,armorLevel,{animate:true});
  if(!stored){
   message('La capsule est indisponible. Réessaie.',6);return false;
  }
  if(stagedRefuge){rig=null;civil?.setMotionSource(null);}
  setCivilMode(true);changeCycle('stow-suit');syncHelmet({animate:true});civil?.triggerAction('armor-return');
  message('Tenue déposée dans le cylindre de '+characterId.toUpperCase()+'.',5);
  return true;
 }catch(error){console.warn('Restitution de la tenue',error);message('La capsule est indisponible. Réessaie.',6);return false;}
 finally{returningArmor=false;nanoUI?.refresh();vrRefresh();}
}
let vrDockPulse=null;
function chargingDock(){return healing&&!healing.rest?openedStation:vrDockPulse?.until>clock?vrDockPulse.id:null;}
let path=[],destination=null,near=null,opened=null,openedStation=null,healing=null,clock=0,previous=0,pending=false,messageUntil=0,lastStatus='',moving=false,leaving=false;
const keys=new Set(),touch={x:0,z:0,jump:false},pads=createPinkWarsInput(),ray=new T.Raycaster(),mouse=new T.Vector2(),floor=new T.Plane(new T.Vector3(0,1,0),0),floorPoint=new T.Vector3();
let refugeVoice=null;
let rdLastSpoken=null;
function showRDStaffDialogue(){const cue=art?.rdDialogue?.();if(!cue||cue.key===rdLastSpoken||opened||paused||leaving||view==='overview'||!cue.remaining||cue.remaining<.5||performance.now()<messageUntil)return;rdLastSpoken=cue.key;message(cue.label+' : '+cue.text,cue.remaining);}
function message(text,seconds=4){const spoken=String(text).match(/^(GAB-1|CAR-14|LE-0|ZOZ-0|OPÉRATEUR AEGIS|RADIO · [^:]+)\s*:\s*(.+)$/u);if(spoken){const who=spoken[1].startsWith('RADIO ·')?'radio':spoken[1]==='OPÉRATEUR AEGIS'?'radio-f':spoken[1];refugeVoice?.play({who,text:spoken[2]});}$('notice').textContent=text;$('notice').hidden=false;messageUntil=performance.now()+seconds*1000;vrMessage={text,until:messageUntil};}
let lastRefugeProgress=performance.now(),lastRefugePhase='';
const refugeBootTrace=createRefugeBootTrace();
function progress(value,text){
 const meter=$('loading').querySelector('progress'),label=$('loading').querySelector('p');
 const next=value===0?0:Math.max(meter.value,value);
 if(next!==meter.value||text!==lastRefugePhase){
  lastRefugeProgress=performance.now();lastRefugePhase=text;
  refugeBootTrace.mark(text);
  window.__pwDiag?.phase?.(text);
 }
 meter.value=next;label.textContent=text;
}
function saveCurrent(){
 if(!game)return;const fresh=readHideoutProfile(characterId);Object.assign(fresh,{owned:[...new Set([...fresh.owned,...game.ownedWeapons])],selectedWeapon:game.weaponIndex,missionWeapons:[...game.hideoutLoadout],armorLevel,health:game.player.hp,shield:game.player.shield||0,charges:game.charges});profile=fresh;saveHideoutProfile(characterId,profile);
}
const REFUGE_SKY_FALLBACK=new T.Color(0x9aaabe);
let refugeValleyView=null;
function refreshExteriorSky(){
 const seen=refugeSkyVisible(game?.player,view);
 if(seen&&applyValleySky(scene,refugeValleyView?.sky()))return;
 scene.background=seen?(art?.exteriorSky??REFUGE_SKY_FALLBACK):INTERIOR_BACKGROUND;
 if(scene.background!==INTERIOR_BACKGROUND)scene.backgroundRotation.y=.61;
}
const INTERIOR_BACKGROUND=new T.Color(0x10121d);
function environment(){
 scene.background=INTERIOR_BACKGROUND;
 if(compactAppleRefuge)return;
 const env=document.createElement('canvas');env.width=512;env.height=256;const e=env.getContext('2d');e.fillStyle='#243245';e.fillRect(0,0,512,256);e.fillStyle='#c2b6c7';e.fillRect(0,15,512,40);e.fillStyle='#b28b6e';e.fillRect(70,75,90,40);e.fillStyle='#89a7b6';e.fillRect(335,75,75,40);const tex=new T.CanvasTexture(env);tex.colorSpace=T.SRGBColorSpace;tex.mapping=T.EquirectangularReflectionMapping;scene.environment=tex;scene.environmentIntensity=.49;
}
async function boot(){
 try{
  progress(.02,'Initialisation du moteur graphique');
  const quality=savedQuality,requested=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:params.get('renderer')},quality,safeRefuge||params.get('renderer')==='webgl'||await immersiveRendererPreferred());
  const startup=refugeStartupPolicy(requested,{safe:safeRefuge,quality,preferCompatible:params.get('renderer')!=='webgpu'}),graphics=startup.render;stagedRefuge=startup.staged;refugeCivilTextureEdge=startup.civilTextureEdge;compactAppleRefuge=startup.compact;
  // Keep the diagnostic cheap on Apple WebKit. Reading nine pixels with
  // readPixels synchronously can drain the entire GPU queue. Draw counting
  // and explicit context-loss handling remain enabled.
  window.__pwDiag?.metrics?.(()=>refugeBootTrace.lines(renderer,{compact:compactAppleRefuge,ready,loading:art?.surfaces?.bootMaps?'Surfaces base : '+art.surfaces.bootMaps.images+' images / '+art.surfaces.bootMaps.views+' variantes':null}),{noReadback:startup.diagnosticNoReadback});
  if(compactAppleRefuge){
   let storage;try{storage=window.sessionStorage;}catch{}
   mobileBoot=beginRefugeMobileBoot(storage,characterId,{safe:safeRefuge});
   // Intentional exits and page-cache transitions are not interruptions.
   window.addEventListener('pagehide',()=>mobileBoot?.clear(),{once:true});
   if(mobileBoot.recover&&autoRefugeRecovery())return;
  }
  mobileRefuge=!!(graphics.phone||safeRefuge);refugeMacEconomy=!!graphics.economy;refugeMacUltra=!!graphics.hubUltra;
  const loadHeroTexture=stagedRefuge?createRefugeHeroTextureLoader(T,mobileRefuge?384:512):undefined;
  graphics.orthographicBudget=true;outfitPreviewWidth=startup.previewWidth;
  // La lumière cuite des pièces refaites passe par WebGL 2, comme aux chapitres 1, 2 et 18.
  const compatible=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:{...graphics,celRefuge:true,preferWebGL:graphics.preferWebGL||params.get('renderer')!=='webgpu'}});renderer=compatible.renderer;canvas=compatible.canvas;
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();stopRefugeRender('Le moteur graphique a été interrompu.');});
  renderer.onDeviceLost=()=>stopRefugeRender('Le moteur graphique a été interrompu.');
  renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(renderPixelRatio(graphics,devicePixelRatio,innerWidth,innerHeight));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
  const allowMaps=g=>(!g.phone||g.iosUltra)&&g.shadows&&!['low','performance'].includes(g.artQuality);let mapProfile=graphics;
  const localMaps=()=>!compactAppleRefuge&&localShadowMapsAllowed(mapProfile,savedQuality);
  renderer.pwLocalShadowBudget=true;let mapsAllowed=allowMaps(graphics),mapsWarmed=!stagedRefuge;renderer.shadowMap.enabled=mapsWarmed&&mapsAllowed&&shadowsEnabled();renderer.shadowMap.type=T.PCFShadowMap;
  scene=new T.Scene();scene.fog=new T.FogExp2(0x443b36,.0035);environment();
  const ambiance=new T.HemisphereLight(0xd1dde3,0x59483f,1.15);scene.add(ambiance);const sun=new T.DirectionalLight(0xffe1be,2.25);sun.position.set(...REFUGE_SUN_DIRECTION);sun.castShadow=renderer.shadowMap.enabled;sun.shadow.mapSize.setScalar(stagedRefuge?512:1024);Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:.5,far:56});sun.shadow.bias=-.0006;sun.shadow.intensity=.38;scene.add(sun,sun.target);
  let lastShadowScan=-Infinity;const shadowCadence=createRefugeShadowCadence({mobile:graphics.iosUltra});let managedShadows=!!graphics.hubUltra;
  syncRefugeShadows=(g,immersive=!!vr?.active)=>{
   if(g){mapProfile=g;mapsAllowed=allowMaps(g);managedShadows=refugeMacUltra=!!g.hubUltra;}
   sun.castShadow=renderer.shadowMap.enabled=!compactAppleRefuge&&(mapsWarmed||immersive)&&(mapsAllowed||localMaps())&&shadowsEnabled();
   const automatic=immersive;
   renderer.shadowMap.autoUpdate=sun.shadow.autoUpdate=automatic;
   shadowCadence.reset();
   if(sun.castShadow)renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate=true;
  };
  refreshRefugeShadowMaps=()=>{
   if(!mapsWarmed&&!safeRefuge&&firstFrameDone&&moving){mapsWarmed=true;syncRefugeShadows();}
   if(vr?.active||!sun.castShadow||renderer.frameBudget?.stats?.().shadowsSuppressed)return;
   const transfer=armorTransferBusy(),player=game?.player;
   // Move the existing shadow camera in 4 m steps. Keep the light direction
   // constant when going from the apartment to the garden or service deck.
   const local=player&&view!=='overview';
   const x=local?4*Math.round((view==='drone'?drone.position.x:player.x)/4):0,y=local?2*Math.round((view==='drone'?drone.position.y-1.6:player.elevation)/2):0,z=local?4*Math.round((view==='drone'?drone.position.z:player.z)/4):0;
   const key=[view,Number(civilMode),armorLevel,Number(transfer),x,y,z].join(':');
   const now=performance.now();
   if(now-lastShadowScan>1200){applyWorldShadows(scene);lastShadowScan=now;}
   if(shadowCadence.due(now,{key,moving:moving||transfer||!!training})){
    sun.target.position.set(x,y,z);sun.position.set(x+REFUGE_SUN_DIRECTION[0],y+REFUGE_SUN_DIRECTION[1],z+REFUGE_SUN_DIRECTION[2]);
    renderer.shadowMap.needsUpdate=sun.shadow.needsUpdate=true;
   }
  };
  const unwatchShadows=watchShadowMode(()=>{
   const {intensity,radius}=shadowAppearance();
   sun.shadow.intensity=intensity;sun.shadow.radius=radius;
   syncRefugeShadows();
  });
  window.addEventListener('pagehide',e=>{if(!e.persisted)unwatchShadows();});
  const lampes=[[ambiance,.42],[sun,.40]];for(const [color,x,z,intensity]of [[0xffb978,-7,-7,12],[0xaad9e4,7,-2,22]]){const light=new T.PointLight(color,intensity,18,2);light.position.set(x,3,z);scene.add(light);lampes.push([light,.28]);}
  if(lylu){
   portraitFill=new T.DirectionalLight(0xeaf0ff,1.8);
   portraitFill.name='Éclairage du portrait LYLU';
   portraitFill.visible=false;
   scene.add(portraitFill,portraitFill.target);
  }
  overview=new T.OrthographicCamera(-15,15,15,-15,.05,230);overview.position.set(37,34,96);overview.lookAt(0,-2.4,20);visit=new T.PerspectiveCamera(64,innerWidth/innerHeight,.05,180);drone=new T.PerspectiveCamera(58,innerWidth/innerHeight,.05,190);frameDrone();portrait=new T.PerspectiveCamera(40,innerWidth/innerHeight,.025,180);third=new T.PerspectiveCamera(64,innerWidth/innerHeight,.05,180);camera=overview;
  art=await loadHideoutArt(T,{renderer,webgpu:!!renderer.backend?.isWebGPUBackend,displayOutfits:false,deferExterior:true,deferShowcase:stagedRefuge,hero:characterId,onProgress:progress,macCompact:refugeMacEconomy||refugeMacUltra,iosUltra:!!graphics.iosUltra&&!compactAppleRefuge,compactBoot:compactAppleRefuge,recoveryBoot:safeRefuge,low:stagedRefuge||graphics.economy||graphics.artQuality==='low'});scene.add(art.root);if(art.exteriorSky)scene.backgroundRotation.y=.61;refugeValleyView=createRefugeValleyView(T,scene);
  progress(.89,'Chargement du laboratoire R&D');
  try{rdArt=await loadAegisRD(T,{renderer,low:stagedRefuge||graphics.economy||graphics.artQuality==='low',onProgress:({completed,total,phase})=>progress(.89,(phase==='N-07'?'Atelier nano N-07':'Laboratoire R&D')+' · '+completed+'/'+total)});}catch(error){console.warn('AEGIS R&D / accès fermé',error);}
  // Pièces refaites dans Blender. Si l'une ne se charge pas, l'ancienne reste en place.
  if(renderer.isWebGLRenderer&&params.get('decor')!=='ancien'){
   const zones=params.get('pieces')?.split(',');let faites=0,ressources=0;
   // Count real completed resources inside large baked rooms. A slow but
   // progressing room must not trip the startup watchdog after 90 seconds.
   decor=createPlanqueDecor(T,scene,{compact:mobileRefuge,renderer,economie:compactAppleRefuge&&safeRefuge,lampes,rdPortal:!!rdArt,rdC:!!rdArt?.cPortal,
    onAsset:({name,ok})=>{if(decor)progress(.90+.06*faites/decor.zones.length,'Pièces Blender du refuge · '+Math.min(faites+1,decor.zones.length)+'/'+decor.zones.length+' · '+(++ressources)+' ressources · '+name+(ok?'':' · indisponible'));},...(zones?{zones}:{})});
   // Trois pièces à la fois sur ordinateur, une seule sur téléphone : la mémoire reste basse pendant la préparation.
   const file=[...decor.zones],prendre=async()=>{for(let id;id=file.shift();){
    progress(.90+.06*faites/decor.zones.length,'Pièces Blender du refuge · '+(faites+1)+'/'+decor.zones.length+' · '+id);
    await decor.charger(id).catch(error=>console.warn('Planque / pièce conservée',id,error));faites++;
   }};
   await Promise.all(Array.from({length:mobileRefuge?1:3},prendre));
   progress(.96,'Assemblage des pièces et collisions');
   decor.remplacer(art.root);art.root.userData.residentBakedLounge=decor.pret('repos');await decor.voir().catch(error=>console.warn('Planque / visibilité',error));const refaites=decor.zones.filter(decor.pret);art.layout.colliders=art.layout.colliders.filter(c=>!planqueVide(refaites,c)).concat(planqueSolides(refaites));
  }
  if(rdArt){
   if(rdArt.nanoRoom)installRDNanoLayout(art.layout);
   if(rdArt.nanoLogisticsArt)art.layout.colliders.push(...rdArt.nanoLogisticsArt.staticColliders.map(c=>({...c})));
   rdArt.goeland?.install(art.layout);
   rdArt.chasse?.install(art.layout);
   rdArt.shaheenStation?.install(art.layout);
   if(rdArt.t01){
    installT01(art.layout);
    rdArt.t01.onComplete(result=>{
     if(immersionPanel?.id===T01_STATION.id)refreshImmersionPanel();
     if(vr?.active&&vrMenuId===T01_STATION.id)vrRefresh();
     if(game&&Math.hypot(game.player.x-T01_STATION.x,game.player.z-T01_STATION.z)<9)
      message('T-01 · '+result.hits+'/3 cibles atteintes · '+result.blocked+'/3 impacts interceptés.',4);
    });
   }
   art.layout.stations.push(...[...RD_AIRLOCK_STATIONS,...(rdArt.sas?[HANGAR_OUTER_ACCESS,...HANGAR_ACCESS.filter(s=>enginPresent(s.hangarVehicle))]:[])].map(s=>({...s})));
   if(!rdArt.sas)art.layout.colliders.push({id:'rd-sas-fallback',kind:'rd-wall',x:84.6,z:32.75,y:-4.6,hx:.28,hz:15,height:12,mantle:false});
   if(hangarRetour?.kind==='t01'&&rdArt.sas&&rdArt.t01)for(const id of ['gaby','cara'])if(rdArt.t01.snapshot()[id]!==hangarRetour[id])rdArt.t01.command(id);
   // Legacy geometry and missing baked zones are carved independently.
   viderPieces(T,art.root,rdArt.cPortal?[...RD_CUT_BOXES,RD_C_TUNNEL]:RD_CUT_BOXES);
   art.root.add(rdArt.root,rdArt.research.root);if(rdArt.cPortal){art.root.add(rdArt.cPortal);zoneC=createZoneC(T,{outer:rdArt.cPortal,renderer,tenues:art.habilleur,low:stagedRefuge||graphics.economy||graphics.phone,nav:()=>navigation,onStatus:message});if(zoneC){installZoneCLayout(art.layout);art.root.add(zoneC.root,zoneC.peopleRoot);}else art.layout.colliders.push({...RD_C_SOLID});}
   if(decor?.pret('cour'))art.layout.colliders=art.layout.colliders.filter(c=>!isRDCourFurnitureObstacle(c,!!rdArt.cPortal));scene.add(rdArt.lights);
   art.layout.colliders=art.layout.colliders.filter(c=>c.id!=='rd-access-infill'&&!isRDPortalObstacle(c));
  }else{
   // Failed download does not expose a path into the void or a station
   // which cannot be reached. Original baked wall stays in place.
   art.layout.stations=art.layout.stations.filter(s=>!s.id.startsWith('rd-'));
   art.layout.colliders.push({id:'rd-closed-loading',kind:'wall',x:26.85,z:32.75,y:-4.6,hx:.30,hz:2.66,height:3.88,mantle:false,traversalFloor:true});
  }
  // Non-blocking: the active map loads separately from refuge startup.
  const defaultMap=activeBriefingTarget()?.level||profile.lastChapter||1;
  void art.briefingDisplay?.select(defaultMap);
  art.layout.stations.push(posteEchelle={...ECHELLE.station});art.layout.colliders.push({...ECHELLE_SOLIDE});
  if(rdArt?.noxDiagnostic)installRDNoxStation(art.layout,noxStatus(profile).found);else installNoxTable(art.layout,noxStatus(profile).found);installZozDock(art.layout);art.layout.colliders.push(...cabineColliders());navigation=createHideoutNavigation(art.layout);if(zoneC)navigation=wrapZoneCNavigation(navigation,art.layout);art.setGabNavigation?.(navigation,{zoneC:!!zoneC,nanoEnabled:!!rdArt?.nanoRoom,nanoProcess:()=>({active:rdArt?.nanoRoom?.machine.active??false,mode:rdArt?.nanoRoom?.machine.mode??null}),interlockedDoors:()=>[...nanoInterlockedDoors(rdArt,zoneC),...(rdArt?.nanoRoom?[rdArt.nanoRoom.doorDescriptor()]:[])]});
  const lowImmersion=graphics.phone||graphics.economy||graphics.artQuality==='low';
  loungeMedia=createHideoutLoungeMedia(T,{low:lowImmersion});art.root.add(loungeMedia.root);
  apartmentMedia=createHideoutLoungeMedia(T,{low:lowImmersion,wall:APARTMENT_TV_WALL,variant:'apartment'});art.root.add(apartmentMedia.root);
  robotWorkshop=createHideoutRobotWorkshop(T,{scene:art.root,low:lowImmersion,deferRigs:stagedRefuge,idleDistance:refugeMacEconomy?6.5:11,location:workshopBenchPoint({x:8.93,y:.95,z:-1.24}),layout:art.layout,doorStates:art.doors,doorBodies:()=>art.doorColliders,openDoor:art.openDoor,onStatus:()=>{refreshImmersionPanel();vrRefresh();}});
  le0=createHideoutLE0(T,{scene:art.root,layout:art.layout,doors:art.doors,doorColliders:()=>art.doorColliders,openDoor:art.openDoor});
  chargeCables=createChargeCables(T,{scene:art.root,low:lowImmersion,leo:le0DockForLayout(art.layout)});
  {const st=noxStatus(profile),onAssembled=n=>{const fresh=readHideoutProfile(characterId);if(fresh.nox.shown<n){fresh.nox.shown=n;if(saveHideoutProfile(characterId,fresh))profile=fresh;}refreshImmersionPanel();};
   if(rdArt?.noxDiagnostic)noxBench=createRDNox(T,{scene:art.root,diagnostic:rdArt.noxDiagnostic,navigation,onAssembled,layout:art.layout,doorStates:art.doors,doorBodies:()=>[...art.doorColliders,...(rdArt?.nanoRoom?.colliders??[]),...(rdArt?.nanoLogisticsArt?.robotColliders??[])],openDoor:art.openDoor,airlock:rdArt.airlock,logisticsDoors:()=>rdArt?.nanoRoom?[rdArt.nanoRoom.doorDescriptor()]:[]});
   else if(st.found)noxBench=createNoxBench(T,{scene:art.root,low:lowImmersion,onAssembled});
   noxBench?.setStatus(st,{shown:st.shown,snap:true});}
  if(rdArt?.nanoRoom){rdArt.nanoRoom.configureLoading({logisticsRoot:rdArt.nanoLogisticsArt?.root,residentsReady:()=>art.nanoStaffVisualsReady?.()??true});}
  if(rdArt?.nanoRoom&&rdArt?.nanoLogisticsArt){let local=null;try{local=localStorage;}catch{}nanoLogistics=createNanoLogistics(T,rdArt.nanoLogisticsArt,{machine:rdArt.nanoRoom.machine,nox:noxBench?.logistics,storage:local});}
  if(art.layout.fitnessRuntimeRevision){
   const gymFrame=new T.Group(),m=ROOM_MOVES.gym;gymFrame.position.set(m.x,0,m.z);gymFrame.scale.z=m.sz;scene.add(gymFrame);
   const p=createFitnessProps(T,gymFrame,art.materials);
   fitnessProps={...p,update:(id,pose)=>p.update(id,pose&&Object.fromEntries(['left','right','pelvis'].map(key=>{
    const v=pose[key];return [key,new T.Vector3(v.x-m.x,v.y,(v.z-m.z)/m.sz)];
   })))};
  }
  if(art.layout.gymRevision){const gymLight=new T.PointLight(0xc4dfff,32,10,2);const q=apartmentPoint('gym',{x:7.65,z:7.65});gymLight.position.set(q.x,3.1,q.z);scene.add(gymLight);lampes.push([gymLight,.3]);}
   nanoChambers=createHideoutNanoChambers(T,{scene,locations:art.layout.showcase.outfits,singleRig:stagedRefuge,loadHeroTexture,low:graphics.phone||graphics.economy,onStatus:()=>{nanoUI?.refresh();vrRefresh();}});
  returnStation=outfitReturnStation(art.layout,characterId);
  const traversal=createRefugeTraversal(art.layout),level=(cycleOn()?nextCycleTarget()?.level:null)||nextHideoutChapter(profile)||profile.lastChapter;
  game=new ArenaGame([...art.layout.colliders,...art.doorColliders,...(rdArt?.airlock.colliders??[]),...(rdArt?.hangar.colliders??[]),...(rdArt?.nanoRoom?.colliders??[]),...(rdArt?.nanoLogisticsArt?.colliders??[]),...(zoneC?.airlock.colliders??[]),...(noxBench?.collider?[noxBench.collider]:[])],Math.random,traversal,characterId);refugeSpatial=installRefugeSpatialBudget(game,()=>art.layout.colliders);game.playerCeiling=createSceneCeilingProbe(T,scene);game.configureWeaponAccess({mode:'campaign',level});game.inHideout=true;game.meleeBare=true;game.meleeDummies=[{id:'sac-de-la-salle',dummy:true,...bagPlace(),elevation:0,radius:.3,aimHeight:1.3}];refugeShadowCoverage=createSoftShadowCoverage(T,scene,{compact:stagedRefuge||graphics.economy});game.grappleEnabled=false;game.enableArmorShield();game.nextWave=Infinity;game.toSpawn=0;game.invulnerable=Infinity;game.nano.placed=true;game.nano.plans=[];game.wave=1;
  zoz=createCourtyardSphere(T,{scene:art.root,game,layout:art.layout,residents:AEGIS_EXTRA_SEATS,doorStates:art.doors,doorBodies:()=>art.doorColliders,openDoor:art.openDoor,notice:message});
  for(const i of profile.owned)if(game.isWeaponAvailable(i)&&game.nanoWeaponAllowed(i))game.ownedWeapons.add(i);
  if(profile.selectedWeapon!==null&&game.ownedWeapons.has(profile.selectedWeapon)&&game.isWeaponAvailable(profile.selectedWeapon)&&game.nanoWeaponAllowed(profile.selectedWeapon))game.weaponIndex=profile.selectedWeapon;
  // Nothing on the back by default: a long gun is packed only when the player takes one at the armory.
  const preferred=profile.missionWeapons;
  game.hideoutLoadout=missionWeaponSlots(characterId,preferred,i=>armoryWeaponAvailable(game,i));
  if(!game.hideoutLoadout.includes(game.weaponIndex))game.weaponIndex=game.hideoutLoadout[0];
  game.player.carriedWeapons=game.hideoutLoadout;
  art.workshop.select('laser','standard',game.nano.profile.balance);
  const fromRange=params.get('entrance')==='range',fromSurface=arriveeSurface(params),fromMission=fromSurface||isMissionRefugeArrival(params,profile)||params.get('entrance')==='mission-cycle';
  initMissionCycle();
  if(cycleOn()&&cycleState?.suit&&cycleState.suit!==game.nano.profile.equippedSuit&&cycleState.suit<=game.nano.profile.suitStage)equipNanoSuit(game,cycleState.suit);
  armorLevel=game.nano.profile.equippedSuit;
  if(cycleOn()&&Number.isInteger(cycleState?.weapon)&&armoryWeaponAvailable(game,cycleState.weapon)){
   game.hideoutLoadout=missionWeaponSlots(characterId,[cycleState.weapon]);game.player.carriedWeapons=game.hideoutLoadout;game.weaponIndex=cycleState.weapon;
  }
  const hangarArrived=!!(hangarRetour&&rdArt?.sas&&!fromMission);
  const versB03=params.get('entrance')==='b03'&&rdArt?.chasse&&!fromMission;
  const hangarSpot=hangarArrived?hangarArrival(hangarRetour):versB03?{...rdPoint(-16,65.35),yaw:-Math.PI+.21}:null;
  const reprise=lireReprise(sessionStorage,characterId),repriseLibre=reprise&&navigation.free(reprise.x,reprise.z,reprise.elevation)?reprise:null;
  const spawn=repriseLibre??(hangarSpot&&navigation.free(hangarSpot.x,hangarSpot.z,hangarSpot.elevation??hangarSpot.y)?hangarSpot:hangarArrived?hangarArrival({...hangarRetour,returned:false}):isShaheenReturn(params)&&rdArt?.shaheenStation&&!fromMission?SHAHEEN_ARRIVEE:params.get('entrance')==='rd'&&rdArt?.t01&&!fromMission?T01_ARRIVEE:fromMission?REFUGE_MISSION_ARRIVAL:fromRange?REFUGE_ARRIVAL:art.layout.spawn);cameraYaw=spawn.yaw||0;Object.assign(game.player,{x:spawn.x,z:spawn.z,yaw:cameraYaw,elevation:spawn.elevation||0,hp:profile.health,shield:Math.min(game.shieldCapacity,profile.shield)});game.charges=profile.charges;
  nanoFx=createNanoForgeFX(T,{scene,camera:overview,getWeapon:()=>rig?.model.gun});
  resize(graphics);bindWorld();alerteLampes=lampes;lancerAlerte();
  if(!alerte){condamnerEchelle(T,scene);if(posteEchelle)Object.assign(posteEchelle,{name:'Accès au toit',action:'Accès condamné'});}
  const t01Return=params.get('entrance')==='rd'&&params.has('suit'),t01SameSuit=params.get('suit')===String(armorLevel);
  const shaheenWorn=shaheenReturnWorn(params,armorLevel,cycleOn(),cycleState);
  const wornAtEntry=reprise?!reprise.civil:hangarArrived?hangarWorn(hangarRetour,armorLevel,cycleOn(),cycleState):shaheenWorn??(cycleOn()?cycleState?.suit!=null:fromMission||(t01Return&&t01SameSuit));
  if(!compactAppleRefuge){
   progress(.9,'Chargement de '+characterId.toUpperCase());
   await loadHero();
   if(wornAtEntry)await equipArrivalArmor();
  }else{
   // In FPS the world is playable without either full character model.
   // Preserve the choice to retrieve the mission armor when switching to 3P.
   arrivalArmorPending=wornAtEntry;setCivilMode(!wornAtEntry);
   $('civil-outfit').hidden=false;$('civil-outfit').disabled=false;
  }
  applyFitnessProfile();setView(versB03&&params.get('drone')==='1'?'drone':startup.startInFirstPerson?'visit':fromMission&&!fromSurface?'third':params.get('drone')==='1'?'drone':params.get('view')==='overview'?'overview':readPreferredView()==='third'?'third':'visit');
  updatePlayerCamera();refreshExteriorSky();progress(.97,'Premier affichage du refuge…');
  // Le nombre de lampes ne change plus d'une pièce à l'autre : chaque changement faisait recompiler toutes les matières (un gel à chaque seuil).
  if(decor){refugeLampes=createLightBudget(T,scene,{point:12,spot:2,ignorer:[decor.root]});refugeLampes.tenir();}
  // Apple WebKit and safe recovery: bind Cel material hooks without uploading
  // every invisible room, second cave, and character to the GPU before play.
  // Normal visibility culling uploads only the scene actually in the camera.
  // Other profiles keep the original eager warm-up.
  if(decor&&mobileRefuge)try{
   renderer.pwCelRenderer?.prepareMaterials?.(scene);
   if(startup.eagerGpuWarmup){
    const etape=(n,k)=>progress(.97,'Préparation du refuge · '+Math.round(n/k*100)+' %');
    await decor.prechauffer({camera:visit,etape});await decor.prechaufferVivant({camera:visit});
   }

  }catch(error){console.warn('Planque / préparation',error);}
  await renderRefuge();if(renderStopped)return;
  // The actual first frame has applied the room's visibility mask. Warm that
  // same view's optional display target shader variants before accepting touch input.
  if(startup.eagerGpuWarmup&&mobileRefuge&&renderer.pwCelRenderer?.stats().directAvailable&&!renderer.pwCelRenderer.stats().enabled){
   progress(.985,'Préparation du rendu Cel Shading…');await renderer.pwCelRenderer.warmScene(scene,camera);
  }
  firstFrameDone=true;ready=true;progress(1,'Refuge prêt');if(hangarArrived){consumeHangarTrip(sessionStorage,hangarRetour);hangarReveal?.();}if(fromSurface)confirmerArriveeVallee(params,characterId,localStorage);if(alerte)message('Mara Voss — ORDRE est dans la vallée ! Monte au poste de défense, l’échelle est au bout de la rue des Passerelles.',9);mobileBoot?.ready();$('retry').hidden=true;$('loading').hidden=true;
  if(stagedRefuge&&!compactAppleRefuge)setTimeout(()=>{if(!renderStopped&&!leaving)void art.startShowcase();},850);
  setupVR(graphics);renderer.setAnimationLoop(frame);setScreenMusic('menu',1,undefined,{mode:'planque'});message(versB03&&!hangarArrived&&!reprise?'B03 · Approche-toi de la verrière pour piloter le Shaheen C.':fromSurface?'La planque. Tony t’attend au forum AEGIS. Ici, la porte de départ mène aux missions et à la vallée.':fromMission?(arrivalArmorPending?'Retour au sas AEGIS. La tenue se chargera en passant en 3P.':civilMode?'Retour au sas AEGIS. Tu peux récupérer ta tenue au vestiaire.':'Sas AEGIS. Tu peux rejoindre le vestiaire, l’armurerie ou l’atelier.'):fromRange?'Retour au refuge AEGIS.':'La porte de l’appartement ouvre sur le refuge AEGIS.',6);
  if(!stagedRefuge&&civilMode&&rig)void nanoChambers.store(characterId,armorLevel).catch(error=>console.warn('Capsule '+characterId,error));
 }catch(error){console.error('La Planque',error);stopRefugeRender(error?.message||'Le refuge n’a pas pu s’ouvrir.');}
}
// Select the workshop chair and the active hero’s bed in the dormitory.
function civilSpots(){
 const station=id=>art.layout.stations.find(s=>s.id===id)||{x:0,z:0};
 // The nearest piece to its station: the dormitory has two beds, LYLU uses the one by the rest station.
 const find=(kind,id)=>{const st=station(id);return art.layout.colliders.filter(c=>c.kind===kind).sort((a,b)=>Math.hypot(a.x-st.x,a.z-st.z)-Math.hypot(b.x-st.x,b.z-st.z))[0];},chair=find('siège d’atelier','workshop'),bed=art.layout.colliders.find(c=>c.kind==='Dortoir'&&c.hero===characterId)||find('Dortoir','rest'),spots={};
 spots['gab-sofa']=GAB_PLAYER_SOFA;
 if(chair)spots.workshop={kind:'sit',x:chair.x,y:chair.y,z:chair.z,yaw:chair.yaw??0};
 if(bed)spots.rest={kind:'lie',x:bed.x,y:(bed.y||0)+bed.height+.11,z:bed.z+bed.hz-.22,yaw:0};
 return spots;
}
let wornArrivalPending=null;
function equipArrivalArmor(){
 if(wornArrivalPending)return wornArrivalPending;
 arrivalArmorPending=false;
 wornArrivalPending=(async()=>{
  if(stagedRefuge)try{
   const tier=NANO_ARMOR_TIERS.find(t=>t.gameLevel===armorLevel);
   if(tier)rig=await nanoChambers.arriveWorn(characterId,tier.tier);
  }catch(error){console.warn('Planque / tenue au retour de mission',error);}
  if(!rig||renderStopped||leaving){if(!rig&&!civilMode)arrivalArmorPending=true;return false;}
  rig.model.setWeapon(game.weaponIndex);
  rig.model.root.position.set(game.player.x,game.player.elevation,game.player.z);
  rig.model.root.rotation.y=game.player.yaw;
  civil?.setMotionSource(rig.model);setCivilMode(false);
  return true;
 })().finally(()=>{wornArrivalPending=null;});
 return wornArrivalPending;
}
async function loadHero({soft=false}={}){
 if(civil)return true;
 if(civilPending)return civilPending;
 civilLoading=true;
 civilPending=(async()=>{
  try{
   const next=await createCivilHero(scene,{characterId,maxTextureEdge:refugeCivilTextureEdge});
   if(renderStopped||leaving){next.dispose();return false;}
   civil=next;civil.setSpots(civilSpots());
   if(!stagedRefuge)await ensurePlayerRig();
   if(!compactAppleRefuge)setCivilMode(true);else{applyFitnessProfile();visibleHero();}
   $('civil-outfit').hidden=!rig&&!stagedRefuge;
   $('civil-outfit').disabled=(!rig&&!stagedRefuge)||!civil;
   $('civil-portrait').hidden=!civil;$('civil-portrait').disabled=!civil||!civilMode;
   return true;
  }catch(error){
   if(!soft)throw new Error('Tenue civile de '+characterId.toUpperCase()+' indisponible · '+(error?.message||error),{cause:error});
   console.warn('Planque / personnage facultatif',error);return false;
  }finally{civilLoading=false;civilPending=null;}
 })();
 return civilPending;
}
function ensurePlayerRig(){
 if(rig)return Promise.resolve(true);
 if(playerRigPending)return playerRigPending;
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.65,metalness:.4}),glow=c=>new T.MeshBasicMaterial({color:c});
 playerRigPending=(async()=>{
  try{
   const next=await installPinkWarsSoldier(T,scene,characterId,{monster:mat(0x394653),monsterFace:mat(0x09121d),cyan:glow(0x6dcfff),rose:glow(0xff639f),violet:glow(0x9d72ff),pale:glow(0xd8efff)});
   if(renderStopped||leaving){next.dispose();return false;}
   rig=next;rig.model.shadowUnit?.helmet?.setPonytail?.(false);// planque : pas de queue de cheval sur la tenue 6
   rig.model.setWeapon(game.weaponIndex);rig.model.setLevel(armorLevel);
   civil?.setMotionSource(rig.model);visibleHero();return true;
  }catch(error){console.warn('Armure indisponible pour '+characterId,error);return false;}
  finally{playerRigPending=null;nanoUI?.refresh();vrRefresh();}
 })();
 return playerRigPending;
}
function resize(graphics){if(!renderer)return;graphics=refugeStartupPolicy(graphics,{safe:safeRefuge,quality:savedQuality,preferCompatible:params.get('renderer')!=='webgpu'}).render;graphics={...graphics,orthographicBudget:true};renderer.frameBudget?.configure(graphics);syncRefugeShadows(graphics);const aspect=innerWidth/innerHeight,span=Math.max(53,88/aspect);overview.left=-span*aspect/2;overview.right=span*aspect/2;overview.top=span/2;overview.bottom=-span/2;overview.updateProjectionMatrix();for(const viewCamera of [visit,portrait,third,drone]){viewCamera.aspect=aspect;viewCamera.updateProjectionMatrix();}renderer.setPixelRatio(renderPixelRatio(graphics,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight);}
function navigate(point,station=null){
 if(station?.rdDoor)station=null;
 if(!ready||opened||paused||leaving||refugeMenuOpen())return;if(training)stopTraining();const route=navigation.path(game.player,point);if(!route){message('Le passage est occupé. Approche par l’allée centrale.');return;}
 if(view==='drone'||view==='portrait')setView(lastPlayView);
 path=route;destination=station;if(station)message('En route vers '+station.name+'.',5);for(const b of document.querySelectorAll('[data-station]'))b.setAttribute('aria-current',String(b.dataset.station===station?.id));
 if(station&&navigation.inRoom(game.player,station.room)&&Math.hypot(game.player.x-station.x,game.player.z-station.z)<station.radius){path=[];destination=null;openStation(station.id);}
}
function requestOutfitReturn(){
 if(!canReturnArmor())return;
 setRefugeMenu(false);
 if(opened)closePanel();
 if(nearbyReturnStation()){clearMotion();void returnArmor();}
 else if(returnStation)navigate(returnStation,returnStation);
}
function chooseStation(id){const station=art?.layout.stations.find(s=>s.id===id)||fitnessStations().find(s=>s.id===id);if(station)navigate(station,(station.rdDoor||station.zcDoor||station.hangarVehicle)?null:station);}
function element(tag,text,cls=''){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function primary(text,action){const b=element('button',text,'hub-primary');b.type='button';b.onclick=action;return b;}
// Ouverture du terminal : l’arme portée par défaut ; l’établi touché (ou l’armurerie) choisit la famille et la pièce
// (viseur, laser, canon, chargeur, tenue, AURORA).
function terminalStart(family){
 if(family==='blade')return{family:'forge'};
 if(family==='suit')return{family:'suits',item:'tenue-'+game.nano.profile.equippedSuit};
 const weapon=terminalItems('weapons').find(i=>i.model.index===game.weaponIndex&&game.ownedWeapons.has(i.model.index));
 const part={optic:'visee',laser:'laser',barrel:'canon',magazine:'chargeur'}[family];
 return{family:'weapons',item:weapon?.id||null,part:weapon?.parts.some(p=>p.id===part)?part:null};
}
function closePanel(){if(healing)return;researchView.reset();clearSuitService();immersionPanel=null;civil?.playFitness(null);outfitPreview=null;nanoUI=null;opened=null;openedStation=null;keys.clear();touch.x=touch.z=0;$('panel').close();$('panel').classList.remove('workshop-panel','armory-carousel-panel','refuge-mission-panel');document.body.classList.remove('panel-open');nanoPanel?.dispose();nanoPanel=null;visibleHero();}
function stowLongGun(){
 const packed=game?.hideoutLoadout?.find(isDorsalWeapon);
 if(packed==null||!chooseDorsalWeapon(null))return false;
 message(WEAPONS[packed].name+' reposé à l’armurerie. Rien dans le dos.');refreshRefugeHud();vrRefresh();return true;
}
function chooseDorsalWeapon(index){
 if(cycleOn()&&index!==null&&cycleBlockedTaking()){message('Dépose d’abord toutes les armes de la mission précédente.',6);return false;}
 if(index===null){
  // Leave the long gun at the armory: the pistol alone, nothing on the back.
  if(game.hideoutLoadout.length<2)return false;
  const slots=missionWeaponSlots(characterId,[]);
  game.hideoutLoadout=slots;game.player.carriedWeapons=slots;
  if(!game.selectWeapon(slots[0]))game.weaponIndex=slots[0];
  saveCurrent();
  return true;
 }
 if(!isDorsalWeapon(index)||!armoryWeaponAvailable(game,index))return false;
 if(game.hideoutLoadout[1]===index){return cycleOn()?changeCycle('weapon',index):false;}
 const slots=missionWeaponSlots(characterId,[index]);
 game.hideoutLoadout=slots;game.player.carriedWeapons=slots;
 game.selectWeapon(index);
 saveCurrent();changeCycle('weapon',index);
 return true;
}
let suitService=null,suitServiceRefresh=null;
function clearSuitService(){
 suitService=null;suitServiceRefresh=null;
 nanoChambers?.setServiceSignal(characterId,'idle');
}
function suitServiceTarget(){
 return {id:characterId+':'+armorLevel,civil:civilMode,level:armorLevel,cell:nanoChambers.phase(characterId),
  shield:game.player.shield,capacity:game.shieldCapacity};
}
function mountSuitService(content,station){
 const box=element('section','','hub-suit-service');box.dataset.suitService='';
 const label=element('h2','Entretien du bouclier');
 const note=element('p');note.setAttribute('role','status');
 const meter=element('progress');meter.max=1;meter.hidden=true;meter.setAttribute('aria-label','Contrôle du circuit');
 const controls=element('div','','hub-suit-service-actions');
 const connect=primary('Brancher le banc',()=>{
  if(suitService.connect(suitServiceTarget()))sound('switch');
 });
 const run=primary('Relancer le circuit',()=>{
  if(suitService.run(suitServiceTarget()))sound('console');
 });
 const cancel=primary('Débrancher',()=>{suitService.reset();sound('switch');});
 connect.dataset.suitConnect='';run.dataset.suitRun='';cancel.dataset.suitCancel='';
 controls.append(connect,run,cancel);box.append(label,note,meter,controls);content.append(box);
 const sound=kind=>playWorldControl(refugeContext,{...station,id:'aegis-suit-service',kind},{player:game.player,yaw:cameraYaw,blocked:(a,b)=>game.blocked(a,b),destination:refugeReverb?.input});
 let displayKey='';
 suitServiceRefresh=()=>{
  const {phase,progress}=suitService.snapshot(),target=suitServiceTarget(),why=suitServiceAvailability(target);
  const key=[phase,Math.round(progress*100),why,Math.ceil(target.shield),target.capacity].join(':');
  if(displayKey===key)return;displayKey=key;
  const text=phase==='done'?'Circuit opérationnel. Le bouclier est plein et la remise en service est sauvegardée.':
   phase==='failed'?'Sauvegarde impossible. Le bouclier n’a pas changé. Tu peux réessayer.':
   phase==='running'?'Test sous charge. Attends la fin du cycle.':
   phase==='connected'?'Banc connecté. Relance le circuit quand tu es prêt.':
   why==='wearing'?'Dépose la tenue dans son cylindre pour accéder au circuit.':
   why==='cylinder'?'Le banc attend que ta tenue soit en place et le cylindre refermé.':
   why==='no-shield'?'Cette tenue n’a pas de circuit de bouclier.':
   why==='full'?'Bouclier opérationnel. Aucun entretien nécessaire.':
   Math.ceil(target.shield)+' / '+target.capacity+' points de bouclier. Branche le banc pour intervenir.';
  if(note.textContent!==text)note.textContent=text;
  meter.hidden=phase!=='running';meter.value=progress;
  connect.hidden=!['idle','failed'].includes(phase)||why!=='available';
  run.hidden=phase!=='connected';cancel.hidden=!['connected','running'].includes(phase);
 };
 suitService=createRefugeSuitService({
  onChange:state=>{
   nanoChambers.setServiceSignal(characterId,state.phase);
   suitServiceRefresh();nanoUI?.refresh();
   if(state.phase==='done')sound('switch');
  },
  commit:()=>{
   if(!serviceRefugeSuitShield(game))return false;
   profile=readHideoutProfile(characterId);return true;
  }
 });
 suitServiceRefresh();
}
function noxStatusLine(st){
 const fmt=n=>n.toLocaleString('fr-FR'),head='Étape '+st.stage+'/'+NOX_STAGES+' · réserve '+fmt(st.reserve)+' / '+fmt(NOX_TARGET)+' NP';
 if(st.repaired)return head+' · réparé, en service.';
 const next=st.nextStep?.label?' Prochaine : '+st.nextStep.label.toLowerCase()+'.':'';
 if(st.blocked==='mission')return head+'.'+next+' Il faut terminer la mission '+String(st.nextChapter).padStart(2,'0')+'.';
 if(st.blocked==='nano')return head+'.'+next+' Il manque '+fmt(st.need)+' NP dans sa réserve.';
 if(st.blocked==='both')return head+'.'+next+' Mission '+String(st.nextChapter??18).padStart(2,'0')+' à terminer, et '+fmt(st.need)+' NP à verser.';
 return head+'.';
}
function noxDeposit(amount){
 if(!game)return;
 const fresh=readHideoutProfile(characterId),before=noxStatus(fresh),balance=game.nano.profile.balance,pay=planNoxDeposit(fresh,balance,amount);
 if(!before.found)return;
 if(before.reserve>=NOX_TARGET){noxTalk.waiting(before.phase);}
 else if(pay<=0){noxTalk.broke();}
 else{
  game.nano.profile.balance-=pay;
  if(!saveNanoProfile(game)){game.nano.profile.balance+=pay;message('Sauvegarde des nano indisponible : rien n’a été versé.',5);refreshImmersionPanel();return;}
  applyNoxDeposit(fresh,pay);
  if(!saveHideoutProfile(characterId,fresh)){game.nano.profile.balance+=pay;saveNanoProfile(game);message('Sauvegarde de la planque indisponible : rien n’a été versé.',5);refreshImmersionPanel();return;}
  profile=fresh;const st=noxStatus(profile);noxTalk.thanks(st.phase);noxBench?.setStatus(st);noxBench?.speak(3.2,clock);
  $('nanites').textContent=game.nano.profile.balance+' NP';message(pay.toLocaleString('fr-FR')+' NP versés à NOX.',3.5);
 }
 refreshImmersionPanel();
}
function noxPanelModel(){
 const st=noxStatus(profile),bal=game?.nano?.profile?.balance??0,full=st.reserve>=NOX_TARGET;
 const topics=noxTalk.topics.map(t=>({id:'nox-'+t.id,label:t.label,sub:t.sub,onSelect:()=>{noxTalk.ask(t.id,st.phase);noxBench?.speak(3.6,clock);refreshImmersionPanel();}}));
 const gifts=full?[]:[...NOX_DEPOSITS.map(v=>({id:'nox-give-'+v,label:'Verser '+v.toLocaleString('fr-FR')+' NP',sub:bal<1?'Réserve personnelle vide':'Tes nano : '+bal.toLocaleString('fr-FR')+' NP',onSelect:()=>noxDeposit(v)})),
  {id:'nox-give-all',label:'Tout verser',sub:'Jusqu’à '+Math.min(bal,NOX_TARGET-st.reserve).toLocaleString('fr-FR')+' NP',onSelect:()=>noxDeposit(NOX_TARGET)}];
 const past={id:'nox-past',label:'D’où tu viens ?',sub:'Ses souvenirs récupérés',onSelect:()=>{const all=noxMemoryAt(99,st.stage,characterId);noxMem=all?all.index:0;speakNox(noxMemoryAt(noxMem,st.stage,characterId)?.memory?.text);noxBench?.speak(3.6,clock);refreshImmersionPanel();}};
 const dossier=researchView.model();if(dossier)return dossier;
 const mem=noxMem>=0?noxMemoryAt(noxMem,st.stage,characterId):null;
 if(mem){
  const m=mem.memory,go=d=>()=>{noxMem=Math.max(0,Math.min(mem.total-1,mem.index+d));speakNox(noxMemoryAt(noxMem,st.stage,characterId)?.memory?.text);noxBench?.speak(3.6,clock);refreshImmersionPanel();};
  const nav=[...(mem.index>0?[{id:'nox-mem-prev',label:'◀ Souvenir précédent',sub:(mem.index)+' / '+mem.total,onSelect:go(-1)}]:[]),...(mem.index<mem.total-1?[{id:'nox-mem-next',label:'Souvenir suivant ▶',sub:(mem.index+2)+' / '+mem.total,onSelect:go(1)}]:[]),{id:'nox-mem-close',label:'Revenir à NOX',sub:'Fermer le dossier',onSelect:()=>{noxMem=-1;stopNoxVoice();refreshImmersionPanel();}}];
  return {title:'NOX-1',kicker:'DOSSIER NX-1 · '+m.stamp,body:['« '+m.text+' »','SOUVENIR '+(mem.index+1)+' / '+mem.total+' · '+m.title.toUpperCase()],buttons:[...nav,...gifts]};
 }
 const lab={id:'nox-lab',label:'Lancer le laboratoire',sub:'Dix épreuves : il réapprend chaque mouvement',onSelect:enterNoxLab};
 return {title:'NOX-1',kicker:rdArt?.noxDiagnostic?'AEGIS · ZONE B · DIAGNOSTIC DE NOX':'AEGIS · ATELIER NANO · ÉTABLI DE NOX',body:[noxTalk.current.text,noxStatusLine(st)],buttons:[lab,past,...researchView.entryButtons(),...topics,...gifts]};
}
let fractureTV=null,lastFractureScore=null;
let salonStereo=null,salonControls=false,salonDucked=false,salonMessage='';
function updateSalonStereo(p,yaw,active){
 if(!salonStereo)return;
 const audible=salonStereo.tick(p,yaw,active&&inSalonApartment(p));
 if(audible!==salonDucked){
  salonDucked=audible;
  if(!paused&&!fractureTV?.active)setScreenMusic(audible?'homepods':'menu',1,undefined,{mode:'planque'});
 }
}
function selectSalonTrack(index){
 unlockRefugeAudio();
 if(!refugeContext){salonMessage='Active le son dans les réglages de la Planque.';refreshImmersionPanel();return;}
 try{
  salonStereo??=createSalonStereo(refugeContext,{onChange:()=>refreshImmersionPanel()});
  salonMessage='';
  if(index===null)salonStereo.playRandom();else salonStereo.select(index);
  updateSalonStereo(game.player,cameraYaw,true);
 }catch{salonMessage='La paire stéréo est indisponible sur ce navigateur.';refreshImmersionPanel();}
}
function nearbySalonSpeaker(yaw=cameraYaw,channel=null){
 const p=game?.player;
 if(!p||!art)return null;
 const q=salonSpeakerTarget(p,yaw,channel,q=>salonSpeakerLineBlocked(p,q,game.obstacles||art.layout.colliders,segmentBox));if(!q)return null;
 const playing=salonStereo?.snapshot().wanted;
 return {id:'salon-homepod-'+q.channel,salonSpeaker:true,name:'HomePod du salon',
  x:q.x,y:q.y,z:q.z,channel:q.channel,room:'salon',action:playing?'Éteindre la musique':'Allumer la musique'};
}
function toggleSalonSpeaker(){
 if(salonStereo?.snapshot().wanted){
  salonStereo.stop();updateSalonStereo(game.player,cameraYaw,true);message('Musique du salon éteinte.');return;
 }
 selectSalonTrack(null);
 if(salonStereo?.snapshot().wanted)message('HomePod · '+SALON_TRACKS[salonStereo.snapshot().selected].title);
 else if(salonMessage)message(salonMessage);
}
function salonMusicModel(){
 const state=salonStereo?.snapshot();
 const title=state?.wanted?SALON_TRACKS[state.selected]?.title:null;
 return {title:'Musique du salon',kicker:'AEGIS · HOMEPOD STÉRÉO',
  body:[salonMessage||(state?.error?'Lecture interrompue. Réessaie en choisissant un morceau.':title?'Lecture : '+title+'.':'Choisis une piste. Les deux enceintes du salon jouent en stéréo.')],
  buttons:[
   {id:'salon-shuffle',label:'Lancer la lecture aléatoire',onSelect:()=>selectSalonTrack(null)},
   {id:'tv-music-back',label:'Retour à la télé',onSelect:()=>{salonControls=false;refreshImmersionPanel();}},
   ...SALON_TRACKS.map((t,i)=>({id:'salon-track-'+i,label:t.title,active:state?.wanted&&state.selected===i,onSelect:()=>selectSalonTrack(i)})),
   {id:'salon-music-stop',label:'Arrêter la musique',disabled:!state?.wanted,onSelect:()=>{salonStereo?.stop();updateSalonStereo(game.player,cameraYaw,true);}}
  ]};
}

function playFracture(){
 if(vr?.active||!['lounge-tv','apartment-tv'].includes(openedStation))return;
 fractureTV??=mountFractureTV({hero:characterId,
  onOpen(){document.body.classList.add('fracture-active');clearMotion();heroAudio.stop();document.exitPointerLock?.();setScreenMusic('arcade');updateRefugeAudio(0,false,cameraYaw,false);},
  onClose(){document.body.classList.remove('fracture-active');clearMotion();previous=0;setScreenMusic('menu',1,undefined,{mode:'planque'});refreshImmersionPanel();},
  onScore(score){lastFractureScore=score;}
 });
 fractureTV.open({cartridge:openedStation==='apartment-tv'?'v2':'original'});
}
let gabSeated=false,gabSeatBlend=0,gabSeatToken=0,gabLookAnchor=0,gabIdleAnchor=null;
const gabDialogue=createGabDialogue({
 request:(player,speak)=>art.gab?.request('discussion',{player:{x:player.x,z:player.z,elevation:player.elevation,yaw:cameraYaw},onStart:speak}),
 cancel:()=>art?.gab?.cancelRequest('discussion'),
 notify:line=>message('GAB-1 : '+line,9)
});
function standFromGabSofa(){gabSeated=false;gabSeatToken++;art?.gab?.reserveSofa(false);}
function gabBySofa(){const p=game?.player;return p&&Math.abs(p.elevation||0)<.17&&
 Math.hypot(p.x-GAB_SOFA_ACCESS.x,p.z-GAB_SOFA_ACCESS.z)<1.17;}
function gabPlayerPlaceFree(){
 const g=art?.gab?.stats();
 return !g?.sitting||Math.hypot(g.x-GAB_PLAYER_SOFA.x,g.z-GAB_PLAYER_SOFA.z)>.57;
}
function sitByGab(){
 if(!gabBySofa()||!gabPlayerPlaceFree()||!civilMode||!civil&&view!=='visit'||vr?.active||!game.player.grounded)return false;
 clearMotion();gabSeated=true;art?.gab?.reserveSofa(true);cameraYaw=-Math.PI/2;cameraPitch=-.08;
 return true;
}
function closeGabTalk(){if(vr?.active)closeVRMenu();else closePanel();}
function gabApproachTarget(yaw=cameraYaw){
 const g=art?.gab?.stats();if(!game||!g)return null;
 return gabTalkTarget(game.player,g,yaw,(a,b)=>game.blocked(a,b));
}
function gabSeatTarget(yaw=cameraYaw){
 if(gabSeated)return {id:'gab-sofa-stand',gabSeat:true,action:'Se lever'};
 if(!gabBySofa()||!gabPlayerPlaceFree()||!civilMode||!civil&&view!=='visit'||vr?.active)return null;
 if(Math.sin(yaw)<.29)return null;
 return {id:'gab-sofa-sit',gabSeat:true,action:'S’asseoir sur le canapé'};
}
function runGabSeat(name){
 const token=++gabSeatToken;
 const ok=art.gab?.request(name,{onStart:()=>{
  if(name==='ensemble'&&gabSeatToken===token&&!paused&&!opened&&!leaving)sitByGab();
 }});
 if(!ok){message('GAB-1 : attends un instant, le passage n’est pas libre.',5);return;}
 closeGabTalk();message(name==='ensemble'?'GAB-1 : je me mets juste à côté.':'GAB-1 : je te laisse la place.',4);
}
function runGabRepair(offer){
 const start=queueGabMaintenance({
  offer:{...offer,read:()=>equipmentRepairOffer(game,characterId)},
  run:opts=>art.gab?.request('réparation',{...opts,bench:WORKSHOP_APPROACH}),
  valid:()=>ready&&!leaving&&!renderStopped,
  pulse:()=>{art.workshop.pulse();message('GAB-1 : j’ai commencé à l’établi.',4);},
  repair:()=>repairAllEquipment(game,characterId),
  report:r=>{if(r.ok){art.workshop.pulse();saveCurrent();}message('GAB-1 : '+r.message,r.ok?5:7);refreshImmersionPanel();vrRefresh();}
 });
 if(start){closeGabTalk();message('GAB-1 : je file à l’atelier. Rien n’est débité avant la réparation.',5);}
 else message('GAB-1 : l’établi n’est pas accessible pour le moment.',5);
}
function gabPanelModel(){
 const robot=art.gab?.stats(),offer=equipmentRepairOffer(game,characterId),question=gabDialogue.question();
 const busy=robot?.request==='réparation',salon=refugeRoom(game.player,{apartmentV3:true})==='salon';
 const buttons=[];
 if(salon){
  buttons.push({id:'gab-yield',label:'Laisse-moi la place',sub:'Je libère le coussin du milieu.',disabled:busy,onSelect:()=>runGabSeat('cede')});
  buttons.push({id:'gab-beside',label:'Assieds-toi à côté de moi',sub:'On se pose au salon.',disabled:busy,onSelect:()=>runGabSeat('ensemble')});
 }
 buttons.push({id:'gab-follow-side',label:'Viens près de moi',disabled:busy,onSelect:()=>{
  const p=game.player;
  if(art.gab?.request('accompagne',{player:{x:p.x,z:p.z,elevation:p.elevation,yaw:cameraYaw},onStart:()=>message('GAB-1 : je reste à côté de toi.',5)}))closeGabTalk();
  else message('GAB-1 : laisse-moi un peu de place pour passer.',5);
 }});
 if(gabSeated)buttons.push({id:'gab-stand',label:'Se lever',onSelect:()=>{standFromGabSofa();closeGabTalk();}});
 buttons.push(busy?{id:'gab-repair-cancel',label:'Annuler la réparation',sub:'Aucun nano dépensé si elle n’est pas terminée.',onSelect:()=>{
  if(art.gab.cancelRequest('réparation')){closeGabTalk();message('GAB-1 : entretien annulé.',4);}
 }}:{id:'gab-repair',label:offer.count?'Réparer l’équipement · '+offer.cost.toLocaleString('fr-FR')+' NP':'Équipement en bon état',
  sub:offer.count?offer.count+' équipement'+(offer.count>1?'s':'')+' à remettre en état'+(offer.affordable?'':' · réserve insuffisante'):'Aucun élément usé.',
  disabled:!offer.count||!offer.affordable,onSelect:()=>runGabRepair(offer)});
 if(question){
  for(const [id,label] of [['pause','Je fais une pause'],['équipement','On vérifie l’équipement']])
   buttons.push({id:'gab-answer-'+id,label,onSelect:()=>{message('GAB-1 : '+gabDialogue.respond(id),7);refreshImmersionPanel();vrRefresh();}});
 }
 return {title:'GAB-1',kicker:'AEGIS · COMPAGNON DE LA PLANQUE',body:[question|| (busy?'Je m’occupe de ton équipement à l’atelier.':'Tu as besoin d’un coup de main ?')],buttons};
}
function openGabTalk(){
 if(!gabApproachTarget()||!ready||paused||leaving||training)return;
 if(vr?.active){openVRStation('gab-assistante');return;}
 clearMotion();opened='gab';openedStation='gab-assistante';
 $('panel-content').replaceChildren();$('panel-title').textContent='GAB-1';$('panel-return-outfit').hidden=true;
 $('panel-kicker').textContent='LA PLANQUE · GAB-1';document.body.classList.add('panel-open');
 if(!$('panel').open)$('panel').showModal();mountImmersionPanel('gab-assistante',$('panel-content'));
}
function tickGabDialogue(dt,input=false){
 const p=game.player;
 const eligible=ready&&!paused&&!opened&&!training&&!leaving&&!refugeMenuOpen()&&!vr?.menu?.open&&!fractureTV?.active&&
  !document.hidden&&['visit','third'].includes(view)&&isGabHabitArea(p);
 if(!eligible){gabIdleAnchor=null;gabDialogue.suspend();return;}
 const old=gabIdleAnchor;
 const active=!!(input||old&&Math.hypot(p.x-old.x,p.z-old.z)>.095||
  Math.abs(Math.atan2(Math.sin(cameraYaw-gabLookAnchor),Math.cos(cameraYaw-gabLookAnchor)))>.11);
 if(!old||active){gabIdleAnchor={x:p.x,z:p.z};gabLookAnchor=cameraYaw;}
 gabDialogue.tick(dt,{eligible,active,busy:!!art.gab?.stats().request,player:p});
}
let radioSelected=null,radioLastSlot=-1,radioLastReply=-1,radioDutyTried=false,radioRefreshAt=0;
function radioNoxStatus(){
 const st=noxStatus(profile),r=noxBench?.snapshot()?.recall;
 return !st.repaired?'NOX indisponible · reconstruction':r?.purpose==='radio'&&r.phase==='arrivé'?'NOX au poste radio':r?.purpose==='radio'&&r.phase==='rappel'?'NOX en route vers le poste radio':r?.purpose==='atelier'&&['rappel','arrivé'].includes(r.phase)?'NOX affecté à l’atelier':'NOX disponible';
}
function assignNoxRadio(){
 if(!noxStatus(profile).repaired||!noxBench?.radioDuty)return false;
 const ok=noxBench.radioDuty();radioDutyTried=true;return ok;
}
function radioPanel(){
 const reports=radioReports(profile.completed),current=radioCurrent(profile.completed,clock),chosen=reports.find(r=>r.id===radioSelected)||current;
 const state=radioNoxStatus(),r=noxBench?.snapshot()?.recall;
 return {title:'Bureau radio AEGIS',kicker:'AEGIS · PERMANENCE RADIO',body:[state,chosen.sender+' · '+chosen.tag,'« '+chosen.lines[0]+' »','Opérateur : « '+chosen.lines[1]+' »'],buttons:[
  {id:'radio-live',label:'Écouter le canal de veille',sub:current.sender,active:!radioSelected,onSelect:()=>{radioSelected=null;refreshImmersionPanel();vrRefresh();}},
  ...reports.slice().reverse().map(v=>({id:'radio-report-'+v.id,label:v.sender,sub:v.tag,active:radioSelected===v.id,onSelect:()=>{radioSelected=v.id;refreshImmersionPanel();vrRefresh();}})),
  {id:'radio-nox',label:'Affecter NOX au poste radio',sub:state,disabled:!noxStatus(profile).repaired||!noxBench?.radioDuty||r?.purpose==='atelier'&&r.phase==='rappel'||r?.purpose==='radio'&&['rappel','arrivé'].includes(r.phase),onSelect:()=>{if(!assignNoxRadio())message('Le passage vers le poste radio est indisponible.',4);refreshImmersionPanel();vrRefresh();}}
 ]};
}
function tickRadioLife(){
 const p=game?.player;if(!p)return;
 const near=radioNear(p);
 if(near&&!radioDutyTried&&noxStatus(profile).repaired&&noxBench?.radioDuty){const r=noxBench.snapshot().recall;if(r?.phase==='patrouille')assignNoxRadio();}
 if(near&&!paused&&!opened&&!leaving&&!document.hidden&&!refugeMenuOpen()&&!vr?.menu?.open&&view!=='overview'){
  const slot=Math.floor(clock/26),r=radioCurrent(profile.completed,clock);if(slot!==radioLastSlot){radioLastSlot=slot;message('RADIO · '+r.sender+' : '+r.lines[0],6);}
  else if(clock%26>8&&clock%26<15&&slot!==radioLastReply){radioLastReply=slot;message('OPÉRATEUR AEGIS : '+r.lines[1],6);}
 }
 if(immersionPanel?.id===RADIO_ROOM&&clock>=radioRefreshAt){radioRefreshAt=clock+1;refreshImmersionPanel();}
}
function roomStationModel(id){
 if(id==='rd-nano-treatment'){
  const n=rdArt?.nanoRoom?.stats(),m=n?.machine,q=nanoLogistics?.snapshot(),nx=noxBench?.logistics?.status?.();return {title:'Traitement nano N-07',kicker:'AEGIS · ZONE B / R&D',body:['Deux techniciens · 09 h 00–11 h 45 et 14 h 00–18 h 30 (heure locale).',n?.door.working?'SERVICE · '+(m?.active?'Cycle de traitement actif.':'En attente de supervision des deux techniciens.'):'FERMÉ · Convoyeurs et unités de synthèse arrêtés.','R-01 reçoit les déchets non réemployables. E-01 redistribue l’énergie résiduelle vers A, B et C. N-03 fournit le substrat des blocs nano.',m?'Baies : '+m.stockedBlocks+'/3 · Cycles : '+m.cycles+'.':'Installation indisponible.',q?'CH-07 : '+q.cart.blocks+' bloc(s) · RC-07, réserve centrale : '+q.receiver.blocks+' bloc(s) ('+q.receiver.mass+' u. nano). '+q.status:'Collecte NOX indisponible.','Stocks du laboratoire : aucun crédit automatique de nanites ou d’équipement de campagne.'],buttons:nx?.phase==='arrivé'&&nx?.purpose==='atelier'?[{id:'n07-resume',label:'Reprendre la collecte NOX',onSelect:()=>{if(noxBench?.logistics?.resumeService?.()){message('NOX-1 reprend le service de collecte.',4);refreshImmersionPanel();vrRefresh();}}}]:[]};
 }
 if(id===RADIO_ROOM)return radioPanel();
 if(id==='gab-assistante')return gabPanelModel();
 if(id===FORUM_WELCOME.id){
  const info=AEGIS_LIFE[refugeLifePhase(profile.completed)];
  return{title:FORUM_WELCOME.name,kicker:'AEGIS · ZONE A / FORUM',
   body:[info.headline+'.',info.line+'.','Choisis un service pour rejoindre son accès.'],
   buttons:[...FORUM_DESTINATIONS,{id:T01_STATION.id,label:'AEGIS T-01',sub:'Banc du 4×4 · Zone B / R&D'},{id:'rd-hangar-shaheen',label:'Shaheen T',sub:'Zone B / Hangar'},...(rdArt?.chasse?[{id:'rd-hangar-chasse-g',label:'Shaheen C',sub:'Zone B / À droite du grand hall · B03'}]:[])]
    .filter(d=>art.layout.stations.some(s=>s.id===d.id)).map(d=>({...d,onSelect:()=>{
    const station=art.layout.stations.find(s=>s.id===d.id);if(!station)return;
    if(vr?.active)vrGoTo(station);else{closePanel();chooseStation(d.id);}
   }}))};
 }
 if(id==='outfit-lockers')return {title:'Réserve des accessoires',kicker:'AEGIS · TENUES',
  body:['Gants en paires · Casques sur support · Capes suspendues · Protections de rechange · Kits d’entretien.',
   'Les pièces équipables et les tenues déverrouillées se préparent au terminal de la salle.'],
  buttons:[{label:'Voir les tenues',onSelect:()=>{if(vr?.active)openVRStation('outfits');else{closePanel();chooseStation('outfits');}}}]};
 if(id===SHAHEEN_STATION.id&&rdArt?.shaheenStation)return shaheenStationModel(enterShaheen);
 if(id===T01_STATION.id&&rdArt?.t01)return rdArt.t01.panel(action=>{
  if(action==='volant'||action==='tireur'){const poste=action==='tireur'?'tireur':'pilote';return sortieLibre()?enterHangar('t01',poste,true):enterT01(poste);}
  if(!rdArt.t01.command(action))return;
  if(action==='test'){
   if(vr?.active)closeVRMenu();else closePanel();
   message('AEGIS T-01 · Tir simulé en cours.',2);
  }else{refreshImmersionPanel();vrRefresh();}
 });
 const research=RD_STATIONS.find(p=>p.id===id);
 if(research){
  const slots=id==='rd-armures'&&rdArt?rdArt.research.snapshot().slots:[];
  return {title:research.name,kicker:'AEGIS · ZONE B / R&D',
   body:[research.copy,...slots.map(s=>'Tenue '+s.stage+' · '+s.hero.toUpperCase()+' · '+s.name+' · '+s.status+(s.stage===7?' · '+ASTRA_FINISHES[astraFinish(s.hero)]:'')+(s.loaded?'':' (modèle en préparation)'))],
   buttons:slots.filter(s=>s.stage===7).flatMap(s=>Object.entries(ASTRA_FINISHES).map(([finish,label])=>({
    id:'rd-astra-'+s.hero+'-'+finish,label:s.hero.toUpperCase()+' · '+label,sub:'Astra · tenue 7',active:astraFinish(s.hero)===finish,
    onSelect:()=>{setAstraFinish(s.hero,finish);refreshImmersionPanel();vrRefresh();}
   })))
  };
 }
 const room=RESISTANCE_ROOMS.find(p=>p.id===id);
 if(room)return {title:room.name,kicker:'AEGIS · VERSANT DE LA RÉSISTANCE',body:[room.copy],buttons:[]};
 if(id===NOX_TABLE.station.id)return noxPanelModel();
 const place=DISTRICT_PLACES.find(p=>p.id===id);
 if(place&&place.id==='quarter-command')return commandPlaceModel(place);
 if(place)return {title:place.name,kicker:'AEGIS · QUARTIER',body:[place.copy],buttons:[]};
 const inVR=!!vr?.active;
 const watch=spot=>{
  if(inVR){closeVRMenu();return;}
  closePanel();
  if(!['visit','third'].includes(view))setView('visit');
  cameraYaw=faceYaw(game.player,spot);cameraPitch=id==='robots'?-.23:.02;updatePlayerCamera();
 };
 const change=f=>(...args)=>{f(...args);refreshImmersionPanel();vrRefresh();};
 const soundAt=(spot,kind)=>playWorldControl(refugeContext,{...spot,id,kind},{player:game.player,yaw:cameraYaw,blocked:(a,b)=>game.blocked(a,b),destination:refugeReverb?.input});
 if(id==='lounge-tv'||id==='apartment-tv'){
  const apartment=id==='apartment-tv',media=apartment?apartmentMedia:loungeMedia;
  if(apartment&&salonControls&&!inVR)return salonMusicModel();
  const spot=apartment?tvControlPoint(APARTMENT_TV_WALL,'apartment'):tvControlPoint();
  const model=loungeTVMenu(media,{
   power:change(()=>{const before=media?.snapshot().powered;const after=media?.togglePower();if(after&&before!==after.powered)soundAt(spot,'switch');}),
   channel:change(()=>{if(!media?.snapshot().powered)return;media.nextChannel();soundAt(spot,'console');}),watch:()=>watch(apartment?APARTMENT_TV_WALL:AEGIS_MEDIA_AREA)
  },{apartment});
  if(!inVR){
   model.buttons.unshift({id:'tv-fracture',label:apartment?'Jouer à Fracture V2':'Jouer à Fracture',sub:'Cartouche 16 bits · Télé cathodique',onSelect:playFracture});
   if(apartment)model.buttons.splice(1,0,{id:'tv-salon-music',label:'Musique du salon',sub:'Paire d’enceintes stéréo',onSelect:()=>{salonControls=true;refreshImmersionPanel();}});
   if(lastFractureScore!==null)model.body.push('Dernier score : '+lastFractureScore.toLocaleString('fr-FR')+' points.');
  }
  return model;
 }
 if(id==='robots')return robotWorkshopMenu(robotWorkshop,{
  request:change(robot=>{void(async()=>{if(!art.sphereStatus?.()?.ready)await art.startShowcase?.();if(!ready||leaving)return;if(art.sphereStatus?.()?.ready&&robotWorkshop?.request(robot))soundAt(workshopBenchPoint(AEGIS_ROBOT_AREA),'console');else message('Compagnon indisponible : vérifie que le passage vers le hall est libre.',5);refreshImmersionPanel();vrRefresh();})();}),
  recall:change(robot=>{if(robotWorkshop?.recall(robot))soundAt(workshopBenchPoint(AEGIS_ROBOT_AREA),'console');}),recallAll:recallHallSpheres,watch:()=>watch(workshopBenchPoint(AEGIS_ROBOT_AREA))
 });
 return null;
}
function mountImmersionPanel(id,content){
 salonControls=false;salonMessage='';
 const note=element('p','','refuge-immersive-feedback');note.setAttribute('role','status');content.append(note);
 const list=element('div','','hub-list refuge-immersive-stations');content.append(list);
 immersionPanel={id,note,list,buttons:new Map()};refreshImmersionPanel();
}
function refreshImmersionPanel(){
 if(!immersionPanel)return;
 const {id,note,list,buttons}=immersionPanel,m=roomStationModel(id),text=m.body.join(' ');
 if(note.textContent!==text)note.textContent=text;
 for(const entry of m.buttons){
  let b=buttons.get(entry.id);
  if(!b){b=element('button');b.type='button';b.dataset.immersionAction=entry.id;const title=element('strong'),sub=element('small');b.append(title,sub);list.append(b);buttons.set(entry.id,b);}
  b.firstChild.textContent=entry.label;b.lastChild.textContent=entry.sub||'';b.lastChild.hidden=!entry.sub;
  b.setAttribute('aria-pressed',String(!!entry.active));b.disabled=!!entry.disabled;
  b.onclick=()=>entry.onSelect();
 }
 // Les boutons absents du modèle disparaissent et l'ordre du modèle est respecté (dossier de NOX, réserve pleine).
 const keep=new Set(m.buttons.map(e=>e.id));
 for(const [bid,b] of [...buttons]){if(!keep.has(bid)){b.remove();buttons.delete(bid);}}
 for(const entry of m.buttons){const b=buttons.get(entry.id);if(b&&list.lastChild!==b)list.append(b);}
}
const le0FlightAudio=createCompanionFlightAudio(),sphereConversation=createRefugeSphereConversation();
let hallShowcaseStarted=false;
function ensureHallSpheres(player){
 // Compact iPhone loading used to defer the only hall spheres until the
 // player opened the workshop. Start the existing showcase on approach instead.
 if(hallShowcaseStarted||!art||!player||Math.abs(player.elevation||0)>1.1)return;
 if(Math.hypot(player.x,player.z-7.3)>9)return;
 hallShowcaseStarted=true;
 void art.startShowcase?.();
}
async function recallHallSpheres(){
 if(!ready||leaving||paused)return;
 if(refugeMenuOpen())setRefugeMenu(false);
 if(vr?.menu?.open)closeVRMenu();
 if(!art.sphereStatus?.()?.ready){await art.startShowcase?.();if(!ready||leaving)return;}
 if(!art.sphereStatus?.()?.ready){message('Les sphères ne sont pas encore disponibles.',5);return;}
 const sent=robotWorkshop?.recallAll?.()??0;
 message(sent?'Cara et Gaby rejoignent leurs socles dans le hall.':'Cara et Gaby sont déjà dans le hall.',5);
 refreshImmersionPanel();vrRefresh();
}
function sphereOptions(){return{carriedSphere:cycleOn()&&cycleState?.sphere?sphereFor(characterId):null,dispatch:robotWorkshop?.spheres(),rest:sphereConversation.isResting(clock),active:!opened&&!paused&&!leaving&&!refugeMenuOpen(),camera,audioContext:refugeContext,sound:!!refugeAudio,output:refugeReverb?.input};}
function tickLE0(dt,player=game.player,wideView=view==='overview'||view==='drone'){
 const carrying=cycleOn()&&cycleState?.sphere===true;
 if(carrying&&!cycleEscort&&!cycleEscortLoading){cycleEscortLoading=true;void import('./campaign-player-companion.js').then(m=>{if(!leaving)cycleEscort=m.createCampaignPlayerCompanion(T,scene,characterId);}).catch(console.warn).finally(()=>{cycleEscortLoading=false;});}
 cycleEscort?.update(dt,{game,camera,escort:carrying&&!wideView&&!leaving,active:false,placementClear:(x,z)=>navigation.free(x,z,game.player.elevation),audioContext:refugeContext,sound:!!refugeAudio});

 zoz?.update(dt,{player:game.player,observer:player,wideView,camera,active:!opened&&!paused&&!leaving&&!document.hidden&&!refugeMenuOpen()&&!vr?.menu?.open,audioContext:refugeContext,sound:!!refugeAudio,output:refugeReverb?.input,yaw:cameraYaw});
 ensureHallSpheres(player);
 const gab=art.gab?.stats?.();le0?.update(dt,{player,wideView,active:!opened&&!paused&&!leaving&&!refugeMenuOpen(),people:[...(gab?.visible?[{x:gab.x,z:gab.z,elevation:0}]:[]),...Object.values(robotWorkshop?.spheres()??{}).map(p=>({...p,elevation:0}))],camera,hold:sphereConversation.snapshot().running});
 const s=le0?.snapshot();chargeCables?.update(dt,{charging:chargingDock(),leoPhase:s?.phase,player});sphereConversation.step(dt,{time:clock,player,leo:s,ready:!!art.sphereStatus?.()?.ready&&robotWorkshop?.status()?.every(s=>s.phase==='standby'),active:!opened&&!paused&&!leaving&&!refugeMenuOpen()&&!wideView,say:(id,mood)=>id==='leo'?le0?.say(mood,{audio:refugeContext,sound:!!refugeAudio}):art.saySphere?.(id,mood,{audio:refugeContext,sound:!!refugeAudio}),clear:()=>{art.stopSpheres?.();le0?.stopSpeaking?.()},requestCharge:()=>le0?.requestCharge?.()});le0FlightAudio.update({active:!!(s?.loaded&&s.visible&&s.phase!=='charge'&&s.phase!=='sleep'&&!opened&&!paused&&!leaving&&!refugeMenuOpen()&&!wideView),listener:player,source:s,yaw:cameraYaw,audioContext:refugeContext,sound:!!refugeAudio,output:refugeReverb?.input});
}
function tickImmersion(dt){
 tickLE0(dt);tickRadioLife();
 loungeMedia?.setBulletin(AEGIS_LIFE[refugeLifePhase(profile.completed)]);loungeMedia?.update(clock,game.player);apartmentMedia?.setBulletin(AEGIS_LIFE[refugeLifePhase(profile.completed)]);apartmentMedia?.setGabDemo?.(art.gabTVPlaying?.()&&!opened&&!fractureTV?.active);apartmentMedia?.update(clock,game.player);noxBench?.update(dt,clock,game.player);nanoLogistics?.update(dt,{player:game.player,residents:art.residentOccupants?.()??[],visible:!!rdArt?.nanoRoom?.near});if(immersionPanel?.id==='rd-nano-treatment'&&clock>=nanoLogisticsRefresh){nanoLogisticsRefresh=clock+1;refreshImmersionPanel();}workshopTerminal?.refreshRecall?.();robotWorkshop?.update(dt,{player:game.player,leo:le0?.snapshot(),active:!paused&&!leaving&&!refugeMenuOpen()});
}
function refugeWeaponSelection(i){
 const chosen=game.hideoutLoadout.includes(i),available=armoryWeaponAvailable(game,i);
 return {chosen,disabled:chosen||!available||!isDorsalWeapon(i),
  hint:chosen?'Équipée':!available?'Arme non disponible':!isDorsalWeapon(i)?'Arme de base réservée au personnage':null};
}
function noxRecallModel(){
 const st=noxStatus(profile),r=noxBench?.snapshot()?.recall;
 if(!st.repaired)return {status:st.found?'NOX incomplet · reconstruction nécessaire':'NOX indisponible',disabled:true,phase:'indisponible'};
 if(!noxBench?.recall)return {status:'Liaison NOX indisponible',disabled:true,phase:'indisponible'};
 if(noxBench?.logistics?.status()?.jobId)return {status:'NOX affecté à la collecte des blocs · rappel prioritaire possible',disabled:false,phase:'logistique'};
 if(r?.purpose==='radio'&&['rappel','arrivé'].includes(r.phase))return {status:'NOX affecté au poste radio · rappel possible',disabled:false,phase:'radio'};
 if(r?.phase==='rappel')return {status:r.reason||'Rappel en cours · NOX rejoint l’atelier',disabled:true,phase:'rappel'};
 if(r?.phase==='arrivé')return {status:'NOX arrivé · en attente de tes instructions',disabled:true,phase:'arrivé'};
 if(r?.phase==='indisponible'&&r.reason)return {status:r.reason,disabled:false,phase:'indisponible'};
 return {status:'NOX disponible · en déplacement dans le refuge',disabled:false,phase:'patrouille'};
}
function recallNoxFromWorkshop(){
 if(noxRecallModel().disabled)return false;
 const ok=!!noxBench?.recall?.();
 if(ok){unlockRefugeAudio();playTerminalBeep(refugeContext,'select');message('NOX-1 : je rejoins ton atelier.',5);}
 else message(noxRecallModel().status,5);
 workshopTerminal?.refreshRecall?.();vrRefresh();return ok;
}
function mountRefugeNoxRecall(terminal){
 const row=element('div','','wt-nox-control'),label=element('span','','wt-nox-status'),button=element('button','Rappeler NOX-1','wt-nox-button');
 row.setAttribute('role','group');row.setAttribute('aria-label','Compagnon NOX-1');
 label.setAttribute('role','status');label.setAttribute('aria-live','polite');
 button.type='button';button.id='workshop-recall-nox';button.onclick=()=>recallNoxFromWorkshop();
 row.append(button,label);terminal.root.querySelector('.wt-head')?.append(row);
 function refresh(){
  const m=noxRecallModel();if(label.textContent!==m.status)label.textContent=m.status;
  if(button.disabled!==m.disabled)button.disabled=m.disabled;
  row.dataset.phase=m.phase;
 }
 refresh();return {refresh,focus:()=>{if(!button.disabled)button.focus({preventScroll:true});}};
}
function mountRefugeWorkshop(content,focus){
  // Terminal de maintenance AEGIS : remplace l’ancien écran de l’atelier. Réserve, tenues, armes et état des pièces
  // viennent de la sauvegarde nano ; la forge (tenues, armes, AURORA) devient l’onglet 05. Silhouettes capturées
  // hors ligne : aucune héroïne animée supplémentaire dans la planque.
  const getGame=()=>game;
  const sync=()=>{
   const changed=armorLevel!==game.nano.profile.equippedSuit;
   syncEquippedArmor();rig?.model.setWeapon(game.weaponIndex);saveCurrent();
   if(changed)void nanoChambers.inject(characterId,armorLevel);
  };
  const start=typeof focus==='number'?{family:'weapons',item:'arme-'+WEAPONS[focus].id,options:true}:terminalStart(focus);
  // Profil compact (iPhone, économie, mode sûr) : silhouettes dessinées sur un canevas 2D, sans second contexte WebGL.
  let view=null,modelCanvas=null;const partsOnly=false,flatView=stagedRefuge;
  const terminal=createWorkshopTerminal({parent:content,hero:characterId,partsOnly,weaponCarousel:true,weaponSelection:{
    read(i){return refugeWeaponSelection(i);},
    equip(i){if(chooseDorsalWeapon(i)){sync();refreshRefugeHud();vrRefresh();}}
   },profile:createGameTerminalProfile(game,characterId),onClose:closePanel,onChange:sync,
   sound:kind=>{unlockRefugeAudio();playTerminalBeep(refugeContext,kind);},
   extraFamilies:[{id:'forge',label:'FORGE',code:'05',mount(parent){
    const eclipse=mountWorkshopEclipse(parent,getGame,()=>{sync();forge.refresh();terminal.refresh();});
    const forge=createNanoForgePanel({parent,getGame,showParts:false,onRefresh:()=>{sync();eclipse.refresh();terminal.refresh();}});
    forge.refresh();return {dispose(){eclipse.dispose();forge.dispose();}};
   }}],
   view:{show:item=>ensureView()?.show(item),resize:(w,h)=>view?.resize(w,h),render:dt=>view?.render(dt),project:()=>view?.project()||[],
    rotate:(x,y)=>view?.rotate(x,y),zoom:k=>view?.zoom(k),reset:()=>view?.reset(),compact:on=>view?.compact(on)}});
  modelCanvas=terminal.root.querySelector('.wt-stage canvas');
  const useCatalogue=()=>{const old=view;view=null;if(workshopTerminal?.terminal===terminal)workshopTerminal.view=null;terminal.setPartsOnly(true);old?.dispose();};
  function ensureView(){
   if(partsOnly||terminal.state.partsOnly)return null;
   if(view)return view;
   try{
    view=flatView?createFlatTerminalView({T,canvas:modelCanvas,hero:characterId})
     :createTerminalView({T,WebGLRenderer,canvas:modelCanvas,
      loadWeapons:scene=>loadTerminalWeapons(T,scene),loadHero:scene=>Promise.resolve(createBakedHero(T,{hero:characterId,scene}))});
    if(workshopTerminal?.terminal===terminal)workshopTerminal.view=view;
    view.resize(modelCanvas.clientWidth,modelCanvas.clientHeight);
    if(!flatView)modelCanvas.addEventListener('webglcontextlost',event=>{event.preventDefault();useCatalogue();},{once:true});
    return view;
   }catch(error){useCatalogue();console.warn('Planque / aperçu 3D de l’atelier indisponible',error);return null;}
  }
  const physicalWorkshop=openedStation==='workshop',recall=physicalWorkshop?mountRefugeNoxRecall(terminal):null;
  workshopTerminal={terminal,view,refreshRecall:recall?.refresh};
  void terminal.start({...start,skipBoot:terminalBooted}).then(()=>{if(start.part&&workshopTerminal?.terminal===terminal)terminal.selectPart(start.part);
   if(recall&&workshopTerminal?.terminal===terminal&&Array.from(navigator.getGamepads?.()||[]).some(Boolean))recall.focus();});
  terminalBooted=true;
  nanoPanel={dispose(){if(workshopTerminal?.terminal===terminal)workshopTerminal=null;terminal.dispose();view?.dispose();}};
}
function zozReportLines(){const r=zoz?.report();if(!r)return ['Liaison indisponible.'];return ['Position : '+r.zone,'État : '+(r.recalling?'Rappel en cours':r.state==='recharge'?'Recharge':'Patrouille'),'Scans visuels effectués : '+r.scans,'Exercices terminés : '+r.exercises,r.visits.length?'Zones inspectées : '+r.visits.map(v=>v.name+' (×'+v.count+')').join(' · '):'Première ronde en cours : aucune inspection terminée.','Aucune conclusion d’intrusion n’est tirée des scans visuels.'];}
function mountZozTerminal(content,report=false){content.replaceChildren();if(report){for(const line of zozReportLines())content.append(element('p',line));content.append(primary('Retour à la borne',()=>mountZozTerminal(content)));return;}
 content.append(element('p','Borne opérationnelle · liaison avec ZOZ-0. Les logements privés et l’appartement restent exclus de ses rondes.'));content.append(primary('Rapport',()=>mountZozTerminal(content,true)),primary('Rappeler ZOZ-0',()=>{closePanel();if(nearZozDock(game.player))zoz?.recall();}));const b=primary('Simuler une incursion',()=>{closePanel();if(nearZozDock(game.player))void zoz?.startDrill();});const st=zoz?.snapshot();b.disabled=!zoz||st?.practice||st?.loadingExercise;content.append(b);}
function openStation(id){
 if(!ready||paused||leaving)return;if(gabSeated)standFromGabSofa();if(training)stopTraining();
 if(id===returnStation?.id){void(async()=>{if(!rig&&!civilMode)await equipArrivalArmor();if(nearbyReturnStation()&&canReturnArmor()){clearMotion();await returnArmor();}})();return;}
 const s=art.layout.stations.find(s=>s.id===id)||fitnessStations().find(s=>s.id===id);if(!s)return;if(!navigation.inRoom(game.player,s.room)||(s.y!==undefined&&Math.hypot(game.player.x-s.x,game.player.z-s.z)>=s.radius)){if(s.rdDoor||s.zcDoor||s.nanoAccess||s.hangarVehicle){message('Approche du pupitre de la porte pour actionner l’interrupteur.',4);return;}navigate(s,s);return;}path=[];destination=null;
 setRefugeMenu(false);
 if(s.nanoAccess){
  const n=rdArt?.nanoRoom;if(!n)return;
  if(n.request(game.player)){playWorldControl(refugeContext,{...s,kind:'access'},{player:game.player,yaw:cameraYaw,blocked:(a,b)=>game.blocked(a,b),destination:refugeReverb?.input});message(n.hint(s.nanoAccess==='exit'),3);}
  else message('N-07 fermé · hors horaires de service.',4);
  return;
 }
 if(s.zcDoor){void zoneC?.control(id).then(done=>{if(done){playWorldControl(refugeContext,{...s,kind:'access'},{player:game.player,yaw:cameraYaw,blocked:(a,b)=>game.blocked(a,b),destination:refugeReverb?.input});message('Sas Zone C · commande enregistrée.',3);}});return;}
 if(s.rdDoor){
  if(rdArt?.airlock?.control(id)){playWorldControl(refugeContext,{...s,kind:'access'},{player:game.player,yaw:cameraYaw,blocked:(a,b)=>game.blocked(a,b),destination:refugeReverb?.input});message('Sas '+s.rdDoor.toUpperCase()+' · commande enregistrée.',3);}
  return;
 }
 if(s.hangarVehicle){enterHangar(s.hangarVehicle,s.poste);return;}
 if(id==='cour')return;
 if(id===ZOZ_STATION.id&&(!nearZozDock(game.player)||!zoz?.snapshot().dock))return;
 if(id==='range'){void enterRange();return;}
 if(id===ECHELLE.station.id){void monterAuPoste();return;}
 if([SHAHEEN_STATION.id,T01_STATION.id,'lounge-tv','robots','aegis-command','aegis-medical','aegis-engineering'].includes(id))playWorldControl(refugeContext,{...s,kind:'console'},{player:game.player,yaw:cameraYaw,blocked:(a,b)=>game.blocked(a,b),destination:refugeReverb?.input});
 const otherSuite=s.hero&&s.hero!==characterId&&s.actionId==='rest';
 const action=otherSuite?'private-suite':s.actionId||refugeStationAction(id);if(civilMode&&!otherSuite)civil?.triggerAction(s.actionId||id);opened=action;openedStation=id;if(compactAppleRefuge&&['weapons','workshop','robots','outfits'].includes(action))void art.startShowcase();keys.clear();touch.x=touch.z=0;
 clearSuitService();nanoPanel?.dispose();nanoPanel=null;nanoUI=null;outfitPreview=null;$('panel-content').replaceChildren();$('panel-title').textContent=s.name;$('panel-return-outfit').hidden=action!=='outfits'||civilMode;$('panel-kicker').textContent='LA PLANQUE · '+characterId.toUpperCase();$('panel').classList.toggle('workshop-panel',action==='workshop');$('panel').classList.toggle('armory-carousel-panel',action==='weapons');document.body.classList.add('panel-open');if(!$('panel').open)$('panel').showModal();
 const content=$('panel-content');
 if(cycleOn()&&id==='charge-'+sphereFor(characterId)){
  const s=refreshCycle();content.append(element('p','Sphère personnelle · '+(s?.sphere?'En escorte':'Au socle')));
  content.append(primary(s?.sphere?'DÉPOSER LA SPHÈRE':'RÉCUPÉRER LA SPHÈRE',()=>{if(takeMissionSphere(id))closePanel();}));
 }
 if(id===ZOZ_STATION.id){mountZozTerminal(content);return;}
 if(otherSuite){content.append(element('p','Quart privé de '+s.hero.toUpperCase()+'. Ta propre chambre reste accessible depuis le hall.'));return;}
 if(id==='gym-access'){mountGymActivity(content);return;}
 if(id===NOX_TABLE.station.id){noxMem=-1;noxTalk.greet(noxStatus(profile).phase);noxBench?.speak(3.6,clock);}
 if(id===RADIO_ROOM)radioSelected=null;
 if(id===FORUM_WELCOME.id||id===NOX_TABLE.station.id||id==='lounge-tv'||id==='apartment-tv'||id==='robots'||id==='outfit-lockers'||DISTRICT_PLACES.some(p=>p.id===id)||RESISTANCE_ROOMS.some(r=>r.id===id)||id===T01_STATION.id||id===SHAHEEN_STATION.id||id==='rd-nano-treatment'||RD_STATIONS.some(r=>r.id===id)){mountImmersionPanel(id,content);return;}
 if(id.startsWith('fitness-')){
  const equipment=id.slice(8),p=FITNESS_PROGRAMS[equipment];
  if(!p)return;
  content.append(element('p',(p.timed?fitnessTime(p.reps*p.duration):p.reps+' répétitions')+' · '+Math.min(FITNESS_TARGET,profile.fitness.sessions)+'/'+FITNESS_TARGET+' séances vers la condition maximale.'));
  content.append(primary('COMMENCER LA SÉANCE',()=>{closePanel();startTraining(equipment);}));
  return;
 }
 if(action==='weapons'){
  const gallery=mountWeaponCarousel(content,{
   indices:WEAPONS.map((_,i)=>i).filter(isDorsalWeapon),initial:game.hideoutLoadout[1],
   readState(i){
    const owned=armoryWeaponAvailable(game,i),chosen=i===game.hideoutLoadout[1]&&(!cycleOn()||cycleState?.weapon===i);
    return {locked:!owned,chosen,disabled:!owned||chosen,label:owned?(chosen?'Au dos · emportée en mission':'Disponible à l’armurerie'):
     i===9&&game.missionLevel<10?'Verrouillée · chapitre 10':'Verrouillée · plan et fabrication requis'};
   },
   actionLabel:(i,state)=>state.chosen?'Équipée':'Équiper',
   onAction(i){if(chooseDorsalWeapon(i)){refreshRefugeHud();vrRefresh();gallery.refresh();}},
   footnote:'Arme de base conservée : '+WEAPONS[game.hideoutLoadout[0]].name+'. Les valeurs affichées ne comptent pas les améliorations.',
   extraActions:[
    {id:'options',label:'Ajouter des options',disabled:i=>!terminalItems('weapons').find(w=>w.model.index===i)?.parts.some(isWeaponOptionPart),
     run:i=>{gallery.dispose();opened='workshop';$('panel').classList.remove('armory-carousel-panel');$('panel').classList.add('workshop-panel');mountRefugeWorkshop(content,i);}},
    {id:'stow',label:cycleOn()?'Déposer toutes les armes':'Reposer l’arme longue',disabled:()=>cycleOn()?cycleState?.weapon==null:game.hideoutLoadout.length<2,run:()=>{if(depositMissionWeapons())gallery.refresh();}}
   ]
  });
  if(cycleOn())content.append(primary('PRENDRE LE PISTOLET DE DOTATION',()=>{if(takeSidearm())gallery.refresh();}));
 }else if(id==='workshop'){
  mountRefugeWorkshop(content,workshopFocus);workshopFocus=null;
 }else if(action==='archive'){
  const past=historyForHero(profile);content.append(element('p','Le livre conserve les événements déjà vécus. Aucune révélation des chapitres à venir.'));
  if(!past.length)content.append(element('p','Aucun chapitre terminé pour le moment. Le premier récit sera archivé à ton retour de mission.'));
  for(const event of past){const card=element('article','','hub-archive');card.dataset.historyLevel=String(event.level);card.append(element('h3',String(event.level).padStart(2,'0')+' · '+event.title),element('p',event.text));content.append(card);}
 }else if(action==='outfits'){
  if(mobileRefuge)art.suspendExterior(true);
  mountSuitService(content,s);
  content.append(element('p','Choisis un stade pour voir sa tenue et ses capacités. Les nouveaux stades se fabriquent avec leurs plans et les nanoparticules.'));
  const controls=element('section','','hub-nano-controls');
  const heroes=element('div','','hub-nano-heroes'),tiers=element('div','','hub-nano-tiers'),heroButtons={},tierButtons={};
  let forgeHero=characterId,forgeTier=armorLevel;const otherHero=characterId==='ghju'?'lylu':'ghju',otherProfile=readNanoProfile(otherHero);
  const finishPicker=astraPicker(forgeHero,{onChange(){outfitControlsKey='';nanoUI?.refresh();}});
  const forgeProfile=()=>forgeHero===characterId?game.nano.profile:otherProfile;
  const wearing=hero=>!!civil&&!civilMode&&(stagedRefuge||hero===characterId);
  const busy=armorTransferBusy;
  const previewSelection=()=>{
   const state=nanoChambers.phase(forgeHero);
   if(busy(forgeHero)||wearing(forgeHero)||state?.tier===forgeTier&&['ready','open','preview'].includes(state.phase))return;
   void nanoChambers.preview(forgeHero,forgeTier).catch(error=>message('Aperçu indisponible : '+error.message,6));
  };
  for(const id of ['ghju','lylu']){
   const b=element('button',id.toUpperCase());b.type='button';b.dataset.forgeHero=id;
   b.onclick=()=>{if(stagedRefuge&&busy(forgeHero))return;forgeHero=id;forgeTier=busy(id)?nanoChambers.phase(id).tier:forgeProfile().equippedSuit;previewSelection();nanoUI?.refresh();};heroes.append(b);heroButtons[id]=b;
  }
  for(const t of NANO_ARMOR_TIERS){
   const b=element('button');b.type='button';b.dataset.forgeTier=String(t.tier);
   b.append(element('strong',String(t.tier).padStart(2,'0')),element('small',t.name));const badge=element('small','','hub-forge-badge');badge.dataset.forgeBadge='';b.append(badge);b.title=ARMOR_STAGES[t.tier-1].addition;
   b.onclick=()=>{forgeTier=t.tier;previewSelection();nanoUI?.refresh();};tiers.append(b);tierButtons[t.tier]=b;
  }
  const material=element('p','','hub-nano-material'),capabilities=element('p','','hub-nano-capabilities'),status=element('p','','hub-nano-state');status.setAttribute('role','status');capabilities.dataset.forgeCapabilities='';
  const modelView=element('div','','hub-nano-preview'),modelCanvas=element('canvas'),modelHint=element('small','Glisse pour tourner la tenue');modelCanvas.width=outfitPreviewWidth;modelCanvas.height=outfitPreviewWidth*3/4;modelCanvas.dataset.forgeModel='';modelCanvas.setAttribute('aria-label','Aperçu 3D de la tenue sélectionnée · glisser pour tourner');modelView.append(modelCanvas,modelHint);outfitPreview={canvas:modelCanvas,hero:forgeHero,tier:forgeTier,angle:0,painted:''};
  let orbitPointer=null;modelCanvas.addEventListener('pointerdown',e=>{e.preventDefault();orbitPointer={id:e.pointerId,x:e.clientX};modelCanvas.setPointerCapture(e.pointerId);});modelCanvas.addEventListener('pointermove',e=>{if(orbitPointer?.id!==e.pointerId||outfitPreview?.canvas!==modelCanvas)return;outfitPreview.angle-=(e.clientX-orbitPointer.x)*.012;orbitPointer.x=e.clientX;});for(const ev of['pointerup','pointercancel','lostpointercapture'])modelCanvas.addEventListener(ev,()=>orbitPointer=null);
  const meter=element('progress','','hub-progress');meter.max=1;meter.value=0;
  const inject=primary('INJECTER & FABRIQUER',async()=>{
   const hero=forgeHero,tier=forgeTier;
   if(busy(hero)||wearing(hero))return;
   inject.disabled=true;status.textContent='Initialisation des modèles officiels…';
   const purchase=hero===characterId&&tier>game.nano.profile.suitStage;
   try{
    if(hero!==characterId){await nanoChambers.preview(hero,tier);return;}
    const commit=purchase?()=>game.fabricateNano('suit:'+tier):undefined;
    if(await nanoChambers.inject(hero,tier,{commit})){
     if(purchase)syncEquippedArmor();
    }else message('La préparation de la tenue a échoué. Réessaie.',6);
   }catch(error){console.warn('Planque / préparation de la tenue',error);message('La préparation de la tenue a échoué. Réessaie.',6);}
   finally{nanoUI?.refresh();}
  });
  const recover=primary('OUVRIR LE SAS & ÉQUIPER',()=>{
   if(forgeHero!==characterId||armorTransferBusy()||stagedRefuge&&!civilMode)return;
   const actual=nanoChambers.phase(characterId);
   if(actual?.tier===forgeTier)equipCapsuleSuit(forgeTier);
  });
  inject.dataset.nanoChamberInject='';recover.dataset.nanoChamberRecover='';controls.append(heroes,tiers,finishPicker.group,modelView,material,capabilities,meter,status,inject,recover);content.append(controls);
  let outfitControlsKey='';
  nanoUI={refresh(){
   const state=nanoChambers.phase(forgeHero),selected=NANO_ARMOR_TIERS[forgeTier-1],phase=state?.phase||'idle';
   const key=[forgeHero,forgeTier,phase,state?.tier,state?.doorOpen,Math.round((state?.progress||0)*100),civilMode,returningArmor,
    game.nano.profile.revision,game.weaponIndex,suitService?.snapshot().phase,outfitPreviewUnavailable,!!playerRigPending,!!rig].join(':');
   if(outfitControlsKey===key)return;
   outfitControlsKey=key;
   modelCanvas.hidden=stagedRefuge||outfitPreviewUnavailable;if(stagedRefuge)modelCanvas.style.display='none';
   if(outfitPreview?.canvas===modelCanvas){if(outfitPreview.hero!==forgeHero||outfitPreview.tier!==forgeTier){modelCanvas.getContext('2d').clearRect(0,0,modelCanvas.width,modelCanvas.height);delete modelCanvas.dataset.modelStage;delete modelCanvas.dataset.modelHero;}outfitPreview.hero=forgeHero;outfitPreview.tier=forgeTier;outfitPreview.finish=forgeTier===7?astraFinish(forgeHero):'';}modelCanvas.setAttribute('aria-busy',String(phase==='loading'));modelHint.textContent=stagedRefuge?'Aperçu dans le cylindre. Repose la tenue avant d’en charger une autre.':outfitPreviewUnavailable?'Aperçu 3D indisponible':phase==='loading'?'Chargement de la tenue…':phase==='equipped'?'Tenue équipée · sélectionne un stade pour le voir':phase==='injecting'?'Assemblage · '+Math.round((state?.progress||0)*100)+' %':phase==='retrieving'?'Transfert de la tenue…':'Glisse pour tourner la tenue';
   for(const [id,b]of Object.entries(heroButtons)){b.setAttribute('aria-pressed',String(id===forgeHero));b.disabled=stagedRefuge&&busy(forgeHero);}
   const selectedProfile=forgeProfile();for(const [id,b]of Object.entries(tierButtons)){const stage=Number(id),spec=ARMOR_STAGES[stage-1];b.setAttribute('aria-pressed',String(stage===forgeTier));b.disabled=busy(forgeHero);b.querySelector('[data-forge-badge]').textContent=stage===selectedProfile.equippedSuit?(forgeHero===characterId&&civilMode?'EN CAPSULE':'ÉQUIPÉE'):stage<=selectedProfile.suitStage?'FABRIQUÉE':'PLAN NIVEAU '+spec.chapter;}
   const recipe=nanoRecipes(game).find(r=>r.id==='suit:'+forgeTier),owned=forgeTier<=selectedProfile.suitStage;
   finishPicker.group.hidden=forgeTier!==7;
   if(forgeTier===7)finishPicker.refresh(forgeHero,busy(forgeHero));
   const finishLabel=forgeTier===7?ASTRA_FINISHES[astraFinish(forgeHero)]+' et graphite · visière ambrée':selected.material;
   material.textContent=finishLabel+(owned?' · tenue fabriquée':' · plan niveau '+selected.planLevel+' · '+selected.cost+' NP');
   capabilities.textContent=ARMOR_STAGES[forgeTier-1].description;
   meter.hidden=phase!=='injecting';meter.value=state?.progress||0;
   status.textContent=phase==='preview'?(owned?'APERÇU · TENUE FABRIQUÉE':'APERÇU · '+(forgeHero===characterId?(recipe?.reason||'Plan et fabrication requis'):'Sélectionne '+forgeHero.toUpperCase()+' pour fabriquer cette tenue')):phase==='injecting'?'CENTRIFUGATION · '+Math.round((state?.progress||0)*100)+' %':
     phase==='loading'?'CHARGEMENT DES MODÈLES SHADOW UNIT…':
     phase==='ready'?'ARMURE TERMINÉE · SAS DISPONIBLE':
     phase==='open'?'SAS OUVERT · ACCÈS À LA TENUE':
     phase==='retrieving'?'TRANSFERT DE LA TENUE · SAS OUVERT':
     phase==='storing'?'RESTITUTION DE L’ARMURE':phase==='equipped'?'TENUE ÉQUIPÉE · CHAMBRE VIDE':
     phase==='error'?'CHARGEMENT IMPOSSIBLE · RELANCER':
     'RÉSERVOIR PRÊT · CHAMBRE VIDE';
   inject.disabled=busy(forgeHero)||wearing(forgeHero)||forgeHero===characterId&&!owned&&!recipe?.enabled;
   inject.textContent=forgeHero!==characterId?'APERÇU · SANS FABRICATION':owned?'RECOMPOSER LA TENUE':'FABRIQUER · '+selected.cost+' NP';
   const returnButton=$('panel-return-outfit');returnButton.hidden=civilMode||!civil||!rig;returnButton.disabled=!canReturnArmor();
   recover.hidden=wearing(forgeHero);
   recover.disabled=forgeHero!==characterId||busy(forgeHero)||!owned||!['ready','open','preview'].includes(phase)||state?.tier!==forgeTier||(!rig&&!stagedRefuge)||!!playerRigPending;
   recover.textContent=phase==='equipped'?'TENUE TRANSFÉRÉE':phase==='preview'&&owned?'ÉQUIPER CETTE TENUE':state?.doorOpen?'SAS OUVERT · ÉQUIPER':'OUVRIR LE SAS & ÉQUIPER';
  }};nanoUI.refresh();
  previewSelection();
 }else if(id==='mission'){
  mountSurfaceChoice(content);
 }else if(id==='briefing'){
  const target=activeBriefingTarget(),brief=refugeBriefingFor(target,characterId);
  content.append(element('p',(contactForLevel(target?.level??20).name)+' a préparé le briefing de l’opération.'));
  content.append(element('p',brief?'Prochaine opération · '+brief.title:'Les opérations de campagne sont consignées à la bibliothèque.'));
  if(brief)content.append(element('p',brief.text));
  if(target?.beat&&target.beat!=='chapter')content.append(element('p','Carte de référence : le plan du chapitre précédent est disponible. L’interlude est présenté dans le briefing.'));
  const picker=element('select');picker.id='briefing-map-level';picker.setAttribute('aria-label','Niveau affiché sur la table');
  const label=element('label','Plan affiché sur la table');label.htmlFor=picker.id;
  const control=element('div','','briefing-map-controls');control.append(label,picker);
  const preview=element('canvas','','briefing-map-preview');preview.setAttribute('role','img');
  const list=element('ol','','briefing-map-zones');list.setAttribute('aria-label','Zones du niveau');
  for(const entry of REFUGE_BRIEFING_MAPS){const option=element('option',entry.label);option.value=entry.id;picker.append(option);}
  function choose(){
   const selected=REFUGE_BRIEFING_MAPS.find(m=>m.id===Number(picker.value));if(!selected)return;
   preview.setAttribute('aria-label','Carte du niveau · '+selected.t);
   list.replaceChildren(...selected.d.map(d=>element('li',d.n)));
   void art.briefingDisplay?.select(selected.id);
  }
  const current=target?.level??art.briefingDisplay?.snapshot().id??1;
  picker.value=String(REFUGE_BRIEFING_MAPS.some(m=>m.id===current)?current:1);
  picker.onchange=choose;content.append(control,preview,list);art.briefingDisplay?.attachPreview(preview);choose();
  if(cycleOn()&&cycleState){
  content.append(primary('VALIDER LE BRIEFING',()=>{if(Number(picker.value)!==cycleState.level){message('Affiche le plan de la prochaine opération.',5);return;}if(changeCycle('brief',cycleState.level)){message('Briefing validé.',5);closePanel();}}));}
  content.append(element('p','Consulter le plan ne lance pas la mission.'));
 }else{
  const rest=action==='rest'||action==='bath',meal=id===CANTEEN_SERVICE_ID;
  if(meal){const menu=canteenMenu(refugeLifePhase(profile.completed));content.append(element('strong',menu.dish+' · '+menu.drink),element('p',menu.note));}
  content.append(element('p',rest?'Une pause à l’abri d’ORDRE régénère la santé et le bouclier. Les nanoparticules restent réservées à la fabrication.':'La station recharge le bouclier, les cellules des armes et les charges à impulsion.'));
  content.append(element('p','Santé '+Math.ceil(game.player.hp)+' / 100 · Bouclier '+Math.ceil(game.player.shield)+' / '+game.shieldCapacity));
  const progress=element('progress','','hub-progress');progress.max=1;progress.value=0;progress.hidden=true;content.append(progress);
  const b=primary(meal?'PRENDRE UN REPAS':rest?'SE REPOSER ET RÉGÉNÉRER':'RECHARGER L’ÉQUIPEMENT',()=>{b.disabled=true;progress.hidden=false;healing={rest,meal,age:0,life:rest?2.6:1.8,startHP:game.player.hp,startShield:game.player.shield,progress,button:b};$('close').disabled=true;});b.dataset.hubRecover=rest?'rest':'charge';content.append(b);
 }
}
let refugeStoryModules=null;
// La porte du sas : partir en mission (carte des chapitres, inchangée) ou sortir prendre l'air dans la vallée.
function mountSurfaceChoice(content){
 $('panel-title').textContent='Porte de départ';
 const box=element('section','','surface-choice');box.setAttribute('aria-label','Choisir la sortie');
 const choice=(id,title,detail,action)=>{const b=element('button');b.type='button';b.id=id;b.append(element('strong',title),element('span',detail));b.onclick=action;box.append(b);return b;};
 const go=choice('surface-mission','PARTIR EN MISSION','Ouvrir la carte et choisir le chapitre.',()=>{void mountRefugeStoryMap(content);});
 choice('surface-libre','SORTIE LIBRE DE LA PLANQUE','Traverser la galerie jusqu’à la vallée. Les gardes tiennent l’entrée.',()=>{
  if(leaving)return;
  saveCurrent();void travel('aegis-mission',valleeURL({characterId,quality:savedQuality,renderer:params.get('renderer'),depuis:'planque'}),'Ouverture du sas de surface…');
 });
 content.replaceChildren(box);go.focus({preventScroll:true});
}
async function mountRefugeStoryMap(content){
 const root=element('section');
 root.id='story-map';root.setAttribute('aria-label','Carte aérienne de l’histoire · Les héritiers du silence');
 root.append(element('p','Chargement de la carte…','sm-loading'));
 content.replaceChildren(root);$('panel').classList.add('refuge-mission-panel');
 try{
  const [{createStoryMap},{campaignStorySource},zone,m03,routes]=await(refugeStoryModules??=Promise.all([
   import('./story-map.js?v=m03-campagne-reconstruite-1-histoire-2-epilogue1-createur-1-interludes-123-gold-beats-1-prison-cote-3'),import('./campaign-story-source.js?v=gold-beats-1-prison-cote-3'),import('./story-start.js'),import('./m03-reconstruction-save.js?v=checkpoint-safe-1'),import('./m21-campaign-route.js?v=interludes-123-1')
  ]).catch(e=>{refugeStoryModules=null;throw e;}));
  if(openedStation!=='mission'||root.parentNode!==content)return;
  const source=campaignStorySource(()=>characterId);
  const openEpilogue=()=>{
   saveCurrent();
   const q=new URLSearchParams({source:'refuge-map',character:characterId,quality:savedQuality||'auto'});
   if(params.get('renderer')==='webgl')q.set('renderer','webgl');
   location.assign('./epilogue.html?'+q);
  };
  const departInterlude=route=>{
   if(leaving)return;
   if(cycleOn()){const t=nextCycleTarget();if(t)return depart(t.level);return;}
   const prefs=new URLSearchParams(params);prefs.set('quality',savedQuality||'auto');
   saveCurrent();void travel('aegis-mission',route(characterId,prefs),'Ouverture du sas de surface…');
  };
  const map=createStoryMap(root,{
   ...source,startMode:()=>source.maps.find(m=>m.n===nextHideoutChapter(profile))?.mode,
   onInterlude:()=>departInterlude(routes.sablesCampaignURL),onSignature:()=>departInterlude(routes.signatureCampaignURL),
   onPrison:({histoire})=>{if(histoire&&cycleOn()){const t=nextCycleTarget();if(t)return depart(t.level);return;}const prefs=new URLSearchParams(params);prefs.set('quality',savedQuality||'auto');saveCurrent();void travel('aegis-mission',prisonCampaignURL(characterId,prefs,{storage:localStorage,replay:!histoire}),'Ouverture du sas de surface…');},
   onCounterattack:({histoire,reprise})=>{if(cycleOn()){const t=nextCycleTarget();if(t)return depart(t.level);return;}if(alerte){closePanel();message('L’échelle du sommet est au bout de la rue des Passerelles.',7);}else{saveCurrent();location.assign((histoire&&!reprise?alerteURL:contreAttaqueURL)(characterId,params));}},
   onBack:closePanel,onPrequel:()=>{saveCurrent();const q=new URLSearchParams({character:characterId,quality:savedQuality||'auto',source:'refuge-map'});if(params.get('renderer')==='webgl')q.set('renderer','webgl');location.assign('./prequel-jouable.html?'+q);},onEpilogue:openEpilogue,
   onPlay:choice=>{
    // A first story launch from an optionally explored refuge still follows
    // the playable intro. Replay and Creator selections keep their own routes.
    const intro=choice.story&&choice.level===1&&cycleOn()?storyIntroStep(characterId,localStorage):null;
    if(intro){saveCurrent();if(intro==='vallee')location.assign(valleeURL({characterId,quality:savedQuality,renderer:params.get('renderer'),depuis:'film'}));
     else{const q=new URLSearchParams({character:characterId,quality:savedQuality||'auto',source:'refuge-map'});if(params.get('renderer')==='webgl')q.set('renderer','webgl');location.assign('./prequel-jouable.html?'+q);}return;}
    const beat=choice.story?source.pendingBeat():null;
    if(!cycleOn()&&beat?.before===choice.level){const prefs=new URLSearchParams(params);prefs.set('quality',savedQuality||'auto');saveCurrent();return travel('aegis-mission',campaignBeatURL(beat,characterId,prefs,localStorage),'Ouverture du sas de surface…');}
    if(choice.level)depart(choice.level,{choice,source,zone,restart:m03.authorizeM03Restart});
   },
  });
  root.querySelector('.sm-back').textContent='← RETOUR À LA PLANQUE';
  map.open();
 }catch(error){
  if(openedStation==='mission'&&root.parentNode===content)root.replaceChildren(element('p','La carte n’a pas pu être ouverte. Ferme-la et réessaie.','refuge-story-error'));
  console.warn('Planque / carte de campagne',error);
 }
}
// Interlude III : alerte rouge, puis l'échelle du poste de défense.
let alerte=null,montee=0,alerteLampes=[],posteEchelle=null;
function lancerAlerte(){
 if(alerte||!alerteActive(characterId,{params,completed:profile.completed,histoire:readStoryMode(localStorage)==='story',storage:localStorage}))return;
 alerte=creerAlerte(T,{scene,ambiance:decor?.rendu.ambiance,compact:mobileRefuge,contexte:()=>refugeContext});
 decor?.assombrir(.38);for(const [lampe] of alerteLampes)lampe.color.lerp(new T.Color(0xff3a22),.82);
}
async function monterAuPoste(){
 if(leaving)return;
 // En temps normal la trappe reste verrouillée ; une fois l'attaque repoussée, on peut remonter la rejouer.
 if(!alerte){message('Accès au toit condamné. Il ne rouvre qu’en cas d’alerte.',5);return;}
 if(cycleOn()&&!(cycleState?.phase==='deployed'&&cycleState.beat==='ordre-contre-attaque')){message('Prépare ta tenue, tes armes, ta sphère et valide le briefing avant de monter.',7);return;}
 leaving=true;clearMotion();saveCurrent();message('Vers le poste de défense…',6);montee=.001;
 const p=game.player;cameraYaw=Math.atan2(-(ECHELLE.x-p.x),-(ECHELLE.z-p.z));cameraPitch=.28;
 if(vr?.active)await vr.exit().catch(()=>{});
 const voile=document.createElement('div');voile.style.cssText='position:fixed;inset:0;z-index:60;background:#080406;opacity:0;transition:opacity 1.1s ease-in .5s;pointer-events:none';document.body.append(voile);voile.offsetWidth;voile.style.opacity='1';
 await new Promise(resolve=>setTimeout(resolve,1700));
 location.assign(contreAttaqueURL(characterId,params,cycleOn()?{source:'campaign'}:{}));
}
async function travel(door,url,text){
 leaving=true;clearMotion();art.openDoor(door);message(text,6);
 if(vr?.active)await vr.exit().catch(()=>{});
 await new Promise(resolve=>setTimeout(resolve,450));
 location.assign(url);
}
function enterRange(){
 if(leaving)return;
 saveCurrent();return travel('aegis-range',hideoutRangeURL({characterId,renderer:params.get('renderer'),quality:savedQuality}),'Ouverture du stand de tir…');
}
// ---- Sortie libre en véhicule : hangar et vallée dans le même monde, préparés pendant que l'on marche vers les engins (sortie-monde.js).
let sortie=null,sortieEnCours=null,sortieImpossible=false,sortieVoulue=null;
const sortieLibre=()=>!sortieImpossible&&!safeRefuge&&!vr?.active&&!!renderer?.isWebGLRenderer&&!!rdArt?.sas;
function ouvrirSortie(){
 return sortieEnCours??=Promise.all([import('./sortie-monde.js?v=vallee-astc-memoire-4-b03-fix1'),import('./sortie-terrain.js?v=hud-compact-1-pied-1-b03')]).then(([m,regle])=>{ouvrirSortie.regle=regle;
  const profil=()=>({...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},savedQuality,true),preferWebGL:true}),g=profil();
  sortie=m.creerSortie(T,{renderer,canvas,rdArt,profil,sansChauffe:params.has('debug')&&params.has('sanschauffe'),mobile:!!(g.phone||g.tablet),compact:!!(g.phone||g.tablet)||['low','performance'].includes(g.artQuality)||g.economy===true,
   params:()=>({character:characterId,suit:civilMode?'civil':String(armorLevel),quality:savedQuality||'auto'}),environnement:()=>scene.environment,intensite:()=>scene.environmentIntensity??1,
   suivre:p=>{rdArt.update(p,false,clock);rdArt.research.update(p,profile,(cycleOn()?nextCycleTarget()?.level:null)||nextHideoutChapter(profile),characterId);},audio:()=>refugeAudio?refugeContext:null,apresRetour:retourSortie,reposer:reposerRefuge});
  sortie.versSortie=(p,yaw)=>m.joueurVersSortie(p,yaw,rdLocal);if(params.has('debug'))window.__PINK_SORTIE=sortie;return sortie;
 }).catch(error=>{console.warn('Sortie du hangar / monde commun indisponible',error);sortieImpossible=true;return null;});
}
/** Dans la zone B, l'engin le plus proche est préparé d'abord. Sur téléphone, seulement celui dont on s'approche. */
function enginPresent(k){return k==='t01'?rdArt.t01:k==='chasse'?rdArt.chasse:rdArt.goeland;}
function preparerSortie(){
 if(!firstFrameDone||paused||opened||leaving||!sortieLibre())return;
 if(Math.abs((game.player.elevation||0)-RD_ORIGIN.y)>1.5){quitterZoneB(true);return;}
 const l=rdLocal(game.player.x,game.player.z);if(l.z<(mobileRefuge?22:10)||l.z>82||l.x>25||l.x< -33){quitterZoneB(l.z<14||l.z>90||Math.abs(l.x)>32);return;}
 quitterZoneB.depuis=0;
 sortie?.presser(!!sortieVoulue||!!sortirAPied.dit);
 const ordre=[...HANGAR_ACCESS.filter(s=>enginPresent(s.hangarVehicle)).map(s=>[s.hangarVehicle,s]),...(rdArt.t01?[['t01',HANGAR_FOOT]]:[])].map(([k,s])=>[k,Math.hypot(game.player.x-s.x,game.player.z-s.z)]).sort((a,b)=>a[1]-b[1]);
 const intention=rdDeparturePreparation(l,ordre,{mobile:mobileRefuge,requested:sortieVoulue?.kind,foot:!!sortirAPied.dit,accessKind:!moving&&near?.hangarVehicle&&nearHangarAccess(game.player,near)?near.hangarVehicle:null,ready:k=>!!sortie?.pret(k)});
 if(!intention.prepareDecor)return;
 if(mobileRefuge&&refugeCache&&rdMainOcclusion&&(!refugeAuRepos||reposerRefuge.retour)){reposerRefuge.retour=false;refugeAuRepos=mettreAuRepos([decor?.root,...rdMainOcclusion.noeuds],renderer,refugeAuRepos);}
 if(mobileRefuge&&!preparerSortie.decor){preparerSortie.decor=true;void ouvrirSortie().then(s=>s?.approcher());}
 if(preparerSortie.occupe||!intention.kind)return;const suivant=intention.kind;
 preparerSortie.occupe=true;void ouvrirSortie().then(s=>s?.preparer(suivant)).then(j=>{if(!j)sortieImpossible=true;}).finally(()=>{preparerSortie.occupe=false;if(sortieVoulue?.kind===suivant)enterHangar(suivant,sortieVoulue.poste,sortieVoulue.dePupitre);else if(sortieVoulue)preparerSortie();});
}
/** Sur téléphone, la mémoire de la sortie est rendue quand on s'éloigne pour de bon (6 s). */
function quitterZoneB(loin){
 if(!mobileRefuge||!sortie||!loin||preparerSortie.occupe){quitterZoneB.depuis=0;return;}
 const t=performance.now();quitterZoneB.depuis||=t;if(t-quitterZoneB.depuis>6000){quitterZoneB.depuis=0;sortie.liberer();}
}
/** Téléphone : dès la zone B, sas fermé, le salon et les galeries (que rien ne montre) rendent leurs géométries et leurs textures AVANT que la vallée
 *  et l'engin ne se chargent. Sans cela les deux mondes tenaient ensemble en mémoire et iOS fermait la page à l'embarquement.
 *  Elles reviennent une par image quand on repart vers le sas. */
let refugeAuRepos=null,refugeCache=false,refugeCacheC=false,refugeCacheCDepuis=null;
function reposerRefuge(oui){if(oui){rdArt?.nanoRoom?.releaseVisuals();refugeAuRepos=mettreAuRepos(scene,renderer,refugeAuRepos);}}
function refugeRevient(){return !!refugeAuRepos&&!refugeCacheC&&(!refugeCache||rdLocal(game.player.x,game.player.z).z<18);}
function reprendreTextures(){if(reposerRefuge.retour&&!refugeAuRepos.reprendre(renderer,1)){refugeAuRepos=null;reposerRefuge.retour=false;}}
function lancerSortie(kind,poste='pilote'){
 const spheres=kind==='t01'?rdArt.t01.snapshot():hangarSpheres(sessionStorage,characterId,kind),joueur=sortie.versSortie(game.player,cameraYaw);
 if(opened)closePanel();saveCurrent();clearMotion();refugeVoice?.stop();heroAudio.stop();$('notice').hidden=true;
 leaving=true;paused=true;if(!sortie.entrer(kind,{joueur,spheres,poste,tenue:civilMode?'civil':armorLevel,equipement:{sante:game.player.hp,bouclier:game.player.shield,niveau:Math.max(1,nextHideoutChapter(profile)||1),armes:[...game.hideoutLoadout],arme:game.weaponIndex}})){leaving=paused=false;return false;}
 // La boucle du refuge s'arrête ici : sans cela sa ventilation et ses voix nous suivraient dans la vallée.
 refugeFlares?.hide();updateRefugeAudio(0,false,cameraYaw,false);vieSonore?.vider();return true;
}
function retourSortie({genre,spheres,joueur,range}){
 const p=joueur&&navigation.free(joueur.x,joueur.z,joueur.elevation)?joueur:hangarArrival({kind:genre});
 Object.assign(game.player,{x:p.x,z:p.z,elevation:p.elevation,vx:0,vz:0,crouched:false});cameraYaw=p.yaw||0;cameraPitch=0;
 if(genre==='t01'){for(const id of ['gaby','cara'])if(rdArt.t01.snapshot()[id]!==spheres[id])rdArt.t01.command(id);}saveHangarSpheres(sessionStorage,characterId,genre,spheres);
 leaving=paused=false;previous=0;clearMotion();syncRefugeShadows();setView(readPreferredView()==='third'?'third':'visit');updatePlayerCamera();
 if(range)message(genre==='t01'?'L’équipe du hangar regare le T-01 à sa place.':genre==='chasse'?'Shaheen C de retour en B03.':'L’équipe du hangar range le Shaheen à sa place.',5);
}
/** Les accès qui ne servent qu'à la page de secours (casque VR, moteur sans WebGL) ne se montrent pas quand la sortie est directe. */
function stationUtile(s){return s.id!==HANGAR_OUTER_ACCESS.id&&s.id!==SHAHEEN_STATION.id||!sortieLibre();}
/** À pied devant la porte de la vallée : le monde commun prend la main et la porte s'ouvre d'elle-même. */
function sortirAPied(){
 if(leaving||paused||opened||!firstFrameDone||!rdArt?.t01||!sortieLibre()||Math.abs((game.player.elevation||0)-RD_ORIGIN.y)>.6)return;
 const l=rdLocal(game.player.x,game.player.z);if(!rdAtExitApproach(l)){sortirAPied.dit=false;return;}
 if(sortie?.pret('t01')){sortirAPied.dit=false;lancerSortie('t01','pied');return;}
 if(!sortirAPied.dit){sortirAPied.dit=true;message('La porte de la vallée se déverrouille…',8);}preparerSortie();
}
async function enterHangar(kind,poste='pilote',dePupitre=false){
 if(leaving||!rdArt?.sas)return;
 if(kind!=='foot'&&sortieLibre()){
  if(!enginPresent(kind))return;
  if(dePupitre&&opened)closePanel();
  if(sortie?.pret(kind)){const demande=sortieVoulue?.kind===kind;sortieVoulue=null;if(demande&&!dePupitre&&!HANGAR_ACCESS.some(a=>a.hangarVehicle===kind&&nearHangarAccess(game.player,a)))return;if(opened||paused)return;if(lancerSortie(kind,poste))return;}
  else{sortieVoulue={kind,poste,dePupitre};message(kind==='t01'?'Mise sous tension du T-01…':kind==='chasse'?'Mise en route du Shaheen C…':'Mise en route du Shaheen…',12);preparerSortie();return;}
 }
 const gate=rdArt.hangar.snapshot();
 if(kind==='foot'&&!hangarSealed(gate)){return;}
 if(kind!=='foot'&&!enginPresent(kind))return;
 const player=game.player,spheres=kind==='t01'?rdArt.t01.snapshot():hangarSpheres(sessionStorage,characterId,kind);
 const trip=createHangarTrip(sessionStorage,{kind,hero:characterId,suit:civilMode?'civil':armorLevel,quality:savedQuality,renderer:params.get('renderer'),gate,player,spheres,debug:params.has('debug'),safeRefuge:params.get('safe')==='1'});
 if(!trip){message('Approche du point d’accès physique de la porte ou du véhicule.',4);return;}
 if(!vr?.active&&opened)closePanel();saveCurrent();leaving=true;clearMotion();message(kind==='foot'?'Porte de la vallée…':kind==='t01'?'Accès conducteur du T-01…':kind==='chasse'?'Accès au cockpit du Shaheen C…':'Accès à la rampe du Shaheen…',6);
 const veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;z-index:65;background:#0b080d;opacity:0;transition:opacity .28s ease;pointer-events:none;display:grid;place-items:end center;padding:8vh 20px;color:#e4e9eb;font-weight:700;text-shadow:0 2px 6px black';
 if(kind==='foot'){veil.style.backgroundImage='linear-gradient(transparent 25%,#090a0ed9),url(./assets/aegis-rd/sas-loading.webp?v=1)';veil.style.backgroundSize='cover';veil.style.backgroundPosition='center';veil.textContent='SORTIE VALLÉE';}
 document.body.append(veil);veil.offsetWidth;veil.style.opacity='1';await new Promise(r=>setTimeout(r,300));
 // The first scene handoff takes place at the same parked vehicle/access point
 // and preserves the actor coordinate. No automatic movement to the outside.
 location.assign(trip.url);
}
function enterShaheen(){
 if(leaving||!rdArt?.shaheenStation||!nearShaheenStation(game.player)||!navigation.inRoom(game.player,SHAHEEN_STATION.room))return;
 if(!vr?.active)closePanel();saveCurrent();
 return travel(SHAHEEN_STATION.id,shaheenEssaiURL({characterId,suit:civilMode?'civil':armorLevel,quality:savedQuality,renderer:params.get('renderer')}),'Essai du Shaheen · vallée…');
}
function enterT01(poste){
 if(leaving)return;
 const {gaby,cara}=rdArt.t01.snapshot();if(!vr?.active)closePanel();saveCurrent();
 return travel('rd-t01',essaiURL({characterId,poste,gaby,cara,suit:civilMode?'civil':armorLevel,quality:savedQuality,renderer:params.get('renderer')}),'Simulateur du T-01…');
}
function enterNoxLab(){
 if(leaving)return;
 saveCurrent();
 const q=new URLSearchParams({mode:'noxlab',character:'nox',source:'refuge-nox'});
 if(params.get('renderer')==='webgl')q.set('renderer','webgl');
 return travel('aegis-range','./index.html?'+q,'Ouverture du laboratoire de NOX…');
}
function depart(level,map=null){
 if(leaving)return;
 if(cycleOn()){const expected=nextCycleTarget();if(!expected){message('La campagne est terminée. Utilise Rejouer pour reprendre une mission.',6);return;}
  if(expected.level!==level&&!(expected.beat==='creuset'&&level===2)){message('Sélectionne la suite de l’histoire.',6);return;}
  if(expected.beat!=='chapter'){if(!confirmCycleDeparture(expected.level,expected.beat))return;const beat=campaignStorySource(()=>characterId).pendingBeat();const prefs=new URLSearchParams(params);prefs.set('quality',savedQuality||'auto');return travel('aegis-mission',campaignBeatURL(beat,characterId,prefs,localStorage),'Départ de la mission…');}
 }
 const resume=map?!!map.source.save(level):!profile.completed.includes(level)&&level===profile.lastChapter;
 let url=chapterURL(level,{characterId,renderer:params.get('renderer'),quality:savedQuality,resume});
 if(!url)return;
 if(map?.choice?.fresh)url=fromStart(url,level,level===3?map.restart?.(characterId):null);
 const launch=dest=>{
  if(cycleOn()&&!new URL(dest,location.href).searchParams.has('creator')&&!confirmCycleDeparture(level))return;
  saveCurrent();
  if(!cycleOn()&&!prepareHideoutDeparture(game,{level,armorLevel})){message('La préparation n’a pas pu être sauvegardée. Réessaie avant de quitter la planque.',7);return;}
  const selected=map?.choice;
  if(selected?.startable&&map.zone.zoneStartSupported(level)){
   const prep=map.zone.prepareZoneStart({level,hero:characterId,stage:selected.stage,ids:selected.ids,storage:localStorage});
   if(prep.reason==='storage'){message('La zone n’a pas pu être sauvegardée. Réessaie avant de partir.',7);return;}
   if(prep.reason!=='unsupported'){
    const next=new URL(dest,location.href);
    if(prep.resume)next.searchParams.set('resume','1');else next.searchParams.delete('resume');
    dest=next.href;
   }
  }
  return travel('aegis-mission',dest,'Ouverture du sas de surface…');
 };
 if(chooseCreatorLaunch(url,{onPlay:dest=>launch(dest.href),onControl:dest=>travel('aegis-mission',dest.href,'Ouverture du contrôle du niveau…')}))return;
 return launch(url);
}
let vieSonore=null,viePlan=0,vieCle='';
let refugeAudio=null,refugeContext=null,refugeAcoustics=null,refugeReverb=null,refugeCrouch=false,refugeJump=false,lastRefugeWeapon=null;
refugeVoice=createCampaignVoicePlayer({getContext:()=>refugeContext,enabled:()=>!!refugeAudio&&!paused&&!leaving&&!document.hidden});
window.addEventListener('pagehide',e=>{if(e.persisted)refugeVoice.stop();else refugeVoice.dispose();});
const heroAudio=createHeroCapabilityAudio(()=>refugeContext?.state==='running'?refugeContext:null);
function focusedDoorPanel(yaw=cameraYaw){
 return ['visit','third'].includes(view)||vr?.active?art.doorPanelTarget(game.player,yaw):null;
}
function operateDoorPanel(panel,yaw=cameraYaw){
 // The action's target is checked again on press, so an old prompt cannot
 // open a door when the player has turned away or is on another floor.
 if(!panel?.door||focusedDoorPanel(yaw)?.door!==panel.door)return false;
 const door=art.layout.doors.find(d=>d.id===panel.door);
 const coordinates=Number.isFinite(panel.x)&&Number.isFinite(panel.z)?panel:door;
 if(coordinates)playWorldControl(refugeContext,{...coordinates,kind:'access'},{player:game.player,yaw,blocked:(a,b)=>game.blocked(a,b),destination:refugeReverb?.input});
 art.openDoor(panel.door);return true;
}
function interactRefuge(){
 if(training)stopTraining();
 else if(near?.door)operateDoorPanel(near);
 else if(near?.salonSpeaker){if(nearbySalonSpeaker()?.channel===near.channel)toggleSalonSpeaker();}
 else if(near?.gab)openGabTalk();
 else if(near?.gabSeat){if(gabSeated)standFromGabSofa();else if(!sitByGab())message('Le coussin est encore occupé.',4);}
 else if(near)openStation(near.id);
}
// Sac de frappe de la salle de sport : même combo que dans les niveaux, un coup par appui, à mains nues. Rien d'autre n'est frappable ici.
const bagPlace=()=>{const {x,z}=apartmentPoint('gym',BAG_SITE);return {x,z};};
let strikeLimbs=null,worldStrike=null,lastSwing=null;
const clearStrikeTrails=()=>{strikeLimbs?.clear();worldStrike?.clear();};
document.addEventListener('pw-hud-overlay',clearStrikeTrails);document.addEventListener('visibilitychange',clearStrikeTrails);window.addEventListener('blur',clearStrikeTrails);
function nearBag(){const b=game?.meleeDummies?.[0];return b&&navigation.inRoom(game.player,'gym')&&Math.hypot(game.player.x-b.x,game.player.z-b.z)<2.5?b:null;}
function canStrikeBag(){return ready&&!paused&&!opened&&!training&&!leaving&&!vr?.active&&!refugeMenuOpen()&&['visit','third'].includes(view)&&!!nearBag();}
function strikeBag(){
 if(!canStrikeBag())return false;
 const b=nearBag(),p=game.player,dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz)||1;
 path=[];destination=null;
 // Le héros se tourne vers le sac ; en FPS la vue se cale dessus, en 3P seulement s'il lui tournait le dos.
 p.yaw=Math.atan2(-dx,-dz);const gap=Math.atan2(Math.sin(p.yaw-cameraYaw),Math.cos(p.yaw-cameraYaw));if(Math.abs(gap)>(view==='visit'?.1:.6))cameraYaw+=gap;
 return meleeCombo(game,{x:dx/d,z:dz/d});
}
function updateBagStrike(dt){
 if(civil&&civilMode&&navigation.inRoom(game.player,'gym'))void civil.prepareCombo?.();// prêt avant le premier coup, téléphone compris
 const swing=game.meleeDummies?.[0]?.swing;
 if(swing&&swing!==lastSwing){lastSwing=swing;fitnessProps?.strikeBag?.(swing);if(refugeAudio)playLaserImpact(refugeContext,{surface:'fabric',power:swing.kind==='kick'?1.5:1});}
 if(visit&&!vr?.active&&(strikeLimbs||game.meleeAt>0)){if(!visit.parent)scene.add(visit);strikeLimbs??=createMeleeLimbFX(T,{camera:visit,renderer,getModel:()=>({root:{visible:view!=='visit'},equipmentLevel:game.suitStage||1}),getCivil:()=>civilMode,canControl:()=>!paused&&!opened&&!training&&!leaving&&!vr?.active});strikeLimbs.update(game,dt);}
 if(visit&&(worldStrike||game.meleeAt>0)){worldStrike??=createWorldStrikeFX(T,{scene,camera:third,getModel:()=>civilMode?civil:rig?.model,getCivil:()=>civilMode});worldStrike.update(game,dt,view==='third'&&!vr?.active&&!paused&&!opened&&!training&&!leaving);}
}
function refugeHudAction(kind){
 if(!ready||paused||opened||training||leaving||!['visit','third'].includes(view))return;
 if(kind==='interact')interactRefuge();
 else if(kind==='reload')game.reload();
 else if(kind==='next'){game.cycleWeapon();saveCurrent();}
 else if(kind==='crouch')refugeCrouch=true;
 // The refuge is a safe hub. Live fire, melee and charges belong to the actual range.
}
function refugeMenuOpen(){return $('refuge-menu').open;}
function setRefugeMenu(open){
 const menu=$('refuge-menu'),toggle=refugePause?.refugeButton;
 if(open===menu.open)return;
 if(open){
  if(!ready||opened||paused||leaving||vr?.active)return;
  clearMotion();heroAudio.stop();menu.showModal();
 }else menu.close();
 document.body.classList.toggle('refuge-menu-open',open);
 toggle?.setAttribute('aria-expanded',String(open));
}
function refreshRefugeHud(){
 if(!ready||!game)return;
 refreshCycleHUD();
 const blocked=!!(paused||opened||leaving||vr?.active);
 $('refuge-hud').hidden=blocked;document.body.classList.toggle('refuge-ui-blocked',blocked);
 $('civil-outfit').disabled=(!rig&&!stagedRefuge)||(!civilMode&&!rig&&!arrivalArmorPending)||armorTransferBusy();
 syncHelmet();
 const interactive=!paused&&!opened&&!training&&!leaving&&!refugeMenuOpen()&&view!=='portrait'&&view!=='drone';
 const strike=$('refuge-strike'),strikable=interactive&&canStrikeBag();if(strike.hidden===strikable)strike.hidden=!strikable;
 const action=$('action'),returning=near?.id===returnStation?.id,isZoz=near?.id===ZOZ_STATION.id;
 action.classList.toggle('zoz-consult',isZoz);action.classList.toggle('embarquer',!!near?.hangarVehicle&&near.hangarVehicle!=='foot');
 action.hidden=!interactive||!near;
 action.disabled=returning&&!(canReturnArmor()||!civilMode&&!armorTransferBusy());
 action.classList.toggle('outfit-return',returning);
 const actionLabel=action.querySelector('span');
 if(near?.nanoAccess&&rdArt?.nanoRoom)near.action=rdArt.nanoRoom.hint(near.nanoAccess==='exit');
 // The normal icon-only campaign controls remain untouched. Only the access
 // action while N-07 is actually preparing shows its live progress label.
 action.classList.toggle('nano-loading',!!near?.nanoAccess&&near.nanoAccess==='entry'&&near.action.startsWith('Chargement N-07'));
 if(near&&cycleOn()&&near.id==='charge-'+sphereFor(characterId)){near.action=cycleState?.sphere?'Déposer la sphère':'Récupérer la sphère';}
 if(near&&actionLabel.textContent!==near.action){actionLabel.textContent=near.action;action.setAttribute('aria-label',near.action);action.title=near.action;}
 const jump=$('refuge-jump'),jumpLabel=game.player.doubleJumpEnabled===true?'Double saut':'Sauter';
 if(jump.getAttribute('aria-label')!==jumpLabel){jump.setAttribute('aria-label',jumpLabel);jump.title=jumpLabel;}
 const status=[Math.ceil(game.player.hp),Math.ceil(game.player.shield),game.shieldCapacity,game.nano.profile.balance].join(':');
 if(status!==lastStatus){
  lastStatus=status;
  const hp=Math.ceil(game.player.hp),shield=Math.ceil(game.player.shield);
  $('refuge-hp').textContent=hp;$('refuge-shield').textContent=shield;
  $('refuge-hp-bar').style.setProperty('--fill',clamp(game.player.hp,0,100)+'%');
  $('refuge-shield-bar').style.setProperty('--fill',(clamp(game.player.shield/(game.shieldCapacity||1),0,1)*100)+'%');
  $('vitals').setAttribute('aria-label',hp+' points de vie, '+shield+' points de bouclier');
  $('nanites').textContent=game.nano.profile.balance+' NP';
 }
 if(interactive){
  if(lastRefugeWeapon!==game.weaponIndex){if(lastRefugeWeapon!==null)saveCurrent();lastRefugeWeapon=game.weaponIndex;}
  if(armorLevel!==game.nano.profile.equippedSuit)syncEquippedArmor();
 }
}
// Un poste ne bloque le passage que si quelqu'un s'y tient ; personne ne se referme sur le joueur.
let postesMobiles=null;
function occuperPostes(){
 postesMobiles??=art.layout.colliders.filter(c=>c.mobile);const gens=art.residentOccupants?.()??[],p=game.player;
 for(const c of postesMobiles){const la=gens.some(q=>q.role!=='walk'&&Math.hypot(q.x-c.x,q.z-c.z)<.35&&Math.abs(q.y-c.y)<.5);
  c.noCollision=!la||!!c.noCollision&&Math.hypot(p.x-c.x,p.z-c.z)<.72&&Math.abs((p.elevation||0)-c.y)<1.5;}
}
function updateRefugeAudio(dt,active,yaw,walking){
 if(paused||leaving||document.hidden||!refugeAudio)refugeVoice?.stop();
 const p=game.player;
 const room=refugeRoom(p,{apartmentV3:true});
 updateSalonStereo(p,yaw,active);
 refugeReverb?.update(room,active);
 refugeAudio?.update(dt,{active,position:p,moving:walking,grounded:p.grounded,elevation:p.elevation,crouched:p.crouched,shelter:room==='district-street'?.62:room==='cour'?.70:.97,yaw,surface:refugeSurface(p,{apartmentV3:true}),stepLength:civilMode&&view==='third'?civil?.stepLength||0:0});
 refugeAcoustics?.update(dt,{active,player:p,yaw,obstacles:game.obstacles||[...art.layout.colliders,...art.doorColliders],trace:segmentBox,doors:art.doors()});
 if(vieSonore){
  if((viePlan-=dt)<=0){
   viePlan=3;const phase=refugeLifePhase(profile.completed),periode=refugeDayPeriod(),cle=phase+periode+profile.completed.length;
   if(cle!==vieCle){vieCle=cle;vieSonore.planifier({phase,periode,faits:profile.completed,habitants:[...planRefugeResidents(AEGIS_ROUTINE_RESIDENTS,phase,periode).values()],pieceDe:q=>refugeRoom(q,{apartmentV3:true})});}
  }
  // Une voix, une scène ou un menu passe toujours devant ; pendant l'alerte, le refuge se tait.
  const retrait=alerte?0:refugeVoice?.active||sphereConversation.snapshot().running?.3:salonDucked?.35:opened?.6:1;
  vieSonore.update(dt,{active,player:p,yaw,piece:room,retrait});
 }
}
function unlockRefugeAudio(){
 if(!ready)return;
 if(refugeAudio){if(refugeContext?.state==='suspended')void refugeContext.resume?.().catch(()=>{});return;}
 try{
  const settings=JSON.parse(localStorage.getItem('rosee-settings')||'{}');if(settings.sound===false)return;
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  refugeContext=window.__PINKWAR_BOOT_AUDIO||new Context();
  void refugeContext.resume?.().catch(()=>{});
  allegerVent(refugeContext);
  refugeReverb=createRefugeReverb(refugeContext);
  refugeAudio=createAmbience(refugeContext,{chapter:'hideout',footsteps:createSurfaceSteps(refugeContext,{surfaces:[...SOLS_DU_REFUGE,'creak'],level:1.45}),localVentilation:true,destination:refugeReverb.input});
  refugeAcoustics=createRefugeAcoustics(refugeContext,{destination:refugeReverb.input,doors:art.layout.doors,apartmentV3:true});
  vieSonore=createVieSonore(refugeContext,{destination:refugeReverb.input});
 }catch(error){console.warn('Planque / ambiance',error);}
}
function bindWorld(){
 window.addEventListener('pointerdown',unlockRefugeAudio,{passive:true});window.addEventListener('keydown',unlockRefugeAudio);
 window.addEventListener('pagehide',()=>{heroAudio.stop();salonStereo?.dispose();salonStereo=null;refugeAudio?.dispose();refugeAcoustics?.dispose();vieSonore?.dispose();vieSonore=null;refugeReverb?.dispose();refugeAudio=null;refugeAcoustics=null;refugeReverb=null;});
 const menu=$('refuge-menu');
 $('recall-hall-spheres').onclick=()=>void recallHallSpheres();
 $('refuge-menu-close').onclick=()=>setRefugeMenu(false);
 menu.addEventListener('cancel',e=>{e.preventDefault();setRefugeMenu(false);});
 menu.addEventListener('click',e=>{
  if(e.target!==menu)return;
  const r=menu.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)setRefugeMenu(false);
 });
 for(const id of ['view','overview-view','drone-view','civil-portrait','vr'])$(id).addEventListener('click',()=>setRefugeMenu(false),{capture:true});
 $('panel-return-outfit').onclick=requestOutfitReturn;
 $('drone-view').onclick=enterDrone;$('drone-frame').onclick=frameDrone;
 $('drone-speed').oninput=e=>{droneSpeed=Number(e.target.value);};$('drone-photo').onclick=()=>{droneCapture=true;};
 for(const b of document.querySelectorAll('[data-drone-lift]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);droneLift=Number(b.dataset.droneLift);};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>{droneLift=0;});
 }
 $('close').onclick=closePanel;$('panel').addEventListener('cancel',e=>{e.preventDefault();closePanel();});$('retry').onclick=()=>location.reload();
 $('view').onclick=()=>selectPlayView(view==='visit'?'third':'fps');
 $('overview-view').onclick=()=>setView(view==='overview'?lastPlayView:'overview');
 refugePause=mountRefugePause({
  title:characterId.toUpperCase()+' / LA PLANQUE',canvas,
  canOpen:()=>ready&&!opened&&!leaving&&!vr?.active&&!fractureTV?.active&&(view!=='drone'||paused||explicitPause),
  onPause:pauseRefugeWorld,onResume:resumeRefugeWorld,
  onHome:()=>{saveCurrent();location.assign('./index.html');},
  onVR:()=>{if(!$('vr').hidden)$('vr').click();},
  view:{getView:()=>lastPlayView==='visit'?'fps':'third',onSelect:selectPlayView},
  quality:()=>savedQuality,
  applyQuality:quality=>{
   savedQuality=quality;resize(graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:params.get('renderer')},savedQuality));
  },
  commands:$('refuge-pause-commands'),toggleSlot:$('refuge-pause-slot'),onOpenRequest:pauseHideout,onRefuge:()=>setRefugeMenu(true)
 });
 $('pause-button').onclick=pauseHideout;
 $('civil-outfit').onclick=async()=>{
  if(civilMode||!returnStation){setRefugeMenu(false);chooseStation('outfits');return;}
  if(arrivalArmorPending&&!rig){message('Préparation de la tenue…',6);if(!await equipArrivalArmor()){message('Tenue indisponible. Réessaie.',5);return;}}
  if(!canReturnArmor()){message('Attends la fin du transfert de la tenue.');return;}
  requestOutfitReturn();
 };
 $('civil-portrait').onclick=()=>{if(!civilMode)return;setView(view==='portrait'?lastPlayView:'portrait');};
 const pointers=new Map();let pinch=0;
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{if(opened||paused||refugeMenuOpen()||e.button!==0)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,touch:e.pointerType!=='mouse'});
  if(e.pointerType!=='mouse'&&pointers.size===1&&e.clientX>=innerWidth*.5&&['visit','third','drone'].includes(view))refugeLook.start(e.pointerId,e.clientX,e.clientY,innerWidth);
  if(pointers.size>1){refugeLook.reset();const p=[...pointers.values()];for(const q of p)q.moved=true;if(pointers.size===2)pinch=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);}});
 canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p||opened||paused||refugeMenuOpen())return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(Math.hypot(p.x-p.startX,p.y-p.startY)>7)p.moved=true;
  if(pointers.size===2&&view==='overview'){const a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinch>0){overview.zoom=clamp(overview.zoom*d/pinch,.7,2.5);overview.updateProjectionMatrix();}pinch=d;for(const q of pointers.values())q.moved=true;}
  else if(pointers.keys().next().value!==e.pointerId)return;
  else if(view==='drone'||view==='visit'||view==='third'){
   if(p.touch&&!refugeLook.active)return;
   const look=p.touch?refugeLook.move(e.pointerId,e.clientX,e.clientY):null;
   const yaw=look?look.fineX*TOUCH_LOOK_YAW:dx*(view==='drone'?.005:.004);
   const pitch=look?look.deltaY*TOUCH_LOOK_PITCH:dy*(view==='drone'?.005:.003);
   if(view==='drone'){drone.rotation.y-=yaw;drone.rotation.x=clamp(drone.rotation.x-pitch,-1.47,1.35);}
   else{cameraYaw-=yaw;cameraPitch=clamp(cameraPitch-pitch,-.65,.3);}
  }
 });
 canvas.addEventListener('pointerup',e=>{const p=pointers.get(e.pointerId);refugeLook.end(e.pointerId);pointers.delete(e.pointerId);if(pointers.size<2)pinch=0;if(!p||p.moved||opened||paused||refugeMenuOpen()||view==='portrait'||view==='drone')return;mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mouse,camera);const hit=ray.intersectObject(art.root,true).find(({object})=>{for(let node=object;node;node=node.parent)if(!node.visible)return false;return true;});if(hit){let speaker=hit.object;while(speaker&&speaker.userData.salonSpeakerChannel===undefined)speaker=speaker.parent;if(speaker){if(['visit','third'].includes(view)&&nearbySalonSpeaker(cameraYaw,speaker.userData.salonSpeakerChannel))toggleSalonSpeaker();return;}let terminal=hit.object;while(terminal&&!terminal.userData.nanoWorkshopFamily)terminal=terminal.parent;if(terminal){workshopFamily=workshopFocus=terminal.userData.nanoWorkshopFamily;chooseStation('workshop');return;}const walk=navigation.walkPoint?.(hit.point);const targetY=walk?.elevation??hit.point.y;const s=art.layout.stations.filter(s=>Math.abs((s.y||0)-targetY)<(walk?.elevation>0 ? .46 : 1.75)).map(s=>({s,d:Math.hypot(s.x-hit.point.x,s.z-hit.point.z)})).sort((a,b)=>a.d-b.d)[0];if(s?.d<3){chooseStation(s.s.id);return;}if(walk)navigate(walk);return;}floor.constant=-(game.player.elevation||0);if(ray.ray.intersectPlane(floor,floorPoint)){const walk=navigation.walkPoint?.(floorPoint);if(walk)navigate(walk);}});
 for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{refugeLook.end(e.pointerId);pointers.delete(e.pointerId);if(pointers.size<2)pinch=0;});
 const clearPointers=()=>{refugeLook.reset();pointers.clear();pinch=0;};
 for(const name of ['blur','pagehide','orientationchange'])window.addEventListener(name,clearPointers);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearPointers();});
 for(const name of ['touchend','touchcancel'])document.addEventListener(name,e=>{
  if(e.touches?.length!==0)return;
  // If Safari drops pointerup, clear the former touches after allowing the normal tap handler to run.
  const stale=[...pointers].filter(([,p])=>p.touch);
  if(stale.length)setTimeout(()=>{
   for(const [id,p] of stale)if(pointers.get(id)===p){refugeLook.end(id);pointers.delete(id);}
   if(pointers.size<2)pinch=0;
  },0);
 },{passive:true,capture:true});
 canvas.addEventListener('wheel',e=>{if(opened||paused)return;if(view==='drone'){e.preventDefault();droneSpeed=clamp(droneSpeed*Math.exp(-e.deltaY*.002),2,30);$('drone-speed').value=String(droneSpeed);return;}if(view==='overview'){e.preventDefault();overview.zoom=clamp(overview.zoom*Math.exp(-e.deltaY*.001),.7,2.5);overview.updateProjectionMatrix();}},{passive:false});
 window.addEventListener('keydown',e=>{if(sortie?.actif||fractureTV?.active||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName))return;if(e.code==='Escape'){if(e.defaultPrevented)return;e.preventDefault();if(refugeMenuOpen())setRefugeMenu(false);else if(view==='drone'){clearMotion();setView('overview');}else if(opened)closePanel();else if(paused)resumeHideout();else pauseHideout();return;}if(opened||paused||refugeMenuOpen())return;if(e.code==='KeyV'&&!e.repeat){selectPlayView(lastPlayView==='visit'?'third':'fps');return;}if(e.code==='KeyN'&&!e.repeat){helmetVisor?.toggle();return;}if(e.code==='KeyX'&&!e.repeat){strikeBag();return;}if(['Space','KeyJ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(!e.repeat&&view!=='drone'){if(e.code==='Space'||e.code==='KeyJ')refugeJump=true;if(e.code==='KeyC')refugeCrouch=true;}if(e.code==='KeyF'&&!e.repeat&&view!=='drone'){interactRefuge();}});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',clearMotion);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearMotion();});
 const stick=$('stick'),knob=stick.querySelector('i');let stickPointer=null;
 const steer=e=>{const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dz=e.clientY-r.top-r.height/2,max=r.width*.34,n=Math.max(1,Math.hypot(dx,dz)/max);touch.x=dx/(n*max);touch.z=dz/(n*max);knob.style.transform='translate('+touch.x*max+'px,'+touch.z*max+'px)';};
 stick.onpointerdown=e=>{if(opened||paused||refugeMenuOpen())return;stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e);};stick.onpointermove=e=>{if(!paused&&!opened&&!refugeMenuOpen()&&e.pointerId===stickPointer)steer(e);};for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,e=>{if(e.pointerId===stickPointer){stickPointer=null;touch.x=touch.z=0;knob.style.transform='';}});
 const jumpButton=$('refuge-jump');
 jumpButton.onpointerdown=e=>{if(opened||paused||training||refugeMenuOpen()||leaving||!['visit','third'].includes(view))return;jumpButton.setPointerCapture(e.pointerId);touch.jump=true;refugeJump=true;};
 for(const name of ['pointerup','pointercancel','lostpointercapture'])jumpButton.addEventListener(name,()=>{touch.jump=false;});
 jumpButton.onclick=e=>{if(e.detail===0)refugeJump=true;};
 $('action').onclick=interactRefuge;$('refuge-strike').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();strikeBag();});$('refuge-strike').onclick=e=>{if(!e.detail)strikeBag();};$('fitness-stop').onclick=()=>stopTraining();
 window.addEventListener('resize',()=>resize(graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:params.get('renderer')},savedQuality)));
}
const fitnessAnchor=id=>id==='dumbbells'?{...FITNESS_PROGRAMS[id].anchor,...GYM_DUMBBELLS}:apartmentPoint('gym',FITNESS_PROGRAMS[id].anchor);
function updatePlayerCamera(){
 if(view==='third'){
  const live=game.player,p=training?fitnessAnchor(training.id):gabSeatBlend>.01?{x:live.x+(GAB_PLAYER_SOFA.x-live.x)*gabSeatBlend,z:live.z+(GAB_PLAYER_SOFA.z-live.z)*gabSeatBlend,elevation:live.elevation-.40*gabSeatBlend}:live,sy=Math.sin(cameraYaw),cy=Math.cos(cameraYaw),distance=2.55;
  const y=(p.elevation||0)-.44*visualStance(third,p,game.time,{obstacles:art.layout.colliders,standing:1.40,drop:.44,tracked:!!training||gabSeatBlend>.01}),start={x:p.x,y:y+1.40,z:p.z},end={x:p.x+sy*distance+cy*.32,y:y+1.85-Math.sin(cameraPitch)*distance,z:p.z+cy*distance-sy*.32};
  const safe=refugeCameraClearance(start,end,refugeSpatial?.walls(start,end,.10)??art.layout.colliders,[...art.doorColliders,...(rdArt?.airlock.colliders??[]),...(rdArt?.hangar.colliders??[]),...(rdArt?.nanoRoom?.colliders??[]),...(rdArt?.nanoLogisticsArt?.colliders??[]),...(zoneC?.airlock.colliders??[]),...(noxBench?.collider?[noxBench.collider]:[])],training?.id==='rower'?'Gym rameur':null,segmentBox);
  const fraction=smoothShoulderBoom(third,safe,game.time,start,{reduced:!!training||gabSeatBlend>.01});
  third.position.set(start.x+(end.x-start.x)*fraction,start.y+(end.y-start.y)*fraction,start.z+(end.z-start.z)*fraction);
  const closeExercise=training&&['rower','mat','treadmill','bag'].includes(training.id),lead=closeExercise?.12:.75;
  third.lookAt(p.x-sy*lead,y+(closeExercise?.95:1.40)+Math.sin(cameraPitch)*.8,p.z-cy*lead);
 }
 if(view==='visit'){
  const p=game.player;visit.position.set(p.x+(GAB_PLAYER_SOFA.x-p.x)*gabSeatBlend,p.elevation+((civilMode?civil?.faceHeight:null)??1.65)-.48*visualStance(visit,p,game.time,{obstacles:art.layout.colliders,standing:(civilMode?civil?.faceHeight:null)??1.65,drop:.48,tracked:!!training||gabSeatBlend>.01})-.46*gabSeatBlend,p.z+(GAB_PLAYER_SOFA.z-p.z)*gabSeatBlend);visit.rotation.set(cameraPitch,cameraYaw,0,'YXZ');if(!training&&gabSeatBlend<.01&&!opened&&!paused&&!leaving)applyFPSCameraMotion(visit,game,{yaw:cameraYaw});else visit.userData.fpsMotion?.driver.reset();
 }
}
function mountGymActivity(content){
 const canvas=element('canvas','','gym-activity-display');
 canvas.width=640;canvas.height=320;canvas.setAttribute('role','img');
 canvas.setAttribute('aria-label',characterId.toUpperCase()+' · '+profile.fitness.sessions+' séances terminées · '+fitnessTime(profile.fitness.seconds)+' cumulées');
 drawGymActivity(canvas,characterId,profile.fitness);
 content.append(canvas);
 if(!civilMode){content.append(element('p','Repose ta tenue pour t’entraîner.'));return;}
 const buttons=element('div','','hub-list gym-activity-exercises');
 for(const station of fitnessStations()){
  const button=element('button',station.name);button.onclick=()=>{closePanel();chooseStation(station.id);};
  buttons.append(button);
 }
 content.append(buttons);
}
function fitnessStations(){
 return civilMode&&fitnessProps?(art?.layout.fitnessEquipment||[]).map(e=>({...e,id:'fitness-'+e.id,room:'gym',radius:1.0,y:0,action:'Utiliser '+e.name})):[];
}
function applyFitnessProfile(){
 const progress=fitnessProgress(profile.fitness);
 game.setFitness(profile.fitness);
 civil?.setFitness(progress);rig?.model.shadowUnit?.athletic?.set(progress);
 fitnessProps?.updateActivity(characterId,profile.fitness,null,0);
}
function startTraining(id){
 const p=FITNESS_PROGRAMS[id],s=fitnessStations().find(s=>s.id==='fitness-'+id);
 if(!p||!s||!ready||paused||opened||!civilMode||!navigation.inRoom(game.player,'gym')||Math.hypot(game.player.x-s.x,game.player.z-s.z)>s.radius)return false;
 if(!civil){message('Chargement du personnage pour l’entraînement…',6);
  void loadHero({soft:true}).then(ok=>{if(ok&&!leaving&&!renderStopped&&!training)startTraining(id);else if(!ok&&!leaving)message('Entraînement indisponible. Réessaie.',5);});return false;}
 clearMotion();
 Object.assign(game.player,{x:s.x,z:s.z,yaw:p.anchor.yaw});
 cameraYaw=p.anchor.yaw+({squat:Math.PI-.6,treadmill:-1.07,mat:-.75,bag:-1.15}[id]??-.65);
 cameraPitch=-.12;setView('third');
 training=createFitnessSession(id);fitnessHUDStamp='';
 civil.playFitness(id);$('fitness-hud').hidden=false;refreshTrainingHUD();
 return true;
}
function refreshTrainingHUD(){
 if(!training)return;
 const p=FITNESS_PROGRAMS[training.id],seconds=Math.floor(training.elapsed),duration=p.reps*p.duration;
 $('fitness-progress').value=training.elapsed/duration;
 const stamp=training.reps+'/'+seconds;
 if(stamp===fitnessHUDStamp)return;
 fitnessHUDStamp=stamp;
 $('fitness-title').textContent=p.label;
 $('fitness-reps').textContent=p.timed?fitnessTime(seconds)+' / '+fitnessTime(duration):training.reps+' / '+training.goal+' répétitions · '+fitnessTime(seconds);
 $('fitness-stat').textContent=Math.min(FITNESS_TARGET,profile.fitness.sessions)+'/'+FITNESS_TARGET+' séances';
}
function stopTraining(completed=false){
 if(!training)return;
 if(completed&&training.complete){
  const fresh=readHideoutProfile(characterId);
  claimFitness(training,fresh);
  if(saveHideoutProfile(characterId,fresh)){
   profile=fresh;applyFitnessProfile();
   message(profile.fitness.sessions>=FITNESS_TARGET?'Séance comptée · Condition maximale':'Séance sauvegardée · '+profile.fitness.sessions+'/'+FITNESS_TARGET,5);
  }else message('Séance terminée, sauvegarde indisponible',5);
 }else message('Séance interrompue',3);
 training=null;civil?.playFitness(null);fitnessProps?.update(null,null);
 fitnessProps?.updateActivity(characterId,profile.fitness,null,0);$('fitness-hud').hidden=true;
}
function refugeFootGround(x,z,y){return game.footGroundHeight(x,z,y);}
const droneObserver={x:0,z:0,elevation:0};
function update(dt){
 const control=pads.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});
 const sprint=control.sprint||touchAnalogSprint(touch.x,touch.z);
 const orbit=(!opened&&!paused&&!refugeMenuOpen()&&!leaving&&!vr?.active)?refugeLook.step(dt)*TOUCH_LOOK_HOLD:0;
 if(opened||paused||refugeMenuOpen()||leaving||vr?.active)refugeLook.reset();
 if(refugeMenuOpen()){if(control.pause||control.interact)setRefugeMenu(false);moving=false;nanoChambers.update(dt,clock);updatePlayerCamera();return;}
 if(view==='drone'&&!paused){
  const yaw=drone.rotation.y,dx=clamp(control.moveX+touch.x,-1,1),dz=clamp(control.moveZ+touch.z,-1,1),speed=dt*droneSpeed*(control.sprint?2.6:1);
  const lift=Number(keys.has('Space'))-Number(keys.has('ControlLeft')||keys.has('ControlRight'))+droneLift;
  drone.position.x=clamp(drone.position.x+speed*(Math.cos(yaw)*dx+Math.sin(yaw)*dz),-70,108);
  drone.position.z=clamp(drone.position.z+speed*(-Math.sin(yaw)*dx+Math.cos(yaw)*dz),-27,114);
  drone.position.y=clamp(drone.position.y+speed*clamp(lift,-1,1),-13,45);
  drone.rotation.y-=control.lookX*dt+orbit;drone.rotation.x=clamp(drone.rotation.x-control.lookY*dt,-1.47,1.35);
  droneObserver.x=drone.position.x;droneObserver.z=drone.position.z;
  droneObserver.elevation=drone.position.y< -5?-9.2:drone.position.y<-.32?-4.6:0;
  $('action').hidden=true;art.updateEnhancements?.(clock,droneObserver,profile.completed,null,null,{...sphereOptions(),active:false,sound:false});tickLE0(dt,droneObserver,true);return;
 }
 if(paused){updatePlayerCamera();return;}
 if(control.pause){if(opened)closePanel();else pauseHideout();return;}
 tickImmersion(dt);
 if(suitService){suitService.tick(dt,suitServiceTarget());suitServiceRefresh();}
 if(!opened&&(view==='visit'||view==='third')){cameraYaw-=control.lookX*dt+orbit;cameraPitch=clamp(cameraPitch-control.lookY*dt,-.65,.3);}
 if(!opened&&!paused&&!vr?.active&&(view==='visit'||view==='third'))cameraYaw=meleeCameraYaw(game,cameraYaw,dt);
 if(control.interact){if(opened){const dialog=$('panel'),focus=document.activeElement;if(dialog?.contains(focus)&&focus?.matches('button:not(:disabled),a[href]'))focus.click();else closePanel();return;}interactRefuge();}
 if(!opened&&!training&&!leaving&&['visit','third'].includes(view)){if(control.next)refugeHudAction('next');if(control.reload)refugeHudAction('reload');if((control.melee||control.charge)&&canStrikeBag())strikeBag();else if(control.charge)helmetVisor?.toggle();}
 if(healing){const h=healing;h.age+=dt;const u=Math.min(1,h.age/h.life);h.progress.value=u;if(h.rest)game.player.hp=h.startHP+(100-h.startHP)*u;game.player.shield=h.startShield+(game.shieldCapacity-h.startShield)*u;
  if(u>=1){if(h.rest)profile.rested=true;else{profile.recharged=true;game.ammo=WEAPONS.map((_,i)=>nanoMagazineCapacity(game,i));game.dual.ammo={left:12,right:12};game.charges=4;}game.player.shield=game.shieldCapacity;saveCurrent();profile.rested=profile.rested||h.rest;profile.recharged=profile.recharged||!h.rest;saveHideoutProfile(characterId,profile);h.button.textContent=h.meal?'REPAS TERMINÉ':h.rest?'RÉGÉNÉRATION TERMINÉE':'ÉQUIPEMENT RECHARGÉ';$('close').disabled=false;healing=null;}
 }
 let x=control.moveX+touch.x,z=control.moveZ+touch.z,yaw=(view==='visit'||view==='third')?cameraYaw:0;
 if(training&&Math.hypot(x,z)>.12)stopTraining();
 if(gabSeated&&(Math.hypot(x,z)>.12||refugeJump||control.jumpPressed||refugeCrouch||!gabBySofa()))standFromGabSofa();
 gabSeatBlend=Math.max(0,Math.min(1,gabSeatBlend+(gabSeated?dt:-dt)/.40));
 if(opened||view==='portrait'||training||leaving){x=z=0;}
 else if(Math.hypot(x,z)>.12){path=[];destination=null;}
 else if(path.length){const goal=path[0],dx=goal.x-game.player.x,dz=goal.z-game.player.z,d=Math.hypot(dx,dz);if(d<.18&&Math.abs(game.player.elevation-(goal.elevation??game.player.elevation))<.32){path.shift();if(!path.length&&destination){const target=destination;destination=null;if(Math.hypot(game.player.x-target.x,game.player.z-target.z)<target.radius)openStation(target.id);}}else{yaw=-Math.atan2(dx,-dz);x=0;z=-Math.min(1,d/.4);}}
 art.updateDoors(dt,game.player,{moving:!opened&&Math.hypot(x,z)>.03});
 const rdBlocked=path.length?(rdArt?.airlock.blockingDoor(game.player,path[0])||zoneC?.airlock.blockingDoor(game.player,path[0])):null;
 if(rdBlocked){path=[];destination=null;x=z=0;message('Sas '+rdBlocked.toUpperCase()+' : actionne l’interrupteur (ACTION / R1), puis avance.',5);}
 const nanoResidents=art.residentOccupants?.()??[];rdArt?.airlock.tick(dt,game.player,[noxBench?.occupant?.(),...nanoResidents].filter(Boolean));zoneC?.airlock.tick(dt,game.player,nanoResidents);
 if(rdArt?.nanoRoom){const q=rdLocal(game.player.x,game.player.z),cameraLocal=rdLocal(camera.position.x,camera.position.z),visibleNano=view==='overview'||view==='drone'||q.x>=12&&q.x<=32&&q.z>=33&&q.z<=60||cameraLocal.x>=12&&cameraLocal.x<=32&&cameraLocal.z>=33&&cameraLocal.z<=60;rdArt.nanoRoom.update(dt,game.player,[...nanoResidents,noxBench?.occupant?.()].filter(Boolean),nanoWorkSupervised(nanoResidents),visibleNano,{observer:{x:camera.position.x,z:camera.position.z,y:camera.position.y-1.6},wide:view==='overview'||view==='drone',vr:!!vr?.active});}
 // Doors and mobile equipment have committed their transforms before physics and foot contacts.
 refugeSpatial?.sync();
 const free=!opened&&!training&&!leaving&&!gabSeated&&view!=='portrait';
 if(free)game.step(dt,{x,z,yaw,moveYaw:yaw,sprint,jump:control.jump||touch.jump,jumpPressed:control.jumpPressed||refugeJump,crouchToggle:refugeCrouch||control.crouchToggle,gamepadMoving:control.gamepadMoving,gamepadRunBlend:control.gamepadRunBlend,touchMoving:!!(touch.x||touch.z)});
 if(free&&['visit','third'].includes(view))sortirAPied();
 refugeCrouch=false;refugeJump=false;
 moving=free&&Math.hypot(game.playerVelocity?.x||0,game.playerVelocity?.z||0)>.1;
 const p=game.player;
 if(rig){
  const m=rig.model;
  for(const i of game.hideoutLoadout)m.gun.userData.setWeaponParts?.(i,{id:WEAPONS[i].id,...game.nano.profile.weaponParts[i]});
  m.shadowUnit?.gear.setStowed(cycleOn()&&cycleState?.weapon==null?[]:game.hideoutLoadout,game.weaponIndex,true);
  m.root.position.set(p.x,p.elevation,p.z);m.root.rotation.y=p.yaw;
  visibleHero();
  if(m.weapon!==game.weaponIndex)m.setWeapon(game.weaponIndex);
  m.gun.visible=false;m.freeHand.visible=false;
  if(free&&view!=='visit'&&view!=='portrait')m.animate(game.time,moving,0,0,0,dt,{velocity:game.playerVelocity,ground:refugeFootGround,airborne:!p.grounded,verticalSpeed:p.verticalSpeed,crouched:!!p.crouched,...heroFlightFlags(p),sprint,aim:false,firing:false,unarmed:true});
 }
 if(civil&&cycleOn()&&cycleState?.weapon==null)civil.setStowed(null,[],false);else if(civil&&rig)civil.setStowed(rig.model.gun,game.hideoutLoadout,!training);
 if(civil&&civilMode&&view!=='visit')civil.update(clock,dt,{coup:training?training.id==='bag'?sessionBlow(training.elapsed):null:game.player.meleeBlow||null,strike:game.meleeAt>0&&!training?strikePhase(game.meleeStep||0,game.time-game.meleeAt):null,position:training?fitnessAnchor(training.id):p,yaw:training?fitnessAnchor(training.id).yaw:p.yaw,speed:Math.hypot(game.playerVelocity?.x||0,game.playerVelocity?.z||0),moving,sprint,crouched:!!p.crouched,velocity:game.playerVelocity,ground:refugeFootGround,station:gabSeated?'gab-sofa':opened==='rest'&&!/^rest(?:-|$)/.test(openedStation)?null:opened,visible:civilMode&&view!=='visit',followCampaign:view!=='portrait'});
 heroAudio.update(game,free&&!!refugeContext);

 if(training){
  advanceFitness(training,dt);
  fitnessProps?.update(training.id,['treadmill','mat','bag'].includes(training.id)?null:civil.fitnessPose());
  fitnessProps?.updateActivity(characterId,profile.fitness,training,dt);
  refreshTrainingHUD();if(training.complete)stopTraining(true);
 }else fitnessProps?.update(null,null);
 updateBagStrike(dt);fitnessProps?.updateBag?.(training,dt);
 if(view==='portrait'){
  const p=game.player,eye=civil.portraitHeight(),sin=Math.sin(p.yaw),cos=Math.cos(p.yaw);
  portrait.position.set(p.x-sin*.83,eye-.01,p.z-cos*.83);portrait.lookAt(p.x,eye,p.z);
  if(portraitFill){
   portraitFill.position.set(p.x-sin-.35*cos,eye+.48,p.z-cos+.35*sin);
   portraitFill.target.position.set(p.x,eye,p.z);
  }
 }
 updatePlayerCamera();
 near=nearbyReturnStation()||focusedDoorPanel()||nearbySalonSpeaker()||gabApproachTarget()||gabSeatTarget()||[...art.layout.stations.filter(stationUtile),...fitnessStations()].map(s=>({s,d:Math.hypot(game.player.x-s.x,game.player.z-s.z)})).filter(o=>o.s.id!=='cour'&&(o.s.id!==ZOZ_STATION.id||zoz?.snapshot().dock&&nearZozDock(game.player))&&o.d<o.s.radius&&navigation.inRoom(game.player,o.s.room)).sort((a,b)=>a.d-b.d)[0]?.s||null;
 for(const e of game.drainEvents()){nanoFx.handle(e);if(e.type==='nano-crafted')message(e.name+' · assemblage terminé');if(e.type==='nano-error')message(e.message,7);}
 nanoFx.update(game,dt);nanoChambers?.update(dt,clock);art.updateEnhancements?.(clock,view==='overview'?null:game.player,profile.completed,chargingDock(),training,sphereOptions());occuperPostes();showRDStaffDialogue();tickGabDialogue(dt,Math.hypot(x,z)>.12||!!(control.jumpPressed||control.crouchToggle));
 if(opened==='outfits')nanoUI?.refresh();
 if(performance.now()>messageUntil)$('notice').hidden=true;
}
async function paintOutfitPreview(){
 const p=outfitPreview;
 if(stagedRefuge||!p||opened!=='outfits'||outfitReading||outfitPreviewUnavailable)return;
 const state=nanoChambers.phase(p.hero);
 if(!state?.loaded||state.tier!==p.tier||!state.visible)return;
 const angle=p.angle,finish=p.finish,key=[p.hero,p.tier,finish,angle.toFixed(3),state.phase,Math.floor(state.progress*10)].join(':');
 if(p.painted===key)return;
 const {width,height}=p.canvas,webgl=renderer.isWebGLRenderer;
 outfitReading=true;
 let deadline;
 try{
  outfitTarget??=webgl?new WebGLRenderTarget(width,height):new T.RenderTarget(width,height);
  outfitTarget.texture.colorSpace=T.SRGBColorSpace;
  outfitCamera??=new T.PerspectiveCamera(34,width/height,.05,80);
  if(!nanoChambers.framePreview(p.hero,outfitCamera,angle))return;
  const previousTarget=renderer.getRenderTarget(),shadows=renderer.shadowMap.enabled;
  try{
   renderer.shadowMap.enabled=false;
   renderer.setRenderTarget(outfitTarget);
   renderer.render(scene,outfitCamera);
  }finally{
   renderer.setRenderTarget(previousTarget);
   renderer.shadowMap.enabled=shadows;
  }
  let bytes;
  if(webgl){
   bytes=new Uint8Array(width*height*4);
   renderer.readRenderTargetPixels(outfitTarget,0,0,width,height,bytes);
  }else{
   // The optional thumbnail must never make the refuge loop wait for GPU readback.
   const timeout=new Promise((_,reject)=>{deadline=setTimeout(()=>reject(new Error('Lecture GPU de l’aperçu interrompue')),5000);});
   bytes=await Promise.race([renderer.readRenderTargetPixelsAsync(outfitTarget,0,0,width,height),timeout]);
  }
  if(outfitPreview!==p||p.hero!==state.hero||p.tier!==state.tier||p.finish!==finish)return;
  const rowBytes=width*4,stride=bytes?.length/height;
  if(!Number.isInteger(stride)||stride<rowBytes)throw new Error('Données de l’aperçu incomplètes');
  const pixels=new Uint8ClampedArray(rowBytes*height);
  for(let row=0;row<height;row++){
   const y=webgl?height-1-row:row;
   pixels.set(bytes.subarray(y*stride,y*stride+rowBytes),row*rowBytes);
  }
  p.canvas.getContext('2d').putImageData(new ImageData(pixels,width,height),0,0);
  p.canvas.dataset.modelFinish=finish;p.canvas.dataset.modelStage=String(state.tier);p.canvas.dataset.modelHero=state.hero;p.canvas.dataset.modelAngle=String(angle);p.painted=key;
 }catch(error){
  outfitPreviewUnavailable=true;
  console.warn('Planque / aperçu de la tenue',error);
  nanoUI?.refresh();
 }finally{clearTimeout(deadline);outfitReading=false;}
}
async function renderRefuge(){
 visibleHero();
 const wideView=view==='overview'||view==='drone';
 const inspection=!!refugeCivilTextureEdge&&(opened==='outfits'||vr?.active&&vrMenuId==='outfits'||armorTransferBusy());
 refugeValleyView?.update({view,camera,skyVisible:refugeSkyVisible(game?.player,view),outerOpen:rdArt?.hangar?.snapshot()?.outerOpen||0,inspection,ready:firstFrameDone,time:clock});
 // The static Vesper panorama stays, but its separate 3D city does not
 // coexist with a loaded armor on the most memory-sensitive profiles.
 const compactArmor=mobileRefuge&&(inspection||!!rig||nanoChambers.hasStoredRig());
 const panoramicOnly=(compactAppleRefuge||refugeMacEconomy)&&view!=='drone'&&!vr?.active;
 art.suspendExterior(compactArmor||panoramicOnly);
 if(compactArmor)refreshExteriorSky();
 const load=(wideView||refugeSkyVisible(game?.player,view))&&canLoadRefugeExterior(camera,{staged:stagedRefuge,inspection,firstFrame:firstFrameDone,wideView});
 if(firstFrameDone)refugeShadowCoverage?.update(game,view==='drone'?{x:camera.position.x,z:camera.position.z,elevation:game.player.elevation}:game.player);
 if(!compactArmor&&!panoramicOnly&&!inspection&&(firstFrameDone||!stagedRefuge))await art.renderExterior(renderer,camera,clock,{load,wideView});
 art.applyRefugeCamera?.(camera,{compactDisplayRange:(refugeMacEconomy||compactAppleRefuge)&&!vr?.active?(view==='overview'?32:view==='visit'||view==='third'?18:0):0});
 if(rdArt){const p=view==='drone'?{x:camera.position.x,y:camera.position.y-1.6,z:camera.position.z}:game.player;rdArt.update(p,view==='overview'||view==='drone',clock);
  rdArt.research.update(p,profile,(cycleOn()?nextCycleTarget()?.level:null)||nextHideoutChapter(profile),characterId);rdArt.nanoRoom?.prepareFrame();}
 zoneC?.update(.016,clock,game.player,camera.position,wideView);
 const rdIsolated=(!!rdArt&&rdRefugeIsolated(game.player,camera.position,wideView||!!vr?.active,rdArt.airlock.snapshot()))||!!zoneC?.isolated(game.player,camera.position,wideView||!!vr?.active);
 if(decor){const p=view==='drone'?{x:camera.position.x,y:camera.position.y-1.6,z:camera.position.z}:{x:game.player.x,y:game.player.elevation||0,z:game.player.z},portes=art.doors();decor.suivre({...p,vue:view==='overview'?'plan':view==='drone'?'drone':'sol',camera,rdIsolated,ouverte:id=>(portes.find(d=>d.id===id)?.open||0)>.004});}
 refreshRefugeShadowMaps();
 if(rdIsolated&&!rdMainOcclusion)rdMainOcclusion=createRDMainOcclusion(T,art.root,[rdArt.root,rdArt.research.root,rdArt.cPortal,zoneC?.root,zoneC?.peopleRoot]);
 refugeCacheC=!!zoneC?.isolated(game.player,camera.position,wideView||!!vr?.active);
 refugeCache=rdIsolated&&!refugeCacheC;
 if(mobileRefuge&&refugeCacheC&&rdMainOcclusion){
  refugeCacheCDepuis??=clock;
  if(clock-refugeCacheCDepuis>3&&(!refugeAuRepos||reposerRefuge.retour)){
   reposerRefuge.retour=false;refugeAuRepos=mettreAuRepos([decor?.root,...rdMainOcclusion.noeuds],renderer,refugeAuRepos);
  }
 }else refugeCacheCDepuis=null;
 const restore=rdMainOcclusion?.hide(rdIsolated);
 if(mobileRefuge&&rdArt&&rdIsolated&&!refugeCacheC&&!rdViewBudget&&!rdViewBudgetFailed)try{rdViewBudget=createRDViewBudget(T,rdArt.root,rdArt.nanoRoom?.root,scene);}catch(error){rdViewBudgetFailed=true;console.warn('AEGIS / budget de visibilité ignoré',error);}
 const restoreRD=rdViewBudget?.hide(camera,rdIsolated&&!refugeCacheC&&!wideView&&!vr?.active&&!!renderer.isWebGLRenderer);
 try{refugeLampes?.tenir();if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);refugeBootTrace.presented();if(!document.hidden)mobileBoot?.frame();}finally{restoreRD?.();restore?.();}
 if(decor&&!safeRefuge&&!refugeFlaresFailed){
  try{
   refugeFlares??=createRefugeLensFlares(T,{mobile:mobileRefuge||refugeMacEconomy,trace:segmentBox});
   refugeFlares.update({camera,zones:[...decor.rendu.zones.values(),art.annexFlareZone].filter(Boolean),walls:art.layout.colliders,wallCandidates:refugeSpatial?.walls,doors:art.doorColliders,enabled:!rdIsolated&&firstFrameDone&&!opened&&!paused&&!leaving&&!refugeMenuOpen()&&!vr?.active&&!alerte&&!document.hidden&&['visit','third'].includes(view)});
  }catch(error){refugeFlares?.dispose();refugeFlares=null;refugeFlaresFailed=true;console.warn('Refuge / effet optique ignoré',error);}
 }
}
function exposeRefugeRecovery(){
 const retry=$('retry');retry.hidden=false;retry.textContent=safeRefuge?'RÉESSAYER EN MODE LÉGER':'ROUVRIR EN MODE LÉGER';
 retry.onclick=()=>location.assign(refugeRecoveryURL(location.href));
}
/** Affichage coupé par l'appareil en pleine partie : on repart au même endroit, sans rien demander. */
function reprendreRefuge(){
 if(!firstFrameDone||autoRecoveryStarted||leaving&&!sortie?.actif||!game?.player||!mobileRefuge)return false;
 let storage;try{storage=window.sessionStorage;}catch{return false;}
 const p=game.player,r=noterCoupure(storage,characterId,{x:p.x,z:p.z,elevation:p.elevation||0,yaw:cameraYaw||0,civil:!!civilMode});
 if(r.leger&&safeRefuge)return false;
 autoRecoveryStarted=true;mobileBoot?.clear();
 $('loading').hidden=false;progress(0,r.leger?'L’appareil a coupé l’affichage 3D · reprise en mode léger…':'L’appareil a coupé l’affichage 3D · reprise au même endroit…');
 const partir=()=>r.leger?location.replace(refugeRecoveryURL(location.href)):location.reload();
 // En arrière-plan, l'appareil couperait de nouveau : on attend le retour à l'écran.
 const quand=()=>{if(document.hidden)return;document.removeEventListener('visibilitychange',quand);setTimeout(partir,900);};
 document.addEventListener('visibilitychange',quand);quand();return true;
}
function stopRefugeRender(reason){
 if(renderStopped)return;
 renderStopped=true;refugeFlares?.hide();ready=false;renderer?.setAnimationLoop(null);
 if(firstFrameDone)try{saveCurrent();}catch{}
 if(autoRefugeRecovery()||reprendreRefuge())return;
 $('loading').hidden=false;progress(0,reason);
 mobileBoot?.clear();exposeRefugeRecovery();
 // Ne charge l'interface commune qu'après les reprises automatiques du refuge.
 // Le refuge reste un lieu de vie : aucun résultat de mission n'est enregistré.
 clearMotion();heroAudio.stop();document.exitPointerLock?.();setScreenMusic('paused');
 try{updateRefugeAudio(0,false,cameraYaw,false);}catch{}
 void import('./mission-outcome.js').then(({showMissionInterruption})=>{
  showMissionInterruption({mission:'refuge',characterId,error:Error(reason),checkpoint:false,
   description:firstFrameDone?'L’affichage du refuge a été interrompu. Ta progression est conservée.':'Le refuge n’a pas pu terminer son chargement.',
   reloadLabel:'Rouvrir le refuge',safeReloadLabel:'Rouvrir en mode sûr',onSafeReload:()=>location.assign(refugeRecoveryURL(location.href)),onReload:()=>location.reload(),
   onHome:()=>location.assign('./index.html?character='+encodeURIComponent(characterId))});
 }).catch(error=>console.warn('Refuge / panneau de secours conservé',error));
}
function frame(now){
 if(fractureTV?.active)refugeFlares?.hide();
 if(pending||!game||renderStopped||fractureTV?.active)return;
 if(sortie?.actif){const dt=frameDelta(previous?(now-previous)/1000:.016);previous=now;clock+=dt;try{sortie.image(dt);frame.sortie=0;}catch(error){frame.sortie=(frame.sortie||0)+1;if(frame.sortie===1)console.error('Sortie du hangar / image',error);if(frame.sortie===240){message('La sortie s’est interrompue : retour au refuge.',6);sortie.sortir();}}return;}
 if(!reposerRefuge.retour&&refugeRevient())reposerRefuge.retour=true;if(reposerRefuge.retour)reprendreTextures();
 preparerSortie();
 pending=true;
 (async()=>{
  const dt=frameDelta(previous?(now-previous)/1000:.016);previous=now;if(!paused)clock+=dt;
  update(dt);if(montee&&!paused){montee=Math.min(3.4,montee+dt*1.9);camera.position.y+=montee;camera.updateMatrixWorld(true);}
  alerte?.update(paused?0:dt,{player:game.player,camera,libre:!paused&&!opened&&!leaving&&!refugeMenuOpen()&&!vr?.active&&['visit','third'].includes(view),muet:paused});
  refreshExteriorSky();refreshRefugeHud();helmetVisor?.update(dt,cameraYaw,cameraPitch);updateRefugeAudio(dt,!paused&&!document.hidden&&view!=='drone',cameraYaw,!opened&&!refugeMenuOpen()&&moving);
  // Terminal de l’atelier ouvert (plein écran, opaque) : la planque n’est plus dessinée derrière lui.
  if(!workshopTerminal||vr?.active)await renderRefuge();else refugeFlares?.hide();
  if(droneCapture){droneCapture=false;const link=document.createElement('a');link.download='Refuge-AEGIS.png';link.href=canvas.toDataURL('image/png');link.click();}
  void paintOutfitPreview();
 })().catch(error=>{console.error(error);stopRefugeRender('Le rendu de la planque a été interrompu.');}).finally(()=>pending=false);
}

document.addEventListener('visibilitychange',()=>{if(document.hidden)refugeFlares?.hide();});
window.addEventListener('pagehide',e=>{if(!e.persisted){refugeFlares?.dispose();refugeSpatial?.dispose();}});
window.addEventListener('pagehide',e=>{if(!e.persisted){document.removeEventListener('pw-hud-overlay',clearStrikeTrails);document.removeEventListener('visibilitychange',clearStrikeTrails);window.removeEventListener('blur',clearStrikeTrails);strikeLimbs?.dispose();worldStrike?.dispose();}});
window.__PINK_HIDEOUT={snapshot:()=>({tenues:art?.tenues?.()??null,vieSonore:vieSonore?.stats()??null,valleyHorizon:refugeValleyView?.stats()??null,zoneC:zoneC?.stats()??null,rd:rdArt?{...rdArt.stats(),nanoLogistics:nanoLogistics?.snapshot()??{loaded:false}}:{loaded:false},nanoTechniciens:(art?.residentOccupants?.()??[]).filter(p=>p.id==='rd-research-nano'||p.id==='rd-research-armor'),rdOcclusion:rdMainOcclusion?.stats()??null,rdViewBudget:rdViewBudget?.stats()??null,missionCycle:cycleState,cycleChecklist:cycleChecklist(cycleState),armorTransferBusy:!!(nanoChambers&&armorTransferBusy()),workshopTerminal:workshopTerminal?{...workshopTerminal.terminal.state,...workshopTerminal.view?.snapshot()}:null,vr:!!vr?.active,vrMenu:vr?.menu?.open?vrMenuId:null,vrHint:vr?.active?stationHint(near):'',vrTracked:vr?.active?vr.entries.map(e=>[e.source?.handedness||null,e.tracked]):null,vrHover:vr?.menu?.open?vr.menu.hover:null,vrPanel:vr?.menu?.open?{x:vr.menu.mesh.position.x,y:vr.menu.mesh.position.y,z:vr.menu.mesh.position.z,yaw:vr.yaw,matrix:vr.menu.mesh.matrixWorld.toArray()}:null,ready,version:GAME_VERSION,characterId,view,refugeHUD:!$('refuge-hud').hidden,refugeMenu:refugeMenuOpen(),acoustics:refugeAcoustics?.stats()||null,reverb:refugeReverb?.stats()||null,station:opened,pathLength:path.length,routeTarget:destination?.id,nextPoint:path[0]&&{x:path[0].x,z:path[0].z},simulationTime:game?.time,position:game&&{x:game.player.x,z:game.player.z,elevation:game.player.elevation},leaving,health:game?.player.hp,shield:game?.player.shield,weapon:game?.weapon.id,weaponIndex:game?.weaponIndex,owned:game&&[...game.ownedWeapons],loadout:game?.hideoutLoadout,armorLevel,nano:game?.nano.profile.balance,history:historyForHero(profile),completed:[...profile.completed],next:nextHideoutChapter(profile),immersion:{salonMusic:salonStereo?.snapshot()??null,tv:loungeMedia?.snapshot(),apartmentTV:apartmentMedia?.snapshot(),radio:radioSession(profile.completed,clock,radioNoxStatus()),robots:robotWorkshop?.status(),spheres:art?.sphereStatus?.(),sphereDispatch:robotWorkshop?.spheres(),zoz:zoz?.snapshot(),le0:le0?.snapshot(),noxLab:noxBench?.snapshot()},source:art?.source,triangles:art?.triangles,batches:art?.batches,downloadBytes:art?.downloadBytes,surfaces:art?.surfaces,shadows:{enabled:shadowsEnabled(),maps:!!renderer?.shadowMap.enabled,coverage:refugeShadowCoverage?.stats()},showcase:art?.showcase(),enhancements:art?.enhancements?.(),nanoChambers:nanoChambers?.snapshot(),doors:art?.doors(),city:art?.city(),window:art?.windowView(),backend:rendererBackend(renderer),renderBudget:renderer?.frameBudget?.stats(),spatialBudget:refugeSpatial?.stats(),heroReady:!!(civil||rig),boot:{compact:compactAppleRefuge,firstFrame:firstFrameDone,staged:stagedRefuge,rigReady:!!rig,safe:safeRefuge,renderStopped},paused,civilMode,civilLoading,civil:civil?.snapshot()||null,healing:!!healing,training:training?{...training}:null,fitness:readHideoutProfile(characterId).fitness,fitnessProps:fitnessProps?.snapshot()}),debug:params.has('debug')?{get game(){return game;},get scene(){return scene;},get camera(){return camera;},get renderer(){return renderer;},get art(){return art;},get nanoChambers(){return nanoChambers;},get civil(){return civil;},startTraining,stopTraining,advanceTraining(seconds){if(!training)return;for(let t=0;t<seconds&&training;t+=.05){advanceFitness(training,.05);if(training.complete)stopTraining(true);}return training;},get time(){return clock;},openDoor:id=>art.openDoor(id),go:chooseStation,open:openStation,close:closePanel,get helmet(){return helmetVisor;},async suitUp(level=game.nano.profile.equippedSuit){if(!await ensurePlayerRig())return false;game.nano.profile.equippedSuit=level;syncEquippedArmor();setCivilMode(false);helmetEntrance=true;changeCycle('suit',level);return true;},teleport(x,z,elevation=0){if(navigation.free(x,z,elevation)){clearMotion();Object.assign(game.player,{x,z,elevation,grounded:true,verticalSpeed:0});return true;}return false;},coups:()=>strikeLimbs?.stats()||null,heros:()=>({rig:rig?.model||null,civil,civilMode,view}),look(yaw,pitch=-.12){cameraYaw=yaw;cameraPitch=pitch;game.player.yaw=yaw;},decor:()=>decor&&{...decor.stats,visibles:[...decor.rendu.zones].filter(([,z])=>z.group.visible).map(([n])=>n)},async captureFrame(){renderer.setAnimationLoop(null);const deadline=performance.now()+90000;while(pending){if(performance.now()>deadline)throw Error('Pending frame did not finish');await new Promise(r=>setTimeout(r,25));}update(.016);refreshRefugeHud();refreshExteriorSky();await renderRefuge();},async zoneCControl(id){return zoneC?.control(id);},tickZoneC(dt){zoneC?.airlock.tick(dt,game.player);return zoneC?.stats();},tickRDSas(dt){rdArt?.airlock.tick(dt,game.player,[noxBench?.occupant?.()].filter(Boolean));return rdArt?.airlock.snapshot();},tickRDHangar(dt){return rdArt?.hangar.snapshot();},nanoMachine:()=>rdArt?.nanoRoom?.machine??null,nanoLogistics:()=>nanoLogistics,nanoNox:()=>noxBench?.logistics??null,tickNanoLogistics(dt=.05){const d=Math.min(.08,Math.max(0,Number(dt)||0));clock+=d;const residents=art.residentOccupants?.()??[];rdArt?.nanoRoom?.update(d,game.player,[...residents,noxBench?.occupant?.()].filter(Boolean),nanoWorkSupervised(residents),true);noxBench?.update(d,clock,game.player);nanoLogistics?.update(d,{player:game.player,residents,visible:true});return nanoLogistics?.snapshot();},tickRDNox(dt){const step=Math.min(.08,Math.max(0,Number(dt)||0));noxBench?.update(step,clock,game.player);art.updateDoors(step,game.player,{moving:false});rdArt?.airlock.tick(step,game.player,[noxBench?.occupant?.()].filter(Boolean));workshopTerminal?.refreshRecall?.();return noxBench?.snapshot();},rdArmorExport(slot){return rdArt?.research.export(slot)??null;},rdArmorMesh(slot,i){return rdArt?.research.exportMesh(slot,i)??null;},navigation:()=>navigation,complete(level){profile.completed.push(level);profile.lastChapter=level;saveHideoutProfile(characterId,profile);}}:null};
// ─── VR : même monde, mêmes stations, menus 3D à la place des panneaux HTML ───
function vrMakeHand(){
 if(rig)return createGlove(rig.kit.gloves,{sleeve:false});
 const g=new T.Group();g.add(new T.Mesh(new T.SphereGeometry(.045,12,8),new T.MeshStandardMaterial({color:0x394653,roughness:.6})));return g;
}
async function setupVR(graphics){
 vrGraphics=graphics;const button=$('vr');if(!button)return;
 let continuation=null;
 vrEye=new T.PerspectiveCamera(64,1,.05,180);
 vr=createHideoutVR({
  getWorld:()=>({T,scene,camera,renderer,game,accent:lylu?'#80baff':'#ef91b4',createHand:vrMakeHand,onHidden:()=>{if(vr?.menu&&!vr.menu.open)openVRPause();}}),
  onFrame:vrFrame,getYaw:()=>cameraYaw,setYaw:v=>{cameraYaw=v;},
  onEnter:()=>{rememberMissionVR(true);continuation?.hide();syncRefugeShadows(undefined,true);previous=0;pending=false;vrMessage=null;message('Marche au stick gauche, tourne au stick droit. A pour utiliser une station, B pour sauter, prise droite pour courir, X pour la pause.',8);},
  onExit:()=>{setView(vrView==='visit'?'visit':'third');resize(vrGraphics);clearMotion();previous=0;pending=false;renderer.setAnimationLoop(frame);},
  onClosePanel:()=>{vrMenuId=null;}
 });
 const enter=()=>{
  // La caméra de la vue « visite » doit être active avant la demande WebXR.
  if(paused)resumeHideout();if(opened)closePanel();clearMotion();vrView=view==='visit'||lastPlayView==='visit'?'visit':'third';standFromGabSofa();gabSeatBlend=0;setView('visit');
  return vr.enter().catch(error=>{setView(vrView);throw error;});
 };
 button.onclick=()=>{
  if(vr.active){rememberMissionVR(false,{clearURL:true});void vr.exit();return;}
  void enter().catch(error=>{console.warn('VR planque',error);message(error?.message||'La VR n’a pas pu démarrer.',9);});
 };
 if(await headsetAvailable()){
  button.hidden=false;refugePause?.setVRAvailable(true);
  if(missionVRRequested()){continuation=mountMissionVRContinuation({enter});continuation.show();}
 }
}
function vrContext(){
 refreshCycle();const target=activeBriefingTarget(),brief=refugeBriefingFor(target,characterId);
 return{game,civilMode,cycleState,cycleOn:cycleOn(),briefingLines:brief?[contactForLevel(target.level).signature,brief.title,brief.text]:[],roomStationModel,outfitsBusy:armorTransferBusy(),weapons:WEAPONS,profile,tiers:NANO_ARMOR_TIERS,stages:ARMOR_STAGES,recipes:nanoRecipes(game),chapters:HIDEOUT_HISTORY,next:nextHideoutChapter(profile),history:historyForHero(profile),
  workshop:()=>{const m=nanoWorkshopVRMenu({game,family:workshopFamily,slot:vrWorkshopSlot,
   onFamily:kind=>{workshopFamily=kind;vrWorkshopSlot=null;vr.menu.refresh(stationMenu('workshop',vrContext()));},
   onSlot:slot=>{vrWorkshopSlot=slot;vr.menu.refresh(stationMenu('workshop',vrContext()));},
   onFit:(kind,id,slot)=>{if(!fitNanoModule(game,kind,id,slot))return;art.workshop.select(kind,id,game.nano.profile.balance);art.workshop.pulse();saveCurrent();message('Module installé.');vrRefresh();},
   eclipse:{...workshopEclipseOffer(game),onSelect:()=>{const ok=rebuildEclipseAtLab(game);if(ok){saveCurrent();art.workshop.pulse();}message(ok?'Lame ÉCLIPSE-01 recréée.':'Fabrication annulée. Aucun nano dépensé.',4);vrRefresh();}},
   repair:{...equipmentRepairOffer(game,characterId),onSelect:()=>{const r=repairAllEquipment(game,characterId);if(r.ok){art.workshop.pulse();saveCurrent();}message(r.message,r.ok?4:6);vrRefresh();}}
  });const r=noxRecallModel();m.buttons.unshift({label:'Rappeler NOX-1',sub:r.status,disabled:r.disabled,onSelect:recallNoxFromWorkshop});return m;},
  actions:{
   zozReport:()=>vr.menu.show({title:'Rapport · ZOZ-0',body:zozReportLines(),buttons:[{label:'Retour à la borne',onSelect:()=>openVRStation(ZOZ_STATION.id)}]}),
   zozRecall:()=>{closeVRMenu();if(nearZozDock(game.player))zoz?.recall();},
   zozDrill:()=>{closeVRMenu();if(nearZozDock(game.player)&&zoz?.snapshot().dock)void zoz.startDrill();},
   selectWeapon:i=>{if(i===null?depositMissionWeapons():chooseDorsalWeapon(i))vrRefresh();},takeSidearm:()=>{takeSidearm();vrRefresh();},brief:()=>{if(cycleState&&changeCycle('brief',cycleState.level))vrRefresh();},sphere:id=>{takeMissionSphere(id);vrRefresh();},
   equipTier:tier=>void equipVRSuit(tier),
   fabricateTier:tier=>{if(armorTransferBusy()||stagedRefuge&&!civilMode)return;if(!game.fabricateNano('suit:'+tier)){message(nanoRecipes(game).find(r=>r.id==='suit:'+tier)?.reason||'Plan et nanoparticules requis.',6);vrRefresh();return;}void equipVRSuit(tier);},
   heal:rest=>{if(!rest&&['charge-gaby','charge-cara'].includes(vrMenuId))vrDockPulse={id:vrMenuId,until:clock+1.8};game.player.shield=game.shieldCapacity;if(rest)game.player.hp=100;else{game.ammo=WEAPONS.map((_,i)=>nanoMagazineCapacity(game,i));game.dual.ammo={left:12,right:12};game.charges=4;}saveCurrent();profile.rested=profile.rested||rest;profile.recharged=profile.recharged||!rest;saveHideoutProfile(characterId,profile);message(rest?'Santé et bouclier régénérés.':'Équipement rechargé.');vrRefresh();},
   depart:level=>depart(level),enterRange:()=>enterRange(),
   readArchive:entry=>vr.menu.show(archiveEntryMenu(entry,()=>openVRStation(vrMenuId||'archive')))
  }};
}
async function equipVRSuit(tier){
 const level=NANO_ARMOR_TIERS[tier-1].gameLevel,state=nanoChambers.phase(characterId);
 if((!rig&&!stagedRefuge)||armorTransferBusy()||level>game.nano.profile.suitStage||stagedRefuge&&!civilMode)return;
 if(state?.tier!==tier||!['ready','open','preview'].includes(state.phase)){
  if(!await nanoChambers.preview(characterId,tier)){message('Cette tenue ne peut pas être équipée.',5);return;}
 }
 await equipCapsuleSuit(tier);
}
function openVRStation(id){if(id===ZOZ_STATION.id&&(!nearZozDock(game.player)||!zoz?.snapshot().dock))return;vrMenuId=id;vr.menu.show(stationMenu(id,vrContext()));}
function vrRefresh(){if(vr?.menu?.open&&vrMenuId&&vrMenuId!=='pause')vr.menu.refresh(stationMenu(vrMenuId,vrContext()),{keepPage:true});}
function closeVRMenu(){vr.menu.hide();vrMenuId=null;}
const vrPauseModel=()=>{const model=pauseMenu({settings:vr.settings,stations:art.layout.stations,actions:vrPauseActions});model.buttons.splice(1,0,{label:'Rappeler Cara et Gaby',sub:'Retour aux socles du hall',disabled:false,onSelect:()=>void recallHallSpheres()});return model;};
const vrPauseActions={resume:()=>closeVRMenu(),toggleTurn:()=>{vr.toggleTurn();vr.menu.refresh(vrPauseModel());},goTo:s=>vrGoTo(s),cycleShadows:()=>{const i=SHADOW_MODE_ORDER.indexOf(getShadowMode());setShadowMode(SHADOW_MODE_ORDER[(i+1)%SHADOW_MODE_ORDER.length]);vr.menu.refresh(vrPauseModel());},
 home:()=>{saveCurrent();void vr.exit().then(()=>location.assign('./index.html'));},exit:()=>{rememberMissionVR(false,{clearURL:true});closeVRMenu();void vr.exit();}};
function openVRPause(){vrMenuId='pause';vr.menu.show(vrPauseModel());}
function vrGoTo(station){
 // A locked interlock is not bypassed by the headset's fast travel.
 if(rdArt&&(station.id.startsWith('rd-')||rdLocal(game.player.x,game.player.z).z>0)){message('Rejoins le sas par la passerelle. Les deux portes se commandent par leurs pupitres.',5);closeVRMenu();return;}
 const route=navigation.path(game.player,station);if(!route?.length){message('Le passage est occupé. Avance par l’allée centrale.',5);return;}
 const spot=arrivalSpot(route,station);Object.assign(game.player,{x:spot.x,z:spot.z,elevation:spot.elevation||0});
 vr.face(faceYaw(spot,station));closeVRMenu();message('Tu es devant : '+station.name+'.',4);
}
function vrFrame(now,xrFrame){
 // Un rappel sans image XR n'a aucune pose de manette : l'ignorer évite de remettre le suivi à zéro et de simuler deux fois.
 if(!game||!vr?.active||!xrFrame)return;
 const dt=frameDelta(previous?(now-previous)/1000:.016);previous=now;clock+=dt;
 const c=vr.input(xrFrame,dt);cameraYaw=c.yaw;
 if(c.pause){if(vr.menu.open&&vrMenuId==='pause')closeVRMenu();else openVRPause();}
 else if(c.interact&&!vr.menu.open&&near&&!leaving){
  if(near.door)operateDoorPanel(near,c.yaw);
  else if(near.salonSpeaker){if(nearbySalonSpeaker(c.yaw)?.channel===near.channel)toggleSalonSpeaker();}
  else if(near.id===returnStation?.id||near.rdDoor)openStation(near.id);
  else openVRStation(near.id);
 }
 const free=!vr.menu.open&&!leaving,sx=free?c.x:0,sz=free?c.z:0;
 art.updateDoors(dt,game.player,{moving:Math.hypot(sx,sz)>.03});const nanoResidents=art.residentOccupants?.()??[];rdArt?.airlock.tick(dt,game.player,[noxBench?.occupant?.(),...nanoResidents].filter(Boolean));zoneC?.airlock.tick(dt,game.player,nanoResidents);
 if(rdArt?.nanoRoom){const q=rdLocal(game.player.x,game.player.z),cameraLocal=rdLocal(camera.position.x,camera.position.z),visibleNano=view==='overview'||view==='drone'||q.x>=12&&q.x<=32&&q.z>=33&&q.z<=60||cameraLocal.x>=12&&cameraLocal.x<=32&&cameraLocal.z>=33&&cameraLocal.z<=60;rdArt.nanoRoom.update(dt,game.player,[...nanoResidents,noxBench?.occupant?.()].filter(Boolean),nanoWorkSupervised(nanoResidents),visibleNano,{observer:{x:camera.position.x,z:camera.position.z,y:camera.position.y-1.6},wide:view==='overview'||view==='drone',vr:!!vr?.active});}
 if(free){
  game.step(dt,{x:sx,z:sz,yaw:c.yaw,moveYaw:c.moveYaw,xrRunBlend:c.runBlend,xrSprintGrip:c.sprintGrip,sprint:c.sprint,jump:c.jump,jumpPressed:c.jumpPressed,gamepadMoving:true,touchMoving:false});
  vr.syncPose();
 }
 heroAudio.update(game,free&&!!refugeContext);
 moving=Math.hypot(game.playerVelocity?.x||0,game.playerVelocity?.z||0)>.15;
 near=free?(nearbyReturnStation()||focusedDoorPanel(c.yaw)||nearbySalonSpeaker(c.yaw)||gabApproachTarget(c.yaw)||nearestStation(art.layout.stations.filter(s=>s.id!=='cour'&&(s.id!==ZOZ_STATION.id||zoz?.snapshot().dock&&nearZozDock(game.player))),game.player,(p,room)=>navigation.inRoom(p,room))):null;
 if(near?.nanoAccess&&rdArt?.nanoRoom)near.action=rdArt.nanoRoom.hint(near.nanoAccess==='exit');
 vr.say(vrMessage&&performance.now()<vrMessage.until?vrMessage.text:free?stationHint(near):'');
 for(const e of game.drainEvents()){nanoFx.handle(e);if(e.type==='nano-crafted')message(e.name+' · assemblage terminé');if(e.type==='nano-error')message(e.message,7);}
 nanoFx.update(game,dt);nanoChambers?.update(dt,clock);art.updateEnhancements?.(clock,game.player,profile.completed,chargingDock(),training,sphereOptions());occuperPostes();showRDStaffDialogue();tickImmersion(dt);tickGabDialogue(dt,free&&Math.hypot(sx,sz)>.12);
 $('refuge-hud').hidden=true;$('action').hidden=true;document.body.classList.add('refuge-ui-blocked');updateRefugeAudio(dt,!document.hidden,c.yaw,free&&moving);
 // Vue sur la ville par les fenêtres : rendu dans une texture, hors caméra du casque.
 vrEye.position.set(game.player.x,game.player.elevation+1.65,game.player.z);vrEye.rotation.set(0,c.yaw,0);vrEye.updateMatrixWorld(true);
 refreshExteriorSky();const xrOn=renderer.xr.enabled;renderer.xr.enabled=false;try{art.renderExterior(renderer,vrEye,clock,{load:refugeSkyVisible(game?.player,vrView)});}finally{renderer.xr.enabled=xrOn;}
 art.applyRefugeCamera?.(null);
 rdArt?.update(game.player,false,clock);zoneC?.update(dt,clock,game.player,camera.position,false);
 rdArt?.research.update(game.player,profile,(cycleOn()?nextCycleTarget()?.level:null)||nextHideoutChapter(profile),characterId);
 renderer.render(scene,camera);
}

window.addEventListener('pagehide',e=>{if(!e.persisted){refugePause?.dispose();zoneC?.dispose();nanoLogistics?.dispose();rdArt?.nanoRoom?.dispose();rdArt?.research.dispose();cycleEscort?.dispose();le0FlightAudio.dispose();mobileBoot?.clear();stopNoxVoice();refugeShadowCoverage?.dispose();loungeMedia?.dispose();robotWorkshop?.dispose();le0?.dispose();zoz?.dispose();noxBench?.dispose();chargeCables?.dispose();}});
// A slow download is not a GPU crash. Give every genuine milestone a
// fresh deadline instead of abandoning a healthy launch after 32 seconds.
const recoveryWatch=setInterval(()=>{
 if(ready||renderStopped)return;
 const idle=performance.now()-lastRefugeProgress;
 if(idle>20000)exposeRefugeRecovery();
 if(idle>90000&&!safeRefuge)autoRefugeRecovery();
},2000);
void boot().finally(()=>clearInterval(recoveryWatch));


