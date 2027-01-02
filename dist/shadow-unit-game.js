import {attachAstra} from './hero-astra.js';
import {attachAirBoots} from './hero-air-boots.js';
import * as T from './vendor/three.webgpu.min.js';
import {createAthleticShape} from './hero-athletic-shape.js';
import {fitnessProgress} from './hideout-fitness.js';
import {readHideoutProfile} from './hideout-state.js';
import {installOutfitStages} from './hero-outfit-stages.js';
// Shared Pink War Shadow Unit skin for the playable GHJU/LYLU soldiers.
// The base Mixamo/RLH rig, weapon hands and combat logic remain unchanged.
import {attachShadowConcept} from './personnage-shadow-concept.js?v=3.74.0';
import {addCapeToOriginalSoldier,measureBodyProfile} from './personnage-cape-addon.js?v=cape-botte-1-carry-flat1';
import {attachHeroGear} from './hero-gear.js?v=carry-flat-1';
import {shapeHeroFigure} from './hero-figure.js';
import {applyHexSuit} from './hero-suit.js';
import {attachHeroHelmet} from './hero-helmets.js?v=tete-nue-1';
import {attachBareHead} from './hero-bare-head.js?v=lylu-visage-8';
import {attachUltimateCarbon,ULTIMATE_STAGE} from './hero-ultimate-carbon.js';
import {attachCombatOutfits} from './hero-combat-outfits.js';
import {suitStage} from './armor-progression.js';
import {attachArmModule,ARM_MODULE_BONE} from './hero-arm-module.js';

export function applyShadowMaterials(kit,profile){
  // Keep both teams' glow/accent colors while replacing the pale AÉGIS shell
  // with the graphite armour from the isolated Shadow Unit preview.
  const colors={...profile.armor,rose:0x232630,pearl:0x575d68,
    dark:0x15171d,steel:0x444a55,suit:0x101218,
    visor:0x090b10,lens:profile.masculine?0x133758:0x390e28};
  if(kit.gloves)kit.gloves.astraHero=profile.astraId??profile.id;
  kit.setPalette(colors);
  for(const [key,color] of Object.entries({
    rose:0x232630,pearl:0x616773,dark:0x15171d,steel:0x444a55,suit:0x101218
  })){
    if(kit.armorMaterials?.[key]?.color)kit.armorMaterials[key].color.setHex(color);
    if(kit.materials?.[key]?.color)kit.materials[key].color.setHex(color);
  }
}

export function installShadowUnit(model,profile,{ultimateLoad,armModuleLoad,combatLoad,loadHeroTexture}={}){
  if(model.shadowUnit)return model.shadowUnit;
  const armour=attachShadowConcept(model,profile);
  const cape=addCapeToOriginalSoldier(model,profile);
  // Torn front tabard and the Blender gear of the concept art (cowl, belt, riveted plates); no default rifle on the back.
  const tabard=addCapeToOriginalSoldier(model,profile,{front:true});
  const gear=attachHeroGear(model,profile,{cape,tabard,armour,loadHeroTexture});
  // GHJU's feminine figure: the rig itself is reshaped last, once every plate and cloth has been fitted in bind pose.
  const figure=shapeHeroFigure(model,profile);
  // The undersuit: honeycomb of small hexagonal cells (plum for GHJU, blue for LYLU) instead of a plain black.
  const suit=applyHexSuit(model,profile,{loadHeroTexture});
  const athletic=createAthleticShape(T,model.root,{hero:profile.id,armored:true});
  athletic.set(fitnessProgress(readHideoutProfile(profile.id).fitness));
  const outfits=installOutfitStages(model,profile,{armour,gear});
  // Tenues 4 et 5 : casques fournis (GHJU rose, LYLU bleu à visière animée).
  const airBoots=attachAirBoots(model,profile,{armour,onChange:()=>outfits.refreshBoots()});outfits.setBootOverride(()=>airBoots.visible);
  const helmet=attachHeroHelmet(model,profile,{armour,outfits,loadHeroTexture});
  // Tête nue : seulement quand le joueur a retiré son casque (flight.bareHead, écrit par le bouton du casque).
  const bareHead=attachBareHead(model,helmet.id,{helmet});
  // Tenue 6 : plaques Ultimate Carbon (Blender), visibles seulement quand elles sont chargées et la tenue portée.
  // Tenue 6 : module d'avant-bras gauche (canon à énergie + grappin, hero-arm-module.js), chargé à la première mise de la
  // tenue et visible avec elle. Il remplace sur cet avant-bras le projecteur (tenue 2) et le lanceur (tenue 4).
  let arm=null,armReplaces=false;
  const syncArm=()=>{if(arm)arm.setVisible(ultimate.visible);};
  const replaceForearm=()=>{if(armReplaces||!arm?.loaded)return;armReplaces=true;const bone=model.actor?.bone?.(ARM_MODULE_BONE);
    for(const g of bone?.children||[])if(g.userData.outfitStage===2||g.userData.outfitStage===4)g.userData.outfitMax=5;outfits.refreshUltimate();};
  const ensureArm=n=>{if(arm||suitStage(n)!==ULTIMATE_STAGE||!model.actor?.bone)return;
    arm=attachArmModule(model,profile,{...(armModuleLoad?{load:armModuleLoad}:{}),materials:ultimate.materials});syncArm();
    Promise.all([arm.ready,outfits.ready]).then(([ok])=>{if(ok){replaceForearm();syncArm();}});};
  const ultimate=attachUltimateCarbon(model,profile,{...(ultimateLoad?{load:ultimateLoad}:{}),loadHeroTexture,onReady:()=>{outfits.refreshUltimate();syncArm();refitCloth();syncJetpackFit();}});
  outfits.setUltimateOverride(()=>ultimate.visible);
  // Tenues 1 à 5 : plaques propres à chaque tenue (Blender, d'après la planche), qui remplacent l'ancienne armure partagée.
  // Jetpack NPS-03 plaqué sur le dos RÉEL de la tenue portée (décembre 2026) : le dos est relevé en pose de liaison
  // dans l'emprise du module (plaques, ceinture, harnais), et le coussin du jetpack s'y pose. Valeurs fixes = repli.
  const JET_FRONT_OFFSET=.004;
  const jetFallback=()=>combat.visible?(.128+Math.max(0,combat.stage-3)*.003):.271;
  let jetFitKey='';
  const jetBackDepth=()=>{
    const jet=model.jetpackFX;if(!jet?.root||!model.actor?.bones?.length)return null;
    const p=measureBodyProfile(model,{exclude:[cape.anchor,tabard?.anchor,jet.root,...gear.anchors.filter(g=>/harnais|étui|module nano/.test(g.name))]});
    gear.setCarrySurface(p);
    // Emprise du coussin dorsal du module (repère du personnage, pose de liaison) : centrée sur JETPACK_MOUNT.
    const x0=-.10,x1=.10,y0=1.28,y1=1.52;
    const values=[];
    for(let y=y0;y<=y1;y+=p.step)for(let x=x0;x<=x1;x+=p.step){
      const ix=Math.round((x-p.x0)/p.step),iy=Math.round((y-p.y0)/p.step);if(ix<0||iy<0||ix>=p.nx||iy>=p.ny)continue;
      const v=p.back[iy*p.nx+ix];if(Number.isFinite(v))values.push(v);}
    if(values.length<20)return null;values.sort((a,b)=>a-b);
    // 85e centile du dos : le coussin repose sur les plaques ; seules les arêtes les plus saillantes entrent dans
    // le volume du module (invisibles), au lieu de laisser un vide partout ailleurs.
    const z=values[Math.floor(values.length*.85)];
    // Le module dépasse de son point de montage d'environ 1,2 cm vers le dos (coussin, pattes) : on le compense.
    const set=z+JET_FRONT_OFFSET;
    return set>.08&&set<.4?set:null;
  };
  const syncJetpackFit=()=>{
    const jet=model.jetpackFX;if(!jet?.setBackSurface)return;
    const key=[suitStage(model.equipmentLevel),ultimate.loaded,ultimate.visible,combat.visible,combat.stage,gear.anchors.length,!!jet.root?.children.length].join(':');
    if(key===jetFitKey)return;jetFitKey=key;
    let z=null;try{z=jetBackDepth();}catch{}
    jet.setBackSurface(z??jetFallback());model.jetpackFit=jet.root.userData.fit={back:z,fallback:z==null,was:jetFallback()};
  };
  const combat=attachCombatOutfits(model,profile,{...(combatLoad?{load:combatLoad}:{}),loadHeroTexture,onReady:()=>{outfits.refreshCombat();syncJetpackFit();}});
  outfits.setCombatOverride(()=>combat.visible);
  // Tenue 6 : cape et tabard nets, découpés en lanières.
  // Planche des tenues (décembre 2026) : cape et tabard réservés à la tenue 6 ; les tenues 1 à 5 n'en ont pas.
  // Le tissu suit la surface RÉELLE de la tenue 6 (plaques Ultimate, ceinture, écharpe, hanches), relevée en pose de
  // liaison dès que ces pièces sont chargées : il ne passe jamais à l'intérieur du corps (décembre 2026).
  let clothFitKey='';
  const refitCloth=()=>{
    if(!cape.anchor.visible)return;
    const key=[ultimate.loaded,combat.visible,gear.anchors.length].join(':');if(key===clothFitKey)return;clothFitKey=key;
    const exclude=[cape.anchor,tabard?.anchor,model.jetpackFX?.root,...gear.anchors.filter(g=>/harnais|étui|module nano/.test(g.name))];
    const profile=measureBodyProfile(model,{exclude});cape.setBodyProfile(profile);tabard?.setBodyProfile?.(profile);
  };
  const syncCloth=n=>{const on=suitStage(n)===ULTIMATE_STAGE;cape.anchor.visible=on;if(tabard?.anchor)tabard.anchor.visible=on;if(on)refitCloth();};
  const astra=attachAstra(model,helmet,()=>{
    outfits.refreshUltimate();syncAstraGear();jetFitKey='';syncJetpackFit();
  },profile);
  outfits.setAstraOverride(()=>astra.visible);
  const syncAstraGear=()=>{
    for(const g of gear.anchors)if(/capuche drapée|ceinture tactique/.test(g.name))g.visible=!astra.visible&&model.equipmentLevel!==ULTIMATE_STAGE;
    astra.syncHead();
  };
  const stageLevel=model.setLevel;
  model.setLevel=n=>{
    const level=suitStage(n),was=ultimate.visible,wasCombat=combat.visible;
    stageLevel(level);astra.sync(level);airBoots.sync(level);suit.setStage(level);
    helmet.sync(level);ultimate.sync(level);combat.sync(level);
    if(wasCombat!==combat.visible)outfits.refreshCombat();
    gear.setUltimate(level===ULTIMATE_STAGE);syncCloth(level);ensureArm(level);syncArm();
    if(was!==ultimate.visible)outfits.refreshUltimate();
    syncAstraGear();syncJetpackFit();
  };
  syncJetpackFit();suit.setStage(suitStage(model.equipmentLevel));gear.setUltimate(suitStage(model.equipmentLevel)>=ULTIMATE_STAGE);syncCloth(model.equipmentLevel);
  gear.ready?.then?.(()=>{syncAstraGear();clothFitKey='';refitCloth();jetFitKey='';syncJetpackFit();});

  // Drive the cape with the soldier's actual animation clock. This covers
  // 3rd-person campaign, arena, stand, outfit, lobby and AT HOME companion.
  // The wearer remains invisible in WebXR FPS, exactly like the source game.
  const animate=model.animate.bind(model);
  model.animate=(time,moving,recoil,reload,trigger,dt,flight={})=>{
    armour.restoreAttachments();
    gear.setSuitModule(flight.suitModule);
    helmet.update(dt);bareHead.set(flight.bareHead);bareHead.update(dt);if(astra.visible)astra.syncHead();
    animate(time,moving,recoil,reload,trigger,dt,flight);
    // The animation updates the retracting stage-7 jetpack first, so the
    // visual magnet follows its actual visible casing in the SAME frame.
    gear.setStowed(flight.carriedWeapons,model.weapon,flight.unarmed,flight.weaponParts);
    const locomotion=model.locomotion||{};
    const travelling=(locomotion.speed||0)>.1;
    const movement=flight.airborne||flight.fall&&!flight.fall.sol?'jump':flight.crouched&&travelling?'crouchWalk':
      model.nativeMotion==='run'?'run':travelling?'walk':'idle';
    if(cape.anchor.visible)cape.update(time,movement,.63,{velocity:locomotion.forward||0,lateral:locomotion.lateral||0,turn:locomotion.turn||0,vertical:locomotion.verticalSpeed||0});
    if(tabard.anchor?.visible!==false)tabard.update(time,movement,.63,{velocity:locomotion.forward||0,lateral:locomotion.lateral||0,turn:locomotion.turn||0,vertical:locomotion.verticalSpeed||0});
  };
  const dispose=model.dispose.bind(model);
  model.dispose=()=>{
    astra.dispose();airBoots.dispose();arm?.dispose();combat.dispose();ultimate.dispose();helmet.dispose();bareHead.dispose();outfits.dispose();armour.dispose();
    cape.dispose();tabard.dispose();gear.dispose();athletic.dispose();suit.dispose();figure?.dispose();
    dispose();
  };
  model.shadowUnit={astra,airBoots,outfits,helmet,bareHead,ultimate,combat,armour,cape,tabard,gear,figure,suit,athletic,profile:profile.id,get arm(){return arm;}};
  return model.shadowUnit;
}
