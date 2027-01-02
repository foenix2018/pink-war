import * as T from './vendor/three.webgpu.min.js';
import {makeWeaponAttachment} from './weapon-attachment-models.js';
import {SUIT_MODULES} from './weapon-attachments.js';
import {bevelBox} from './geo.js';
import {isDorsalWeapon,missionSidearm} from './hideout-state.js';
import {parsePWM} from './blender-models.js';
import {HERO_LIGHT} from './hero-lights.js';
import {carryThighLandmark,fitDorsalDisplay,fitThighDisplay,armorCarrySurface,visualPackCarrier} from './hero-carry-layout.js?v=1';

// GHJU / LYLU Shadow Unit gear made in Blender (tools/blender/heroes_assets.py), after the concept art:
//  · torn cloak (frayed hem, holes, a rose or blue band) on the existing animated cape, and a torn front tabard;
//  · a thick neck scarf: snood round the neck (top under the helmet) and a short drape settled on the shoulders by a
//    real cloth simulation, solid fabric without cut-outs (follows the chest);
//  · a tactical belt with six flapped pouches (follows the hips);
//  · the graphite armour re-surfaced as small riveted plates (texture baked from a detailed model).
// Pieces are rigid children of the native bones, authored in the rig's bind frame, like the cape anchor.
// Everything loads after the soldier is shown; a missing file leaves the previous look in place.
const BASE = new URL('./assets/heroes/', import.meta.url).href;
const files = new Map(), textures = new Map(), loader = new T.TextureLoader();
const file = name => { if (!files.has(name)) files.set(name, fetch(BASE + name + '.pwm').then(r => { if (!r.ok) throw Error(name + ' ' + r.status); return r.arrayBuffer(); })); return files.get(name); };
function textureDefault(name, { srgb = true, repeat = true, channel = 0, flipY = true } = {}) {
  const key = name + channel;
  if (!textures.has(key)) textures.set(key, new Promise((resolve, reject) => loader.load(BASE + name, t => {
    t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.channel = channel; t.flipY = flipY; t.anisotropy = 8; t.needsUpdate = true; resolve(t);
  }, undefined, reject)));
  return textures.get(key);
}
// The outfit carries no rifle of its own on the back (user request, 5 December 2026): only a long gun actually
// carried in the loadout and not in hand is stowed there (createBackRack below).
export const HERO_GEAR_FILES = Object.freeze(['mantle', 'belt']);
// Flared hip guards: GHJU's figure (hero-figure.js reshapes the body, the chest plates swell forward by themselves).
export const HERO_FIGURE_FILES = Object.freeze(['hips']);
export const PLATE_TILE = .24;

// Metric box projection of the armour batches (rig frame), so the riveted plates keep their real size everywhere.
export function plateUV(geometry, tile = PLATE_TILE) {
  const p = geometry.attributes.position, n = geometry.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = ax >= ay && ax >= az ? [p.getZ(i), p.getY(i)] : ay >= az ? [p.getX(i), p.getZ(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u / tile; uv[i * 2 + 1] = v / tile;
  }
  geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
}

export function attachHeroGear(model, profile, { cape = null, tabard = null, armour = null, loadHeroTexture } = {}) {
  const texture=loadHeroTexture?(name,options)=>loadHeroTexture(BASE+name,options):textureDefault;
  // GHJU's lights are pale pink on outfits 1 to 5; outfit 6 keeps the former vivid pink (setUltimate).
  const blue = !!profile.masculine, accent = blue ? 0x51b5ff : HERO_LIGHT.ghju, ultimateAccent = blue ? 0x51b5ff : 0xff148b, owned = [], anchors = [], geometries = [], lights = [];
  let disposed = false;
  const mat = (o, Kind = T.MeshStandardMaterial) => { const m = new Kind(o); owned.push(m); return m; };
  const M = {
    fabric: mat({ color: 0xc0c0cb, roughness: .92, metalness: 0, side: T.DoubleSide, alphaTest: .5 }),
    // The neck scarf (mantle.pwm): solid knitted fabric, closed 7 mm thick, no torn alpha (10 December 2026).
    scarf: mat({ color: 0x5c5d64, roughness: .95, metalness: 0 }),
    strap: mat({ color: 0x1b1c20, roughness: .86, metalness: .05 }), pouch: mat({ color: blue ? 0x22262c : 0x272128, roughness: .82, metalness: .05 }),
    gunDark: mat({ color: 0x1c2027, roughness: .42, metalness: .6 }), gunSteel: mat({ color: 0x4b525c, roughness: .34, metalness: .82 }),
    black: mat({ color: 0x0b0c0f, roughness: .6, metalness: .3 }), rubber: mat({ color: 0x121214, roughness: .9, metalness: 0 }),
    label: mat({ color: 0xc9ccd2, roughness: .6, metalness: 0 }), glow: mat({ color: accent, toneMapped: false }, T.MeshBasicMaterial),
    lens: mat({ color: accent, emissive: accent, emissiveIntensity: .6, roughness: .08, metalness: .4 })
  };
  const bind = bone => { const i = model.actor.bones.indexOf(bone); return new T.Matrix4().fromArray(model.actor.data.bones[i].inverse); };
  // An anchor under a bone that maps rig-frame (bind pose) coordinates onto that bone.
  function anchor(bone, name, extra = null) {
    const g = new T.Group(); g.name = 'Shadow / ' + name; const m = bind(bone); if (extra) m.multiply(extra);
    m.decompose(g.position, g.quaternion, g.scale); bone.add(g); anchors.push(g); return g;
  }
  function place(parent, model3d, ao) {
    for (const p of model3d.primitives) {
      const base = M[p.material] || M.gunDark, m = base.clone(); owned.push(m);
      if (base === M.glow || base === M.lens) lights.push(m);
      if (ao && !m.isMeshBasicMaterial) { m.aoMap = ao; m.aoMapIntensity = 1; }
      if (!p.geometry.attributes.uv) plateUV(p.geometry, 1);
      geometries.push(p.geometry); const mesh = new T.Mesh(p.geometry, m); mesh.castShadow = !m.isMeshBasicMaterial; mesh.receiveShadow = true; mesh.name = parent.name + ' / ' + p.material; parent.add(mesh);
    }
  }
  const hips = model.actor.bone('Hips'), chest = model.body;
  const rack=anchor(chest,'harnais de mission');
  const holsters={},landmarks={};
  const bindPosition=bone=>new T.Vector3().setFromMatrixPosition(bind(bone).invert());
  for(const side of profile.id==='ghju'?['left','right']:['right']){
    const name=side==='left'?'Left':'Right',thigh=model.actor.bone(name+'UpLeg'),knee=model.actor.bone(name+'Leg');
    if(!thigh||!knee)continue;
    holsters[side]=anchor(thigh,'étui magnétique cuisse '+(side==='left'?'gauche':'droite'));
    landmarks[side]=carryThighLandmark(T,bindPosition(thigh),bindPosition(knee),side);
    holsters[side].userData.carrySide=side;holsters[side].userData.carryLandmark=landmarks[side];
  }
  const stow=createBackRack(T,rack,holsters,{hero:profile.id,landmarks});
  let carrySurface={bodyBack:null,thighOuter:{}},packKey='',packBack=null;
  function setCarrySurface(surface){if(surface?.back)carrySurface=armorCarrySurface(surface,landmarks);}
  function rearOfPack(){
    const jet=model.jetpackFX?.root;
    if(!jet?.visible)return null;
    const k=[model.equipmentLevel,jet.children.length,jet.position.x.toFixed(3),jet.position.y.toFixed(3),jet.position.z.toFixed(3)].join(':');
    if(k!==packKey){packKey=k;packBack=visualPackCarrier(T,jet,rack);}
    return packBack;
  }
  let moduleMount=null,installedModule=null;
  function setSuitModule(id){
    const selected=Object.hasOwn(SUIT_MODULES,id)?id:null;
    if(selected===installedModule)return;
    installedModule=selected;
    moduleMount?.clear();
    if(!selected)return;
    moduleMount??=anchor(chest,'logement du module nano');
    const module=makeWeaponAttachment(selected);
    module.position.set(.13,1.31,-.168);module.rotation.y=-.19;
    moduleMount.add(module);
  }
  function setStowed(slots,held,all=false,parts=null){
    const mounted=!!model.jetpackFX?.root?.visible,pack=rearOfPack();
    stow.update(model.gun,slots,all?null:held,parts,{packMounted:mounted,packBack:pack?.back,packContact:pack?.contact,packY:pack?.y,bodyBack:carrySurface.bodyBack,thighOuter:carrySurface.thighOuter,backSlices:carrySurface.backSlices,stage:model.equipmentLevel});
  }
  // Outfit 6 « Ultimate Carbon »: the same cape and tabard, clean graphite cloth cut into long ribbons (textures from
  // tools/blender/heroes_assets.py, ultimate_fabric_textures). Downloaded the first time the outfit is worn.
  const ultimateFiles = { cape: 'cloak_uc_' + (blue ? 'lylu' : 'ghju') + '.png', tabard: 'tabard_uc.png' };
  let ultimateWanted = false, ultimateMaps = null, ultimatePending = null;
  const clothMaps = new Map();
  function applyUltimateCloth() {
    for (const [key, cloth] of [['cape', cape], ['tabard', tabard]]) {
      const mesh = cloth?.anchor?.children.find(o => o.isMesh); if (!mesh?.userData.tornFabric) continue;
      const m = mesh.material; if (!clothMaps.has(m)) clothMaps.set(m, m.map);
      const map = ultimateWanted && ultimateMaps?.[key] || clothMaps.get(m);
      if (m.map !== map) { m.map = map; m.needsUpdate = true; }
      mesh.userData.ultimateCloth = map !== clothMaps.get(m);
    }
  }
  function tintLights() {
    for(const g of anchors)if(/capuche drapée|ceinture tactique/.test(g.name))g.visible=!ultimateWanted;
    for(const g of anchors)if(g.name==='Shadow / ceinture tactique'){
      g.scale.x=ultimateWanted ? .94 : .80;g.scale.z=ultimateWanted?1:.93;
      for(const o of g.children)if(o.name.endsWith(' / pouch'))o.visible=ultimateWanted;
    }
    const c = ultimateWanted ? ultimateAccent : accent;
    for (const m of [M.glow, M.lens, ...lights]) { m.color.setHex(c); if (m.emissive) m.emissive.setHex(c); }
  }
  function setUltimate(on) {
    ultimateWanted = !!on;
    tintLights();
    if (ultimateWanted && !ultimatePending && typeof window !== 'undefined') ultimatePending = Promise.all(Object.entries(ultimateFiles).map(([key, name]) => texture(name).then(t => [key, t])))
      .then(entries => { if (disposed) return false; ultimateMaps = Object.fromEntries(entries); applyUltimateCloth(); return true; })
      .catch(error => { console.warn('Shadow Unit / tissu Ultimate Carbon indisponible', error); return false; });
    applyUltimateCloth();
  }
  const ready = (async () => {
    const cloak = await texture('cloak_' + (blue ? 'lylu' : 'ghju') + '.png'), fabric = await texture('fabric.png'), fabricNor = await texture('fabric_nor.jpg', { srgb: false });
    if (disposed) return;
    M.fabric.map = fabric; M.fabric.normalMap = fabricNor; M.fabric.normalScale.set(.6, .6); M.fabric.needsUpdate = true;
    M.scarf.map = fabric; M.scarf.normalMap = fabricNor; M.scarf.normalScale.set(.8, .8); M.scarf.needsUpdate = true;
    // Cape and tabard: same animated cloth, now torn fabric with alpha cut-outs instead of neon piping.
    for (const [cloth, map] of [[cape, cloak], [tabard, fabric]]) {
      const mesh = cloth?.anchor?.children.find(o => o.isMesh); if (!mesh) continue;
      const m = mesh.material; m.map = map; m.bumpMap = null; m.normalMap = fabricNor; m.normalScale?.set(.6, .6); m.alphaTest = .5; m.side = T.DoubleSide; m.color?.setHex(0xc0c0cb); if ('sheen' in m) m.sheen = Math.min(m.sheen ?? 0, .25); m.needsUpdate = true;
      for (const child of mesh.children) child.visible = false; // the 3D piping of the old cape
      mesh.userData.tornFabric = true;
    }
    applyUltimateCloth();
    // Armour: riveted segmented plates on the graphite finishes (the glowing lines and the visor keep theirs).
    const [diff, nor, rough] = await Promise.all([texture('plates_diff.jpg'), texture('plates_nor.jpg', { srgb: false }), texture('plates_rough.jpg', { srgb: false })]);
    if (disposed) return;
    for (const batch of armour?.batches || []) {
      const m = batch.material; if (m.isMeshBasicMaterial || m.transparent || m.isMeshPhysicalMaterial || !m.map?.isDataTexture) continue;
      plateUV(batch.geometry); m.map = diff; m.bumpMap = null; m.normalMap = nor; m.normalScale.set(.85, .85); m.roughnessMap = rough; m.needsUpdate = true;
      if (!blue) m.color.lerp(new T.Color(0x3a2134), .35); // GHJU: the plum-tinted plates of her concept
      batch.userData.rivetedPlates = true;
    }
    const [mantle, belt] = await Promise.all(HERO_GEAR_FILES.map(n => file(n).then(b => parsePWM(T, b))));
    const [aoMantle, aoBelt] = await Promise.all(HERO_GEAR_FILES.map(n => texture(n + '_ao.jpg', { srgb: false, repeat: false, channel: 1, flipY: false })));
    if (disposed) return;
    place(anchor(chest, 'capuche drapée'), mantle, aoMantle);
    const waist=anchor(hips, 'ceinture tactique');
    place(waist,belt,aoBelt);
    tintLights();
    if (!blue) { // GHJU's figure
      const hipsGuard = await file('hips').then(b => parsePWM(T, b)), aoHips = await texture('hips_ao.jpg', { srgb: false, repeat: false, channel: 1, flipY: false });
      if (disposed) return;
      place(anchor(hips, 'protections de hanche'), hipsGuard, aoHips); tintLights();
    }
    return true;
  })().catch(error => { console.warn('Shadow Unit / équipement Blender indisponible', error); return false; });
  return {
    ready, anchors,setStowed,setSuitModule,setUltimate,setCarrySurface,rackAnchor:rack,getDorsalBounds:()=>stow.dorsalBounds,
    get ultimateCloth() { return { wanted: ultimateWanted, files: ultimateFiles, ready: ultimatePending || Promise.resolve(false) }; },
    dispose() { disposed = true; for (const g of anchors) g.removeFromParent(); for (const m of owned) m.dispose(); for (const g of geometries) g.dispose(); }
  };
}

// Mount both carriers in the rig's neutral frame so their position follows the bone.
    const mountMaterial=new T.MeshStandardMaterial({color:0x252930,roughness:.72,metalness:.28});
const rearSaddle=bevelBox(.15,.16,.065,.021,2);
const holsterShell=bevelBox(.13,.13,.115,.018,2);
export function createBackRack(T,anchor,holsters,{hero='lylu',civil=false,landmarks={}}={}){
 const sidearm=missionSidearm(hero),dual=sidearm===7;
 const sides=dual?['left','right']:['right'];
 // Legacy inspection/test callers may pass one group. In the actual hero and
 // civil rigs each side has its own anatomical thigh anchor.
 const mounts=holsters?.isObject3D?Object.fromEntries(sides.map(s=>[s,holsters])):holsters;
 const roots=[...new Set(Object.values(mounts||{}))];
 let signature='',source,dorsalBounds=null;
 return {
  get dorsalBounds(){return dorsalBounds;},
  update(gun,slots,held,parts,{packMounted=false,packBack=null,packContact=null,packY=null,bodyBack=null,thighOuter={},backSlices=[],stage=0}={}){
   const dorsal=slots?.find(isDorsalWeapon),carried=dorsal!=null&&held!==dorsal;
   const sidearms=!!slots?.includes(sidearm)&&held!==sidearm;
   if(carried&&parts)gun?.userData.setWeaponParts?.(dorsal,parts[dorsal]||{});
   const number=v=>Number.isFinite(v)?v.toFixed(3):'-';
   const key=[carried?dorsal:'-',packMounted,stage,number(bodyBack),number(packBack),number(packContact),number(packY),number(thighOuter.left),number(thighOuter.right),sidearms,gun?.userData.kenneyVersion||0,gun?.userData.partsRevision||0].join(':');
   if(source===gun&&signature===key)return;
   source=gun;signature=key;anchor.clear();for(const root of roots)root.clear();dorsalBounds=null;
   if(carried){
    const rifle=gun?.userData.createStowed?.(dorsal);
    if(rifle){
     const surface=Number.isFinite(bodyBack)?bodyBack:(civil?(hero==='ghju'?.19:.17):.235);
     const outer=packMounted?(Number.isFinite(packBack)?packBack:surface+.225):null;
     const fit=fitDorsalDisplay(T,rifle,{hero,civil,bodyBack:surface,packBack:outer,scale:dorsal===5?.78:.90});
     if(fit){
      // Reuse the game's existing saddle only; it sits just behind the
      // rigid surface, actually touching the inner face of the stowed prop.
      const saddle=new T.Mesh(rearSaddle,mountMaterial);
      saddle.name='Fixation magnétique dorsale';
      saddle.position.set(0,fit.centerY,fit.contact+.004);
      saddle.scale.set(.92,.60,.36);
      if(backSlices.length||Number.isFinite(packY)){
       // Locate the existing magnetic pad on the *upper* rigid carrier or
       // jacket. The waist tapers; its depth cannot locate the chest pad.
       const y=T.MathUtils.clamp(Number.isFinite(packY)?packY:fit.centerY+.10,fit.box.min.y+.05,fit.box.max.y-.05);
       const near=backSlices.filter(([v])=>Math.abs(v-y)<.05).map(([,z])=>z);
       const skin=Number.isFinite(packContact)?packContact:near.length?Math.max(...near):fit.contact-.025;
       const inner=Math.min(fit.contact-.007,Math.max(fit.contact-.16,skin-.010));
       const outer=fit.contact+.025;
       if(!rearSaddle.boundingBox)rearSaddle.computeBoundingBox();
       const bb=rearSaddle.boundingBox,depth=bb.max.z-bb.min.z;
       saddle.scale.set(civil?.68:.84,.65,(outer-inner)/depth);
       saddle.position.y=y;
       saddle.position.z=inner-bb.min.z*saddle.scale.z;
      }
      rifle.userData.stowedVisual=true;anchor.add(saddle,rifle);
      dorsalBounds=fit.box.clone().expandByScalar(.009);
     }
    }
   }
   if(sidearms)for(const side of sides){
    const parent=mounts?.[side],pistol=gun?.userData.createStowed?.(0);if(!parent||!pistol)continue;
    const fit=fitThighDisplay(T,pistol,{landmark:landmarks[side]??parent.userData.carryLandmark,side,outer:thighOuter[side],hero,civil});
    if(!fit)continue;
    pistol.name='Pistolet en étui / '+(side==='left'?'gauche':'droite');
    pistol.userData.stowedVisual=true;pistol.userData.carrySide=side;
    const shell=new T.Mesh(holsterShell,mountMaterial);
    shell.name='Fixation magnétique de cuisse';shell.scale.set(.23,.61,.66);
    shell.position.set(fit.contact+fit.sign*.003,fit.centerY,fit.centerZ);
    parent.add(shell,pistol);
   }
  }
 };
}
