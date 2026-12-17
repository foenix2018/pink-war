import {fitFieldPlates} from './hero-field-plates.js';
import * as T from './vendor/three.webgpu.min.js';
import {HERO_LIGHT} from './hero-lights.js';
import {parsePWM} from './blender-models.js';
import {batchHeroArmor} from './hero-armor-batches.js';
import {suitStage} from './armor-progression.js';
import {carbonUV} from './hero-ultimate-carbon.js';

// Tenues de combat 1 à 5 d'après la planche « GHJU — tenue de combat » (tools/blender/combat_outfits.py) : chaque tenue a
// ses propres plaques, posées sur la combinaison en pose de liaison (une pièce par os porteur). Comme la tenue 6, elles
// sont fusionnées par matière en maillages skinnés rigides et ne sont téléchargées qu'à la première mise de la tenue.
// Une fois chargées, elles remplacent l'ancienne armure partagée (recolorée d'une tenue à l'autre) ; le casque, les
// bottes, la ceinture, le système dorsal, le projecteur et le lance-grappin restent ceux du jeu.
export const COMBAT_STAGES = Object.freeze([1, 2, 3, 4, 5]);
const BASE_PIECES = [['chest', 'Spine2'], ['abdomen', 'Spine1'], ['forearm_R', 'RightForeArm'], ['forearm_L', 'LeftForeArm'], ['shin_R', 'RightLeg'], ['shin_L', 'LeftLeg']];
const FULL_PIECES = [['hips', 'Hips'], ['arm_R', 'RightArm'], ['arm_L', 'LeftArm'], ['thigh_R', 'RightUpLeg'], ['thigh_L', 'LeftUpLeg']];
export function combatPieces(stage) {
 if (!COMBAT_STAGES.includes(stage)) return [];
 return [...BASE_PIECES, ...(stage >= 2 ? FULL_PIECES : [])].map(([part, bone]) => Object.freeze(['cs' + stage + '_' + part, bone]));
}
// Matériaux métriques, générés hors ligne par tools/make_field_finishes.py.
export const COMBAT_FINISH = Object.freeze({
 1: {normal:'fabric_nor.jpg', color:0x9b9fac, metalness:.32, roughness:.58, tile:.30, normalScale:.14},
 2: {map:'field_ceramic_diff.jpg', normal:'field_ceramic_nor.jpg', color:0xdddbe1, metalness:.15, roughness:.48, tile:.23, normalScale:.62},
 3: {map:'field_titanium_diff.jpg', normal:'field_titanium_nor.jpg', color:0xacb0ba, metalness:.68, roughness:.39, tile:.24, normalScale:.46},
 4: {map:'field_twill_diff.jpg', normal:'field_twill_nor.jpg', color:0x666570, metalness:.37, roughness:.51, tile:.23, normalScale:.65},
 5: {map:'mech_diff.jpg', normal:'mech_nor.jpg', color:0x656c7d, metalness:.49, roughness:.48, tile:.28, normalScale:.23}
});
const BASE = new URL('./assets/heroes/', import.meta.url).href;
const files = new Map(), textures = new Map();
const fileOf = name => { if (!files.has(name)) files.set(name, fetch(BASE + name + '.pwm').then(r => { if (!r.ok) throw Error(name + ' ' + r.status); return r.arrayBuffer(); })); return files.get(name); };
function textureOf(name, srgb = true) {
 if (!textures.has(name)) textures.set(name, new Promise((resolve, reject) => new T.TextureLoader().load(BASE + name, t => { t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.needsUpdate = true; resolve(t); }, undefined, reject)));
 return textures.get(name);
}
async function defaultLoad(stage, loadHeroTexture) {
 const texture = loadHeroTexture ? (name, srgb = true) => loadHeroTexture(BASE + name, {srgb}) : textureOf;
 const pieces = await Promise.all(combatPieces(stage).map(([name]) => fileOf(name).then(b => parsePWM(T, b))));
 const f = COMBAT_FINISH[stage];
 const [normalMap, roughnessMap, map] = await Promise.all([f.normal ? texture(f.normal, false) : null, f.rough ? texture(f.rough, false) : null, f.map ? texture(f.map) : null]);
 return {pieces, maps: {normalMap, roughnessMap, map}};
}
export function combatMaterials(profile, stage) {
 const blue = !!profile?.masculine || profile?.id === 'lylu', f = COMBAT_FINISH[stage];
 return {
  co_plate: new T.MeshStandardMaterial({name: 'Tenue ' + stage + ' / coques', color: f.color, metalness: f.metalness, roughness: f.roughness}),
  co_dark: new T.MeshStandardMaterial({name: 'Tenue ' + stage + ' / panneaux noirs', color: 0x101116, metalness: .25, roughness: .7}),
  co_glow: new T.MeshBasicMaterial({name: 'Tenue ' + stage + ' / liserés', color: blue ? 0x3fa8ff : HERO_LIGHT.ghju, toneMapped: false}),
  co_edge: new T.MeshStandardMaterial({name: 'Tenue ' + stage + ' / arêtes', color: 0x4b515d, metalness: .48, roughness: .45})
 };
}

export function attachCombatOutfits(model, profile, {load = defaultLoad, loadHeroTexture, onReady = () => {}} = {}) {
 const sets = new Map(); // stage → {promise, batches, groups, geometries, materials, triangles}
 let stage = suitStage(model.equipmentLevel), disposed = false;
 const current = () => sets.get(stage);
 const api = {
  // Les pièces de la tenue portée sont prêtes : elles remplacent alors l'ancienne armure partagée.
  get visible() { return !!current()?.batches; },
  get stage() { return stage; },
  get ready() { return current()?.promise || Promise.resolve(false); },
  get triangles() { return current()?.triangles || 0; },
  sync(level = model.equipmentLevel) {
   stage = suitStage(level);
   if (COMBAT_STAGES.includes(stage)) start(stage);
   for (const [s, set] of sets) for (const b of set.batches || []) b.visible = s === stage;
  },
  snapshot() { const c = current(); return {stage, loaded: [...sets].filter(([, s]) => s.batches).map(([k]) => k), visible: api.visible, batches: c?.batches?.length || 0, triangles: c?.triangles || 0}; },
  dispose() {
   disposed = true;
   for (const set of sets.values()) { for (const b of set.batches || []) { b.removeFromParent(); b.geometry.dispose(); } for (const g of set.groups) g.removeFromParent(); for (const g of set.geometries) g.dispose(); for (const m of Object.values(set.materials)) m.dispose(); }
  }
 };
 function start(s) {
  if (sets.has(s)) return sets.get(s).promise;
  const set = {groups: [], geometries: [], materials: combatMaterials(profile, s), batches: null, triangles: 0};
  sets.set(s, set);
  set.promise = load(s, loadHeroTexture).then(({pieces, maps}) => {
   if (disposed) return false;
   const f = COMBAT_FINISH[s], plate = set.materials.co_plate;
   if (maps.normalMap) { plate.normalMap = maps.normalMap; plate.normalScale.setScalar(f.normalScale ?? 1); }
   if (maps.roughnessMap) plate.roughnessMap = maps.roughnessMap;
   if (maps.map) plate.map = maps.map;
   plate.needsUpdate = true;
   // Pose de liaison le temps de fusionner, puis l'animateur retrouve sa pose (même méthode que la tenue 6).
   const bones = model.actor.bones, data = model.actor.data.bones, pose = bones.map(b => ({p: b.position.clone(), q: b.quaternion.clone()}));
   for (let i = 0; i < bones.length; i++) { bones[i].position.fromArray(data[i].p); bones[i].quaternion.fromArray(data[i].q); }
   model.root.updateMatrixWorld(true);
   try {
    combatPieces(s).forEach(([name, boneName], k) => {
     const bone = model.actor.bone(boneName), index = bones.indexOf(bone), g = new T.Group(); g.name = 'Tenue ' + s + ' / ' + name;
     new T.Matrix4().fromArray(data[index].inverse).decompose(g.position, g.quaternion, g.scale); bone.add(g); set.groups.push(g);
     for (const prim of pieces[k].primitives) { carbonUV(prim.geometry, f.tile || .24); set.geometries.push(prim.geometry); const mesh = new T.Mesh(prim.geometry, set.materials[prim.material] || plate); mesh.name = g.name + ' / ' + prim.material; g.add(mesh); set.triangles += prim.triangles; }
     set.triangles+=fitFieldPlates(g,name.slice(4),s,profile,set.materials,set.geometries);
    });
    model.root.updateMatrixWorld(true);
    set.batches = batchHeroArmor(model, set.groups).batches;
    for (const b of set.batches) { b.name = b.name.replace('Shadow VII', 'Tenue ' + s); b.userData.combatOutfit = s; b.castShadow = !b.material.isMeshBasicMaterial; b.layers.mask = model.root.layers.mask; }
   } finally {
    for (let i = 0; i < bones.length; i++) { bones[i].position.copy(pose[i].p); bones[i].quaternion.copy(pose[i].q); }
    model.root.updateMatrixWorld(true);
   }
   api.sync(model.equipmentLevel); onReady(api); return true;
  }).catch(error => { if (typeof window !== 'undefined') console.warn('Tenue ' + s + ' indisponible', error); sets.delete(s); return false; });
  return set.promise;
 }
 api.sync(model.equipmentLevel);
 return api;
}
