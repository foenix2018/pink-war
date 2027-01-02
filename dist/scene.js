import {updateCampaignOptics,disposeCampaignOptics} from './campaign-optics.js?v=fixture-coverage-2';
import {trackArmorTarget} from './armor-contact.js';
import {hubProfile} from './hub-performance.js?v=hub-ios-ultra-1';
import {shadowsEnabled} from './shadow-options.js';
import { rangeDynamicShadows } from './range-shadows.js?v=hub-ios-ultra-1';
import {campaignPortalSites,activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
import {rendererLabel} from './renderer-policy.js';
import {createSupplyPickup} from './power-props.js';
import {createElectricPortal,createElectricPortalSet} from './electric-portal.js';
import {createStairHardware} from './stair-hardware.js';
import { createSentinel, loadSE03 } from './sentinel-mk9.js?v=se03-blender-1';
import {createTrooperEnemy,preloadTroopers} from './trooper-enemy.js?v=melee-1';
import {createWorldShadows,createGroundOcclusion,localShadowMapsAllowed} from './world-shadows.js';
import * as T from './vendor/three.webgpu.min.js';
import { WebGLRenderer } from './vendor/three.module.min.js';
import { PORTAL, COVER_WALLS, CATWALK, WEAPONS,starterWeaponIndex } from './game-logic.js';
import { createCharacterKit, createSoldier as buildSoldier } from './soldier.js';
import { installShadowUnit, applyShadowMaterials } from './shadow-unit-game.js';
import { buildGun } from './weapons.js';
import { setKenneyAccent } from './kenney-blasters.js';
import { createGlove } from './hands.js';
import { CHARACTERS, characterForId, NOX_ENABLED, NOX_FORCED, NOX_PROFILE } from './characters.js';
import { createNoxSoldier } from './nox-soldier.js';
import { createSurfaceDetails } from './surfaces.js';
import {preloadBR11} from './br11.js';
import {preloadProbeS19V3} from './probe-s19-v3.js';
import {createHologramActorPresentation} from './range-hologram.js?v=live-2';
import {preloadSP09} from './sp09.js';
import { createEnemyFactory } from './enemies.js?v=3.77-briseur-v3';
import {createEnemyDestructionFX} from './enemy-destruction-fx.js';
import {probeRotorAt} from './probe-damage.js';
import { createFortifiedArena, paintFortressSky } from './arena-fortress.js?v=pw-water-2';
import { createTraversalArt } from './traversal-art.js';
import { createLaserFX } from './laser-fx.js';
import { createCombatFX } from './combat-fx.js';
import { createShootingRangeArt } from './shooting-range-art.js?v=stand-porte-2';
import { createStandDecor,standBlenderVoulu } from './stand-decor.js';
import { createMoon } from './moon.js';
import { createNoxLabArt } from './nox-lab-art.js?v=noxlab-1';
import {createCampaignArt as createBreachArt} from './breach-art.js';
import { graphicsProfile,renderPixelRatio,createCompatibleRenderer,warmRenderer } from './renderer-policy.js';

const emptyCampaignArt=Object.freeze({obstacles:Object.freeze([]),setVisible(){},update(){},updateLift(){},stats:()=>({visible:false,assetSource:null})});

const v = (x, y, z) => new T.Vector3(x, y, z);
const material = (color, roughness = .6, metalness = .25) => new T.MeshStandardMaterial({ color, roughness, metalness });
const neon = (color) => new T.MeshBasicMaterial({ color, toneMapped: false });

function canvasTexture(width, height, paint) {
  const c = document.createElement('canvas'); c.width = width; c.height = height; paint(c.getContext('2d'), width, height);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const glowTexture = () => canvasTexture(128, 128, (c, w) => {
  const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(.15, 'rgba(255,255,255,.55)'); g.addColorStop(.4, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, w);
});

export async function createScene(canvas, quality, forceWebGL = false, characterId = 'ghju', { startInRange = false, fastArena = false, chargement = null } = {}) {
  loadSE03().catch(()=>{}); // SE-03 (vague 1 de l'arène) : modèle Blender préchargé
  let character=characterForId('ghju'),themeApplied=false;
  const palette={...character.palette},themeHalos=[];
  const deviceEnvironment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,
    rendererHint:new URLSearchParams(location.search).get('renderer')};
  const rangeProfile=q=>hubProfile(graphicsProfile(deviceEnvironment,q,forceWebGL),q,{preferCompatible:deviceEnvironment.rendererHint!=='webgpu'});
  // Le stand Blender (stand-decor.js) se dessine en WebGL 2 ; `?renderer=webgpu` garde l'ancien décor.
  const profile=startInRange?{...rangeProfile(quality),...(deviceEnvironment.rendererHint==='webgpu'?{}:{preferWebGL:true})}:graphicsProfile(deviceEnvironment,quality,forceWebGL);
  let activeProfile=profile;
  const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
  canvas=prepared.canvas;const renderer=prepared.renderer;
  let lost = false, recovery = null,released=false;
  const configure = instance => {
    instance.outputColorSpace = T.SRGBColorSpace; instance.toneMapping = T.ACESFilmicToneMapping; instance.toneMappingExposure = 1.08;
    instance.shadowMap.enabled = shadowsEnabled()&&profile.shadows; instance.shadowMap.type = T.PCFShadowMap;
    instance.onDeviceLost = info => {
      instance._isDeviceLost = true;
      if (instance === renderer&&!released&&!lost) { lost = true; console.warn('Rétablissement automatique du rendu 3D.', info.reason || 'device lost'); window.dispatchEvent(new CustomEvent('pink-war-context-lost')); }
    };
  };
  configure(renderer);
  const contextLost=event=>{event.preventDefault();if(!released&&!lost){lost=true;window.dispatchEvent(new CustomEvent('pink-war-context-lost'));}};
  canvas.addEventListener('webglcontextlost',contextLost);
  const scene = new T.Scene(); scene.background = new T.Color(0x302439); scene.fog = new T.FogExp2(0x423042, .008);
  const surfaces=createSurfaceDetails();
  const camera = new T.PerspectiveCamera(62, 1, .08, 650); camera.rotation.order = 'YXZ'; scene.add(camera);
  const mats = {
    ground: material(0x292731, .84, .25), tile: material(0x33303d, .73, .2), structure: material(0x393442, .8, .18),
    lightStone: material(0x796673, .84, .05), dark: material(palette.ink, .65, .55), steel: material(palette.steel, .35, .65),
    armor: material(0xd96799, .32, .58), armorLight: material(0xf3b1cc, .35, .4), suit: material(0x292235, .87, .12),
    hair: material(0xf1a5cb, .9, .05), visor: material(0x251d39, .15, .85), white: material(palette.white, .5, .45),
    rose: neon(palette.rose), pale: neon(palette.pale), violet: neon(palette.violet), cyan: neon(0x9fe6da),
    monster: material(0x43345b, .54, .5), monsterElite: material(0x63415a, .42, .65), monsterFace: material(0x211d31, .3, .66)
  };
  for(const mat of [mats.armor,mats.armorLight,mats.monster,mats.monsterElite])mat.roughnessMap=surfaces.coating;
  for(const mat of [mats.monster,mats.monsterElite]){mat.map=surfaces.machine;mat.bumpMap=surfaces.machine;mat.bumpScale=.004;}
  // Reflections belong to character equipment. Keeping them off the floor and buildings saves
  // a full-screen environment lookup in each eye, while the painted metal and visors keep their finish.
  for(const mat of [mats.dark,mats.steel,mats.armor,mats.armorLight,mats.visor,mats.monster,mats.monsterElite,mats.monsterFace]) {
    mat.envMap=surfaces.environment;mat.envMapIntensity=.42;
  }
  const geometries = { box: new T.BoxGeometry(1, 1, 1), sphere: new T.SphereGeometry(1, 12, 8), ico: new T.IcosahedronGeometry(1, 0),
    cylinder: new T.CylinderGeometry(1, 1, 1, 10), capsule: new T.CapsuleGeometry(.16, .45, 4, 8) };
  const glow = glowTexture();
  function mesh(geometry, mat, parent, position = [0, 0, 0], scale = [1, 1, 1], shadow = true) {
    const m = new T.Mesh(geometry, mat); m.position.set(...position); m.scale.set(...scale); m.castShadow = shadow; m.receiveShadow = shadow; parent.add(m); return m;
  }
  const box = (mat, parent, pos, scale, shadow = true) => mesh(geometries.box, mat, parent, pos, scale, shadow);
  function halo(parent, pos, size, color = palette.rose, opacity = .45) {
    const m = new T.SpriteMaterial({ map: glow, color, transparent: true, opacity, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
    const s = new T.Sprite(m); s.position.set(...pos); s.scale.set(size, size, 1); parent.add(s);themeHalos.push(s);return s;
  }

  const skyTexture = canvasTexture(profile.skyWidth,profile.skyWidth/2,paintFortressSky);
  const sky = new T.Mesh(new T.SphereGeometry(490, 32, 16), new T.MeshBasicMaterial({ map: skyTexture, side: T.BackSide, fog: false, dithering: true })); scene.add(sky);
  // The moon is a camera-relative celestial backdrop, not a world obstacle.
  // The depth buffer still lets buildings and smoke geometry occlude its glow.
  const moon = createMoon(scene, glow);
  const hemisphere=new T.HemisphereLight(0xa9c9e5,0x344058,1.32);scene.add(hemisphere);
  const sun = new T.DirectionalLight(0xb5d7ff, 2.25); sun.position.set(-30, 50, 20); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -40; sun.shadow.camera.right = 40; sun.shadow.camera.top = 40; sun.shadow.camera.bottom = -40; sun.shadow.camera.near = 1; sun.shadow.camera.far = 135; sun.shadow.bias = -.0015; sun.shadow.normalBias = .045; scene.add(sun);scene.add(sun.target);
  const worldShadows=createWorldShadows(T,{scene,renderer,light:sun,profile:{...profile,localOnly:profile.economy||profile.phone},direction:{x:-30,y:50,z:20}});
  let shadowTime=0,shadowEntities=[],shadowHeight=e=>e.elevation||e.homeHeight||0;
  function trackShadows(x,z,elevation=0){
    // Selection changes the canonical sun direction; the map follows play.
    const stand=standActif(),direction=stand?{x:-1.6,y:9,z:1.3}:rangeActive?{x:-4,y:4.4,z:3}:{x:-30,y:50,z:20};
    // Ground contact remains active, but the stand owns its own ceiling maps.
    worldShadows.update(shadowTime,{x,z,elevation},{entities:shadowEntities,heightAt:shadowHeight,
      maps:(!rangeActive||stand)&&(activeProfile.shadows||localShadowMapsAllowed(activeProfile,quality)),manageRenderer:!rangeActive||stand});
    sun.position.set(sun.target.position.x+direction.x,elevation+direction.y,sun.target.position.z+direction.z);
  }
  const rim = new T.DirectionalLight(0x9abfff, 1.08); rim.position.set(30, 12, -35); scene.add(rim);
  const obstacles=[],arenaObstacles=[];
  const arenaRoot=new T.Group();arenaRoot.name='Carte Survie / indépendante';arenaRoot.visible=false;scene.add(arenaRoot);
  let city=null,traversal=null,arenaOcclusion=null;
  function ensureArena(){
    if(city)return;
    const batches = new Map();
    const batch = (mat, pos, scale, rot = 0) => { if (!batches.has(mat)) batches.set(mat, []); batches.get(mat).push({ pos, scale, rot }); };
    const beforeArena=new Set(scene.children);
    city = createFortifiedArena(T,scene,arenaObstacles,COVER_WALLS,{quality:profile.artQuality,environment:surfaces.environment,webgpu:!!renderer.backend?.isWebGPUBackend,immersiveEconomy:fastArena});
    const cityMats = city.materials;
    traversal = createTraversalArt(scene, arenaObstacles, cityMats, {low:fastArena||profile.artQuality==='low'});
    for(const child of [...scene.children])if(!beforeArena.has(child))arenaRoot.add(child);
    // A traversable service bridge: stepped approaches, a level deck, and guarded sides.
    const bridgeX = CATWALK.x, bridgeWidth = 5.8, stairCount = 12;
    const stairDepth = (CATWALK.end - CATWALK.landing) / stairCount, stairRise = CATWALK.height / stairCount;
    const addWalkSurface = (x, z, width, depth, y, height) => arenaObstacles.push({ x, z, hx: width / 2, hz: depth / 2, y, height, walkableSurface: true, surface: 'metal' });
    for (let i = 1; i <= stairCount; i++) {
      const upZ = CATWALK.end - (i - .5) * stairDepth, upHeight = i * stairRise;
      batch(cityMats.black, [bridgeX, upHeight / 2, upZ], [bridgeWidth, upHeight, stairDepth]);
      batch(cityMats.steel, [bridgeX, upHeight - .025, upZ], [bridgeWidth - .08, .05, stairDepth - .06]);
      batch(cityMats.yellow, [bridgeX, upHeight + .012, upZ - stairDepth * .36], [bridgeWidth - .45, .025, .045]);
      addWalkSurface(bridgeX, upZ, bridgeWidth, stairDepth, 0, upHeight);

      const downZ = -CATWALK.landing - (i - .5) * stairDepth, downHeight = (stairCount - i) * stairRise;
      if (downHeight > 0) {
        batch(cityMats.black, [bridgeX, downHeight / 2, downZ], [bridgeWidth, downHeight, stairDepth]);
        batch(cityMats.steel, [bridgeX, downHeight - .025, downZ], [bridgeWidth - .08, .05, stairDepth - .06]);
        batch(cityMats.yellow, [bridgeX, downHeight + .012, downZ - stairDepth * .36], [bridgeWidth - .45, .025, .045]);
        addWalkSurface(bridgeX, downZ, bridgeWidth, stairDepth, 0, downHeight);
      }
    }
    for(const sign of [1,-1])createStairHardware(T,arenaRoot,{id:'arene-passerelle-'+sign,x:bridgeX,halfWidth:bridgeWidth/2,bottomZ:sign===1?CATWALK.end:-CATWALK.end+stairDepth,topZ:sign*CATWALK.landing,base:0,height:sign===1?CATWALK.height:CATWALK.height-stairRise},{low:profile.artQuality==='low',steps:sign===1?stairCount:stairCount-1,railInset:.35,materials:{steel:cityMats.steel,dark:cityMats.black}});
    const deckLength = CATWALK.landing * 2;
    batch(cityMats.black, [bridgeX, CATWALK.height - .06, 0], [bridgeWidth, .12, deckLength]);
    batch(cityMats.steel, [bridgeX, CATWALK.height + .012, 0], [bridgeWidth - .08, .035, deckLength - .08]);
    addWalkSurface(bridgeX, 0, bridgeWidth, deckLength, CATWALK.height, .12);
    for (const side of [-1, 1]) {
      const railX = bridgeX + side * 2.55;
      // Invisible collision volume keeps the player on the walkway; visible bars follow the stairs.
      arenaObstacles.push({ x: railX, z: 0, hx: .1, hz: CATWALK.end + .35, height: 2.55 });
      for (let z = -6; z <= 6; z += 2) {
        batch(cityMats.steel, [railX, CATWALK.height + .41, z], [.13, .82, .14]);
        if (z < 6) batch(cityMats.yellow, [railX, CATWALK.height + .84, z + 1], [.09, .07, 1.96]);
      }
    }
    for (const z of [-6.5, 6.5]) for (const side of [-1, 1]) {
      batch(cityMats.concrete, [bridgeX + side * 2.22, CATWALK.height / 2, z], [.26, CATWALK.height, .32]);
    }
    for (const [mat, items] of batches) {
      const instance = new T.InstancedMesh(geometries.box, mat, items.length); const matrix = new T.Matrix4(), q = new T.Quaternion();
      items.forEach((item, i) => { if (typeof item.rot === 'number') q.setFromAxisAngle(v(0,1,0),item.rot); else q.setFromEuler(v(item.rot.x||0,item.rot.y||0,item.rot.z||0)); matrix.compose(v(...item.pos), q, v(...item.scale)); instance.setMatrixAt(i,matrix); });
      instance.castShadow = !mat.isMeshBasicMaterial; instance.receiveShadow = !mat.isMeshBasicMaterial; instance.computeBoundingSphere(); arenaRoot.add(instance);
    }

    arenaOcclusion=createGroundOcclusion(T,arenaRoot,arenaObstacles,{compact:fastArena||profile.artQuality==='low'});
    city.setAccent(palette.rose);
  }

  const combatFX = createCombatFX(T, scene, palette);
  const laserFX=createLaserFX(T,scene,palette);
  const bladeLight=new T.PointLight(palette.rose,0,3.2,2);bladeLight.castShadow=false;scene.add(bladeLight);
  function lightBlade(){
    let active=null;scene.traverseVisible(o=>{if(!active&&o.userData.getBladeSegment&&o.userData.index===5)active=o.userData.getBladeSegment();});
    bladeLight.intensity=active&&active.extension>.1?2.4*active.extension:0;
    if(active){bladeLight.position.set((active.base.x+active.tip.x)/2,(active.base.y+active.tip.y)/2,(active.base.z+active.tip.z)/2);bladeLight.color.setHex(palette.rose);}
  }

  const primaryPortal=createElectricPortal(T,{height:14.3,low:profile.phone||profile.headset,webgpu:!!renderer.backend?.isWebGPUBackend});
  const portal=primaryPortal.group;portal.position.set(PORTAL.x,0,PORTAL.z);scene.add(portal);
  const dustPositions = new Float32Array(100*3); for(let i=0;i<100;i++){dustPositions[i*3]=(Math.random()-.5)*35;dustPositions[i*3+1]=Math.random()*18;dustPositions[i*3+2]=PORTAL.z+(Math.random()-.5)*20;}
  const dustGeo = new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(dustPositions,3));const dust=new T.Points(dustGeo,new T.PointsMaterial({color:palette.pale,size:.045,transparent:true,opacity:.6,sizeAttenuation:true,depthWrite:false}));scene.add(dust);

  function paintEmblem(c,w,h){
    c.fillStyle=character.masculine?'#142b42':'#281d33';c.fillRect(0,0,w,h);c.strokeStyle=character.masculine?'#b8d7f6':'#f2bbd4';c.lineWidth=5;c.strokeRect(4,4,w-8,h-8);
    c.fillStyle=character.accent;c.beginPath();c.moveTo(128,13);c.lineTo(106,39);c.lineTo(84,23);c.lineTo(88,52);c.lineTo(168,52);c.lineTo(172,23);c.lineTo(150,39);c.closePath();c.fill();
    c.fillStyle=character.masculine?'#e7f5ff':'#ffe7ef';c.font='bold 38px monospace';c.textAlign='center';c.fillText(character.name,w/2,91);
    c.fillStyle=character.accent;c.font='19px monospace';c.fillText('— 07 —',w/2,116);
  }
  const emblem=canvasTexture(256,128,paintEmblem);
  const characterKit = createCharacterKit(emblem,surfaces);
  // A bare gloved right hand with its forearm, for the free controller in a headset.
  const createHand = (options = {}) => createGlove(characterKit.gloves,options);
  const createGun = (options = {}) => buildGun({ mats, gloves: characterKit.gloves, sleeve: options.sleeve !== false, makeFlash: parent => halo(parent, [0, 0, 0], .6, palette.rose, .7) });
  // GHJU and LYLU are built up front; NOX-1 (a 4,6 Mo model) only when he is the chosen character or is forced with ?character=nox.
  const makeSoldier=profile=>{
    const model=profile.robot?createNoxSoldier(characterKit,createGun,profile):buildSoldier(characterKit,createGun,profile);
    if(!profile.robot)installShadowUnit(model,profile);
    model.root.visible=false;scene.add(model.root);return model;
  };
  const startId=NOX_FORCED||characterId==='nox'&&NOX_ENABLED?'nox':fastArena?characterForId(characterId).id:'ghju';
  const profiles=fastArena?[characterForId(startId)]:[...CHARACTERS,...(NOX_FORCED||characterId==='nox'&&NOX_ENABLED?[NOX_PROFILE]:[])];
  const soldiers=Object.fromEntries(profiles.map(profile=>[profile.id,makeSoldier(profile)]));
  soldiers[startId].root.visible=true;
  let soldier=soldiers[startId];
  if(NOX_FORCED)Object.defineProperty(window,'__NOX_DEBUG',{configurable:true,get:()=>({soldier,soldiers,camera,scene,renderer})});
  function setPlayerVisible(visible){for(const [id,model] of Object.entries(soldiers))model.root.visible=!!visible&&id===character.id;}
  const weapon=new T.Group();const fpsGun=createGun();weapon.add(fpsGun);weapon.position.set(.19,-.24,-.56);camera.add(weapon);weapon.visible=false;
  // A separate camera-relative sword survives the instant model switch: the
  // outgoing hilt travels to the lower left before the replacement weapon rises.
  const holsterGun=createGun();holsterGun.userData.setVariant(5);
  holsterGun.visible=false;camera.add(holsterGun);
  holsterGun.position.set(-.24,-.22,-.53);

  function setEquipment(level){soldier.setLevel(level);fpsGun.userData.setLevel(level);holsterGun.userData.setLevel(level);}

  function setCharacter(id){
    const next=characterForId(id);if(themeApplied&&next.id===character.id)return;
    character=next;Object.assign(palette,character.palette);
    const previous=soldier;soldier=soldiers[character.id]||=makeSoldier(character);
    if(previous!==soldier){
      soldier.root.position.copy(previous.root.position);soldier.root.rotation.copy(previous.root.rotation);soldier.root.scale.copy(previous.root.scale);
      soldier.root.visible=previous.root.visible;previous.root.visible=false;soldier.setLevel(previous.equipmentLevel);
    }
    soldier.setWeapon(fpsGun.userData.index);
    applyShadowMaterials(characterKit,character);
    const colors={...character.world,...palette,dark:palette.ink,cyan:character.world.cyan};
    for(const [name,mat] of Object.entries(mats))mat.color.setHex(colors[name]);
    scene.background.setHex(character.masculine?0x16243c:0x261d32);scene.fog.color.setHex(0x302030);scene.fog.density=.0034;
    hemisphere.color.setHex(0xa9c9e5);hemisphere.groundColor.setHex(0x344058);
    sun.color.setHex(0xb5d7ff);rim.color.setHex(0x9abfff);city?.setAccent(palette.rose);combatFX.setAccent(palette.rose);laserFX.setAccent(palette.rose);setKenneyAccent(palette.rose);
    dust.material.color.setHex(palette.pale);
    for(const sprite of themeHalos)sprite.material.color.setHex(palette.rose);
    for(const [texture,paint] of [[skyTexture,paintFortressSky],[emblem,paintEmblem]]){
      const canvas=texture.image;paint(canvas.getContext('2d'),canvas.width,canvas.height);texture.needsUpdate=true;
    }
    themeApplied=true;
  }
  setCharacter(characterId);


  // Physical armory with open support frame and local indicators.
  const weaponStations=new Map();
  function makeStation(offer) {
    const base=new T.Group();base.name='AEGIS / armurerie de terrain';base.position.set(offer.x,offer.elevation||0,offer.z);scene.add(base);
    const own=[];
    const part=(g,m,p,rotation=0)=>{own.push(g);const o=mesh(g,m,base,p);o.rotation.z=rotation;return o;};
    const block=(w,h,d,p,m=mats.steel,rotation=0)=>part(new T.BoxGeometry(w,h,d),m,p,rotation);
    const post=(r,h,p,m=mats.steel,rotation=0)=>part(new T.CylinderGeometry(r,r,h,12),m,p,rotation);
    for(const q of [-1,1]){
      block(.19,.12,.87,[q*.48,.06,0]);
      post(.065,1.04,[q*.48,.59,-.24]);
      post(.055,.83,[q*.48,.49,.18],mats.steel,q*.16);
      block(.14,.18,.12,[q*.48,1.12,0]);
      block(.16,.075,.58,[q*.48,1.22,0]);
      block(.10,.045,.20,[q*.48,1.28,.13],mats.rose);
    }
    block(1.14,.11,.76,[0,1.15,0]);
    block(.87,.08,.55,[0,1.245,0],mats.dark);
    block(.66,.35,.10,[0,.68,-.29],mats.dark);
    block(.49,.20,.035,[0,.73,-.22],mats.pale);
    for(let i=0;i<4;i++)block(.065,.035,.055,[-.15+i*.10,.55,-.205]);
    const indicator=block(.27,.055,.07,[0,.91,-.22],mats.rose);
    const float=new T.Group();base.add(float);
    // Reuse the real in-game weapon geometry, but hide its glove grips for an unmanned pickup.
    const item=createGun({sleeve:false});item.userData.setVariant(offer.index);
    item.userData.hand.visible=false;item.userData.support.visible=false;
    item.scale.setScalar(1.65);float.add(item);
    return {base,indicator,float,offer,own};
  }
  function updateStations(sim,time) {
    const visible=new Set();
    for(const offer of sim.weaponOffers||[]){
      visible.add(offer.index);let station=weaponStations.get(offer.index);
      if(!station){station=makeStation(offer);weaponStations.set(offer.index,station);}
      const grow=Math.min(1,(time-(offer.createdAt||0))*1.2);
      const ease=grow*grow*(3-2*grow);
      station.base.position.set(offer.x,offer.elevation||0,offer.z);
      station.float.position.set(0,1.31+ease*.14,0);
      station.float.rotation.y=Math.PI/2;station.indicator.scale.x=.8+.2*Math.sin(time*2.7);
    }
    for(const [index,station] of weaponStations)if(!visible.has(index)){
      scene.remove(station.base);for(const g of station.own)g.dispose();
      weaponStations.delete(index);
    }
  }
  // Damaged machines smoke/spark with HP loss, then collapse onto their
  // existing footprint and self-destruct. The original rig stays in the scene
  // until the blast, so skeletal models never get reparented/disposed early.
  const enemyFailureFX=createEnemyDestructionFX(T,scene,{camera,low:profile.phone||profile.headset||quality==='low',maxDeaths:9});
  // sync observes normal deaths before invisible rigs are culled. A melee hit
  // can also arrive afterwards, just before the same event queue is drained.
  const seenDeaths=new WeakSet();
  function beginDeath(id,sim,event){
    if(sim.targets?.some(t=>t.hologram&&t.id===id))return;
    if(seenDeaths.has(event))return;
    seenDeaths.add(event);
    const original=monsters.get(id);
    if(!original){enemyFailureFX.burstAt(event,sim.surfaceHeight(event.x,event.z,sim.time,event.y));return;}
    if(original.userData.human){monsters.delete(id);original.userData.die?.();fallenHumans.push({m:original,until:sim.time+7});return;}
    monsters.delete(id);
    const ground=sim.surfaceHeight(event.x,event.z,sim.time,original.position.y+.1);
    enemyFailureFX.kill(original,{id,form:event.form||original.userData.form,x:event.x,z:event.z,groundY:ground});
  }
  const electricPortals=createElectricPortalSet(T,scene,{low:profile.phone||profile.headset||quality==='low',webgpu:!!renderer.backend?.isWebGPUBackend});
  let portalSites=[],portalTime=0,portalFrame=0;
  function syncSecondaryPortals(sim,time){
    portal.visible=!rangeActive&&!campaignActive&&!sim.wave;
    portalSites=rangeActive?[]:campaignPortalSites(sim,{includeAuthored:true});portalTime=time;electricPortals.sync(portalSites,time,portalFrame);
  }
  const monsters=new Map(), particles=[],probeSparkAt=new Map(),holoPresentation=new Map();
  let holoAssets=null,holoReady=false,holoError='';
  const fallenHumans=[];let troopersWarm=false,sp09Warm=false,br11Warm=false;
  const lowEnemies=profile.phone||profile.headset||quality==='low';
  const enemyFactory=createEnemyFactory(mats,{detail:lowEnemies?'low':'high'});
  const createMonster=(elite,ranged,form,id)=>{if(form==='trooper')return createTrooperEnemy(id);if(form==='sentinel'){const sentinel=createSentinel(T,scene);const m=sentinel.root;m.userData.animate=(time,phase,healthy,e,simTime)=>{sentinel.update(.016,{moving:Math.hypot(e.vx||0,e.vz||0)>.1||e.awareness==='engaged',awareness:e.awareness,shotAt:e.lastShotAt??-9,hitAt:e.hitAt,dead:e.hp<=0,time:simTime??time});};m.userData.sentinel=sentinel;return m;}return enemyFactory.create(elite,ranged,form);};
  // Sparks share two instanced meshes (rose and violet), whatever their number.
  const SPARKS=320,sparkPools=[mats.rose,mats.violet].map(material=>{
    const pool=new T.InstancedMesh(geometries.ico,material,SPARKS);pool.count=0;pool.frustumCulled=false;pool.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(pool);return pool;
  });
  const sparkMatrix=new T.Matrix4(),sparkRotation=new T.Quaternion(),sparkPosition=new T.Vector3(),sparkScale=new T.Vector3();
  function burst(x,y,z,color=palette.rose,count=10){
    const pool=sparkPools[color===palette.rose?0:1];
    for(let i=0;i<count&&particles.length<SPARKS;i++)particles.push({pool,x,y,z,vx:(Math.random()-.5)*7,vy:Math.random()*5,vz:(Math.random()-.5)*7,life:.45+Math.random()*.3,max:.8});
  }
  // Survival pickups: a rose medical cross or an energy cell, turning above a ground ring.
  const pickupMeshes=new Map();
  function makePickup(kind){return createSupplyPickup(T,{kind,webgpu:!!renderer.backend?.isWebGPUBackend,accent:palette.rose,low:profile.phone||quality==='low'}).root;}
  function releaseHologram(id,m){
    const fx=holoPresentation.get(id);if(!fx)return false;
    fx.dispose();holoPresentation.delete(id);
    if(m.userData.sentinel)m.userData.sentinel.dispose();
    else{m.userData.dispose?.();m.removeFromParent();}
    return true;
  }
  function resetDynamic(){city?.reset?.();for(const m of pickupMeshes.values()){m.userData.dispose?.();scene.remove(m);}pickupMeshes.clear();rangeArt?.update(null);combatFX.reset();laserFX.reset();traversal?.update(0);electricPortals.reset();portalSites=[];portalTime=0;primaryPortal.update(0,{age:4});portal.visible=!rangeActive;enemyFailureFX.reset();for(const station of weaponStations.values()){scene.remove(station.base);for(const g of station.own)g.dispose();}weaponStations.clear();for(const [id,m]of monsters){if(!releaseHologram(id,m))scene.remove(m);}monsters.clear();particles.length=0;probeSparkAt.clear();for(const pool of sparkPools)pool.count=0;}
  function sync(sim,time,dt){
    if(rangeActive&&!labActive&&sim.trainingDrill==='enemies'&&sim.trainingActive){
      if(!holoAssets)holoAssets=(async()=>{
        if(!await preloadBR11(lowEnemies))throw Error('BR-11 indisponible');
        await loadSE03();
        if(!await preloadProbeS19V3())throw Error('S-19 indisponible');
        holoReady=true;
      })().catch(error=>{holoError=String(error?.message||error);holoAssets=null;});
      sim.hologramActorsReady=holoReady;
      if(holoError&&!sim.hologramError){sim.failHolograms(holoError);holoError='';}
    }
    if(!br11Warm&&sim.fortressArena&&sim.wave>=1){br11Warm=true;void preloadBR11(lowEnemies);}
    if(!sp09Warm&&sim.fortressArena&&sim.wave>=3){sp09Warm=true;void preloadSP09(lowEnemies);}
    if(!troopersWarm&&sim.wave>=1&&sim.ordreTroopers!==false){troopersWarm=true;preloadTroopers();}
    if(arenaRoot.visible)city?.sync?.(sim);
    if(arenaRoot.visible)city?.fence?.update({...sim.player,y:(sim.player.elevation||0)+(sim.player.crouched?1.05:1.65)},.65,1.2);if(!rangeActive)traversal?.update(sim.time);campaignArt.updateLift(sim.time);combatFX.update(dt,camera);laserFX.update(sim.bullets,dt,sim);if(!rangeActive||standActif()){shadowTime=sim.time;shadowEntities=[...visibleCampaignEnemies(sim).filter(e=>!e.trainingHologram),sim.player];shadowHeight=e=>sim.surfaceHeight(e.x,e.z,sim.time,(e.elevation||0)+.3);trackShadows(sim.player.x,sim.player.z,sim.player.elevation||0);}
    setWeapon(sim.weaponIndex);setEquipment(sim.equipment.level);updateStations(sim,time);syncSecondaryPortals(sim,sim.time);if(rangeActive&&!labActive)rangeArt.update(sim);if(labActive&&labArt)labArt.update(sim,time,renderer,localShadowMapsAllowed(activeProfile,quality));
    if(standActif())rangeArt.decor.suivre(camera.position,sim.time,sim.rangeExit?.open||0);
    if(rangeActive&&!labActive){const observer=sim.interactionPosition||sim.player;if(Math.hypot(observer.x,observer.z-34.9)<12)rangeArt.setArmoryModels(fpsGun.userData.weaponModels,fpsGun.userData.kenneyVersion||0,character.id);rangeArt.shadows.update(sim.time,sim,false,{playerCaster:soldier.root.visible&&!renderer.xr?.isPresenting,armoryRevision:rangeArt.armoryRevision});}
    for(const event of sim.events||[]){
      if(event.type==='kill')beginDeath(event.id,sim,event);
      if(event.type==='probe-rotor-destroyed')burst(event.x,event.y,event.z,palette.violet,8);
    }
    enemyFailureFX.update(dt);
    soldier.root.scale.setScalar(soldier.heightScale);soldier.root.position.set(sim.player.x+(sim.player.tpsCoverOffset?.x||0),sim.player.elevation||0,sim.player.z+(sim.player.tpsCoverOffset?.z||0));soldier.root.rotation.y=sim.player.tpsCoverYaw??sim.player.yaw;
    const present=new Set(),holoTargets=new Map((sim.targets||[]).filter(t=>t.hologram&&t.actor).map(t=>[t.id,t]));
    const allVisible=visibleCampaignEnemies(sim),activeIds=new Set(allVisible.map(e=>e.id));
    if(rangeActive&&!labActive)for(const t of holoTargets.values())if(!activeIds.has(t.id))allVisible.push(t.actor);
    for(const e of allVisible){
      if(e.form==='probe'&&e.rotorDestroyed?.some(Boolean)&&sim.time>=(probeSparkAt.get(e.id)||0)){
        const index=e.rotorDestroyed.findIndex(Boolean),p=probeRotorAt(e,index);
        if(p)burst(p.x,p.y,p.z,palette.violet,3);
        probeSparkAt.set(e.id,sim.time+.62+(e.id%3)*.11);
      }present.add(e.id);let m=monsters.get(e.id);if(!m){m=createMonster(e.elite,e.ranged,e.form,e.id);m.rotation.order='YXZ';monsters.set(e.id,m);if(!m.parent)scene.add(m);}m.position.set(e.x,e.elevation||0,e.z);m.rotation.y=e.yaw??(Math.atan2(sim.player.x-e.x,sim.player.z-e.z)+Math.PI);trackArmorTarget(scene,e,m);m.userData.animate(time,e.phase,e.limpUntil<=time,e,sim.time);
      if(e.trainingHologram){
        let fx=holoPresentation.get(e.id);if(!fx){fx=createHologramActorPresentation(T,m);holoPresentation.set(e.id,fx);}
        fx.update(holoTargets.get(e.id),sim.time);
      }else enemyFailureFX.mark(e,m,dt);
      // A hit rocks the body back, away from the shooter, for a fifth of a second (harder on a head shot).
      const sinceHit=sim.time-(e.hitAt??-9);m.rotation.x=!m.userData.reco1&&!m.userData.human&&sinceHit<.22?Math.sin(sinceHit/.22*Math.PI)*(e.hitZone==='head'?.2:.11):0;}
    for(let i=fallenHumans.length-1;i>=0;i--){const f=fallenHumans[i];f.m.userData.update?.(dt);if(sim.time>=f.until||!f.m.parent){f.m.userData.dispose?.();fallenHumans.splice(i,1);}}
    for(const id of probeSparkAt.keys())if(!present.has(id))probeSparkAt.delete(id);
    for(const[id,m]of monsters){if(!present.has(id)){if(releaseHologram(id,m)){}else if(m.userData.sentinel)m.userData.sentinel.dispose();else if(m.userData.human)m.userData.dispose?.();else scene.remove(m);monsters.delete(id);}}
    const live=new Set();for(const p of sim.pickups||[]){live.add(p.id);let m=pickupMeshes.get(p.id);if(!m){m=makePickup(p.kind);pickupMeshes.set(p.id,m);scene.add(m);}
      // Blinks during its last 2.5 s; the ring stays on the floor while the item bobs.
      const left=p.until-sim.time;m.visible=left>2.5||Math.floor(left*6)%2===0;
      m.position.set(p.x,p.y||0,p.z);m.userData.update(time,Number(p.id)||0);}
    for(const[id,m]of pickupMeshes)if(!live.has(id)){m.userData.dispose?.();scene.remove(m);pickupMeshes.delete(id);}
    for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue;}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=6*dt;}
    for(const pool of sparkPools){
      let n=0;for(const p of particles){if(p.pool!==pool)continue;sparkPosition.set(p.x,p.y,p.z);sparkScale.setScalar(.08*p.life/p.max);sparkMatrix.compose(sparkPosition,sparkRotation,sparkScale);pool.setMatrixAt(n++,sparkMatrix);}
      pool.count=n;pool.visible=n>0;pool.instanceMatrix.needsUpdate=true;
    }
  }
  function setWeapon(index){ if(fpsGun.userData.index===index&&soldier.weapon===index)return;fpsGun.userData.setVariant(index);soldier.setWeapon(index); }
  function animatePortal(time){portalFrame=time;electricPortals.sync(portalSites,portalTime,time);if(arenaRoot.visible)city?.update(time,camera.position);sky.rotation.y=time*.00035;if(portal.visible)primaryPortal.update(time,{age:4});dust.rotation.y=Math.sin(time*.1)*.06;}
  function lobby(time,level=1){
    trackShadows(0,7);camera.clearViewOffset();setEquipment(level);portal.visible=true;const portrait=innerHeight>innerWidth;
    soldier.root.scale.setScalar((portrait?1.2:2.6)*soldier.heightScale);soldier.root.position.set(portrait?0:3.1,0,7);soldier.root.rotation.y=Math.PI-.28;
    soldier.animate(time,false,0,0,0,.016,{preview:true});setPlayerVisible(true);weapon.visible=false;
    if(portrait){
      camera.fov=48;camera.position.set(0,1.6,16.4);camera.lookAt(0,1.28,7);
      camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.21,innerWidth,innerHeight);
    }else{camera.fov=56;camera.position.set(0,3.6,15);camera.lookAt(-4,3.4,-12);}
    camera.updateProjectionMatrix();
  }
  function outfit(time,level,angle){
    trackShadows(0,7);setEquipment(level);setWeapon(starterWeaponIndex(character.id));portal.visible=true;setPlayerVisible(true);weapon.visible=false;
    const portrait=innerHeight>innerWidth,scale=portrait?1.6:2.1;
    soldier.root.scale.setScalar(scale*soldier.heightScale);soldier.root.position.set(0,0,7);soldier.root.rotation.y=angle;soldier.animate(time,false,0,0,0,.016,{preview:true});
    camera.fov=portrait?48:38;camera.position.set(0,portrait?1.8:2.7,portrait?16.4:16);
    camera.lookAt(0,portrait?1.45:2.18,7);
    camera.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.22,portrait?innerHeight*.24:0,innerWidth,innerHeight);camera.updateProjectionMatrix();
  }
  function setInspection(enabled){combatFX.setVisible?.(!enabled);for(const m of monsters.values())m.visible=!enabled;laserFX.setVisible(!enabled);for(const pool of sparkPools)pool.visible=!enabled&&pool.count>0;}
  function resize(nextQuality=quality){
    quality=nextQuality;const current=activeProfile=rangeActive?rangeProfile(quality):graphicsProfile(deviceEnvironment,quality,forceWebGL);
    const ratio=renderPixelRatio(current,devicePixelRatio,innerWidth,innerHeight);
    renderer.frameBudget?.configure(current);
    renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    renderer.shadowMap.autoUpdate=!standActif()&&!(rangeActive&&current.hubUltra);
    if(rangeActive&&!standActif())rangeArt.shadows.setActive(!labActive,renderer,{dynamic:rangeDynamicShadows(current,quality),dirtyOnly:current.hubUltra});
    else renderer.shadowMap.enabled=shadowsEnabled()&&current.shadows&&!renderer.frameBudget?.stats().shadowsSuppressed;
  }
  const stereo = new T.StereoCamera(); stereo.aspect = .5; stereo.eyeSep = .064;
  function renderStereo() {
    if (lost) return;
    updateCampaignOptics(T,renderer,scene,camera,{enabled:false});
    camera.updateMatrixWorld(true); moon.update(camera); stereo.update(camera);lightBlade();
    const drawEyes=()=>{
      renderer.setScissorTest(true);
      try{
        renderer.setViewport(0,0,innerWidth/2,innerHeight); renderer.setScissor(0,0,innerWidth/2,innerHeight); renderer.render(scene,stereo.cameraL);
        renderer.setViewport(innerWidth/2,0,innerWidth/2,innerHeight); renderer.setScissor(innerWidth/2,0,innerWidth/2,innerHeight); renderer.render(scene,stereo.cameraR);
      }finally{renderer.setScissorTest(false); renderer.setViewport(0,0,innerWidth,innerHeight);}
    };
    if(renderer.pwColorGrade)renderer.pwColorGrade.composite(drawEyes,{scissor:true});else drawEyes();
  }
  async function recover({quality:nextQuality=quality,range=rangeActive}={}) {
    if (recovery) return recovery;
    recovery = (async () => {
      const nextCanvas = renderer.domElement.cloneNode(false);
      nextCanvas.removeAttribute('data-controls-bound');released=true;
      disposeCampaignOptics(renderer);canvas.removeEventListener('webglcontextlost',contextLost);renderer.setAnimationLoop(null);enemyFailureFX.dispose();worldShadows.dispose();arenaOcclusion?.dispose();
      renderer.dispose();renderer.forceContextLoss?.();
      // Fresh resources avoid reusing texture state from a destroyed GPU device.
      const next = await createScene(nextCanvas, nextQuality, true,character.id,{startInRange:range,fastArena});
      next.setCampaignActive(campaignActive,'breach');
      next.setRangeActive(rangeActive);if(labActive)next.setLabActive(true);
      next.camera.position.copy(camera.position); next.camera.rotation.copy(camera.rotation); next.camera.fov = camera.fov; next.camera.updateProjectionMatrix();
      next.soldier.root.position.copy(soldier.root.position); next.soldier.root.rotation.copy(soldier.root.rotation); next.soldier.root.scale.copy(soldier.root.scale);
      await next.warm();
      renderer.domElement.replaceWith(nextCanvas);
      return next;
    })();
    try { return await recovery; } finally { recovery = null; }
  }
  let campaignArt=emptyCampaignArt,breachArt=null,breachActive=false;
  let rangeArt=null;
  const rangeObstacles=[];
  function ensureRange(){
    if(rangeArt)return;
    rangeArt=createShootingRangeArt(T,scene,{low:profile.artQuality==='low'||profile.phone||profile.headset,ultraMac:!!profile.hubUltra,iosUltra:!!profile.iosUltra});
    rangeObstacles.push(...rangeArt.obstacles);
  }
  if(!fastArena||startInRange)ensureRange();
  let campaignActive=false,rangeActive=false,labActive=false,labArt=null;
  const standActif=()=>rangeActive&&!labActive&&!!rangeArt?.decor;
  // Stand calculé dans Blender : chargé avant d'entrer, l'ancien décor reste le repli.
  let standPret=null;
  function prepareRange(etape){
    if(rangeArt?.decor)return Promise.resolve(true);
    if(!standBlenderVoulu(renderer,location.search))return Promise.resolve(false);
    return standPret||=(async()=>{
      try{
        const decor=await createStandDecor(T,scene,{renderer,compact:!!(profile.phone||profile.headset),economie:!!(profile.phone&&['low','performance'].includes(quality)),etape});
        ensureRange();decor.installer(rangeArt);rangeObstacles.splice(0,rangeObstacles.length,...rangeArt.obstacles);return true;
      }catch(error){console.warn('Stand Blender indisponible, ancien décor conservé.',error);return false;}
      finally{standPret=null;}
    })();
  }
  if(startInRange)await prepareRange(chargement);
  resize();
  function styleBreach(){scene.fog.color.setHex(0x171329);sky.material.map=skyTexture;sky.material.needsUpdate=true;renderer.toneMappingExposure=1.05;hemisphere.intensity=.95;sun.intensity=1.8;rim.intensity=.48;hemisphere.color.setHex(0x9eafff);sun.color.setHex(0x9ebaff);portal.visible=false;dust.visible=false;}
  function setCampaignActive(enabled){
    campaignArt.setVisible(false);
    breachActive=!!enabled;
    if(breachActive)breachArt ||=createBreachArt(T,scene);
    campaignArt=enabled?breachArt:emptyCampaignArt;
    campaignActive=!!enabled;
    if(!campaignActive&&!rangeActive)ensureArena();
    obstacles.splice(0,obstacles.length,...(rangeActive?rangeObstacles:campaignActive?campaignArt.obstacles:arenaObstacles));
    arenaRoot.visible=!campaignActive&&!rangeActive;
    scene.fog.color.setHex(campaignActive?0x747b79:0x302030);
    renderer.toneMappingExposure=rangeActive?.93:campaignActive?.84:1.08;
    hemisphere.intensity=rangeActive?0:campaignActive?.62:.85;sun.intensity=rangeActive?0:campaignActive?1.36:1.25;rim.intensity=rangeActive?0:campaignActive?.18:1.08;
    sun.shadow.camera.far=campaignActive?235:135;sun.shadow.camera.updateProjectionMatrix();
    sky.material.map=skyTexture;sky.material.needsUpdate=true;
    moon.group.visible=false;
    scene.fog.density=campaignActive?.0058:.0034;
    hemisphere.color.setHex(campaignActive?0xc4ceca:0xa9c9e5);hemisphere.groundColor.setHex(campaignActive?0x414833:0x344058);
    sun.color.setHex(campaignActive?0xffdeb7:0xb5d7ff);rim.color.setHex(campaignActive?0xa6bbb7:0x9abfff);
    campaignArt.setVisible(campaignActive&&!rangeActive);
    if(!campaignActive&&!rangeActive)city.enablePbr();
    if(!rangeActive){portal.visible=true;dust.visible=true;}
    if(breachActive&&!rangeActive)styleBreach();
  }
  function setRangeActive(enabled){
    const wasActive=rangeActive;rangeActive=!!enabled;
    if(rangeActive)ensureRange();
    const stand=standActif();rangeArt?.decor?.activer(stand);
    for(const light of [hemisphere,sun,rim])light.visible=!rangeActive||stand&&light===sun;
    if(wasActive!==rangeActive)resize();
    if(rangeActive&&!stand)worldShadows.update(0,{x:0,z:0},{enabled:false,maps:false,manageRenderer:false});
    if(wasActive&&!rangeActive)rangeArt.update(null);
    if(rangeArt){
      rangeArt.root.visible=rangeActive&&!labActive;
      rangeArt.shadows.setActive(rangeActive&&!labActive&&!stand,renderer,{dynamic:rangeDynamicShadows(activeProfile,quality),dirtyOnly:activeProfile.hubUltra});
    }
    if(labArt)labArt.root.visible=rangeActive&&labActive;
    sun.castShadow=(!rangeActive||stand)&&shadowsEnabled()&&activeProfile.shadows;
    if(!rangeActive||stand)renderer.shadowMap.enabled=shadowsEnabled()&&activeProfile.shadows&&!renderer.frameBudget?.stats().shadowsSuppressed;
    // The original portal and its particles are NOT children of arenaRoot.
    // Hide both explicitly; otherwise the survival gateway remains on the firing line.
    portal.visible=!rangeActive;
    dust.visible=!rangeActive;
    if(rangeActive)campaignActive=false;
    if(!campaignActive&&!rangeActive)ensureArena();
    campaignArt.setVisible(campaignActive&&!rangeActive);
    arenaRoot.visible=!campaignActive&&!rangeActive;
    obstacles.splice(0,obstacles.length,...(rangeActive?(labActive&&labArt?labArt.obstacles:rangeObstacles):campaignActive?campaignArt.obstacles:arenaObstacles));
    scene.fog.color.setHex(rangeActive?(labActive?0x0b1416:0x222536):campaignActive?0x847572:0x302030);
    scene.fog.density=rangeActive?(labActive?.0075:.0045):campaignActive?.0058:.0034;
    if(stand){
      // Lumière cuite : le soleil du jeu ne fait que poser l'ombre des personnages et des cibles, à la verticale des cloches.
      sun.color.setHex(0xffd9ae);sun.intensity=.5;hemisphere.intensity=0;rim.intensity=0;moon.group.visible=false;sky.visible=false;
      scene.fog.color.setHex(0x0a0c11);scene.fog.density=.0052;renderer.toneMappingExposure=1;
    }
    else if(rangeActive){rangeArt.enableMaterials();sun.color.setHex(0xffe9c9);renderer.toneMappingExposure=.93;hemisphere.intensity=0;sun.intensity=0;rim.intensity=0;moon.group.visible=false;sky.visible=false;}
    else {sky.visible=true;renderer.toneMappingExposure=campaignActive?.84:1.08;hemisphere.intensity=campaignActive?.62:.85;sun.intensity=campaignActive?1.36:1.25;rim.intensity=campaignActive?.18:1.08;}
    if(breachActive&&!rangeActive)styleBreach();
  }
  function setLabActive(enabled){
    labActive=!!enabled;
    if(labActive&&!labArt)labArt=createNoxLabArt(T,scene,{low:profile.artQuality==='low'||profile.phone||profile.headset});
    setRangeActive(labActive);
  }
  if(startInRange)setRangeActive(true);
  else{
    ensureArena();
    arenaRoot.visible=true;
    obstacles.push(...arenaObstacles);
  }
  return {T,scene,camera,moon,beginDeath,setRobotShutdownSound:callback=>enemyFailureFX.setSoundHandler(callback),get campaignArt(){return campaignArt;},get rangeArt(){return rangeArt;},setRangeActive,prepareRange,setLabActive,get labActive(){return labActive;},get labArt(){return labArt;},setCampaignActive,graphics:{...profile,initialFailure:prepared.initialFailure},warm:async()=>{await campaignArt.ready;await warmRenderer(renderer,scene,camera)},get renderer(){return renderer;},obstacles,get soldier(){return soldier;},get character(){return character;},get palette(){return {...palette};},weapon,fpsGun,monsters,resize,sync,lobby,animatePortal,burst,impact:event=>{combatFX.impact(event);laserFX.impact(event);},impactStats:combatFX.stats,laserShot:laserFX.shot,laserStats:laserFX.stats,get arenaPrepared(){return !!city;},cityStats:()=>campaignActive?{...campaignArt.stats(),map:breachActive?'breche-violette-01':'vesper-secours-07'}:{...city?.stats,boundary:city?.fence?.stats()},resetDynamic,closePortals:()=>{portalSites=[];electricPortals.sync([],portalTime,portalFrame);},recover,setWeapon,createGun,renderStereo,setEquipment,outfit,setInspection,createHand,setCharacter,
    holsterGun,setPlayerVisible,
    get lost(){return lost;},get backend(){return rendererLabel(renderer);},render:()=>{if(!lost){camera.updateWorldMatrix(true,false);moon.update(camera);lightBlade();updateCampaignOptics(T,renderer,scene,camera,{enabled:!lost&&!renderer.xr?.isPresenting,walls:obstacles});renderer.render(scene,camera);}}};
}
