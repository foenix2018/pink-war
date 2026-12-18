// Coups de poing et de pied du héros (GHJU, LYLU) : mouvements libres de droits retargetés sur son squelette Mixamo.
//   node tools/build-hero-melee-motion.mjs <UAL1_Standard.glb> <Rig_Medium_CombatMelee.glb>
// Sources (CC0) : Quaternius, Universal Animation Library [Standard] (Punch_Cross) et Kay Lousberg, KayKit Character Animations 1.1
// (Melee_Unarmed_Attack_Punch_A, Melee_Unarmed_Attack_Kick). Même principe que tools/blender/human_roster.py :
//   R_cible(t) = D(t) · Qa · R_repos_cible      avec  D(t) = R_src(t) · R_repos_src⁻¹  (rotation monde, ramenée dans le repère du héros)
// où Qa aligne la direction de chaque os du héros sur celle de l'os source au repos. Les coups de poing sont donnés par la main DROITE
// des sources : on les réfléchit dans le plan sagittal (`mirror`) pour que la main libre du héros (la gauche, l'arme est tenue à droite) frappe.
// Sortie : dist/hero-melee-motion-data.js (rotations monde des os utiles dans le repère du héros, 30 images par seconde).
import fs from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {decompressSync} from '../dist/vendor/fflate.module.js';
import {RLH_FIREFIGHTER_GZIP} from '../dist/rlh-firefighter-data.js';

const [ualFile, kayFile] = process.argv.slice(2);
if (!ualFile || !kayFile) throw Error('usage : node tools/build-hero-melee-motion.mjs <UAL1_Standard.glb> <Rig_Medium_CombatMelee.glb>');

// ---------------------------------------------------------------------------------------------------- héros (cible)
const target = JSON.parse(new TextDecoder().decode(decompressSync(Uint8Array.from(atob(RLH_FIREFIGHTER_GZIP), c => c.charCodeAt(0)))));
const tRoot = new T.Group(), tBones = target.bones.map(n => { const o = new T.Bone(); o.name = n.name; o.position.fromArray(n.p); o.quaternion.fromArray(n.q); return o; });
target.bones.forEach((n, i) => (n.parent < 0 ? tRoot : tBones[n.parent]).add(tBones[i]));
tRoot.updateMatrixWorld(true);
const tByName = new Map(tBones.map(b => [b.name.replace(/^mixamorig:?/, ''), b]));
const tIndex = new Map(tBones.map((b, i) => [b, i]));
const wq = o => o.getWorldQuaternion(new T.Quaternion()), wp = o => o.getWorldPosition(new T.Vector3());
const bindQ = new Map(tBones.map(b => [b, wq(b)])), bindP = new Map(tBones.map(b => [b, wp(b)]));

// os du héros → (os enfant pour la direction) ; un os terminal prend la direction parent → os
const CHILD = {Hips: 'Spine', Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head', LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm',
  LeftForeArm: 'LeftHand', RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand', LeftUpLeg: 'LeftLeg',
  LeftLeg: 'LeftFoot', LeftFoot: 'LeftToeBase', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', RightFoot: 'RightToeBase'};
const TERMINAL = {Head: 'Neck', LeftHand: 'LeftForeArm', RightHand: 'RightForeArm', LeftToeBase: 'LeftFoot', RightToeBase: 'RightFoot'};

// ---------------------------------------------------------------------------------------------------- sources
function readGlb(file) {
  const b = fs.readFileSync(file), jl = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + jl).toString('utf8'));
  const off = 20 + jl + 8, bin = b.subarray(off, off + b.readUInt32LE(20 + jl));
  const src = j.nodes.map(n => { const o = new T.Object3D(); o.name = n.name; o.position.fromArray(n.translation || [0, 0, 0]); o.quaternion.fromArray(n.rotation || [0, 0, 0, 1]); o.scale.fromArray(n.scale || [1, 1, 1]); return o; });
  const root = new T.Group();
  j.nodes.forEach((n, i) => n.children?.forEach(k => src[i].add(src[k])));
  src.filter(o => !o.parent).forEach(o => root.add(o));
  root.updateMatrixWorld(true);
  const byName = new Map(src.map(o => [o.name, o]));
  const rest = new Map(src.map(o => [o, {q: wq(o), p: wp(o)}]));
  const accessor = id => {
    const a = j.accessors[id], v = j.bufferViews[a.bufferView], n = {SCALAR: 1, VEC3: 3, VEC4: 4}[a.type];
    if (a.componentType !== 5126) throw Error('flottants attendus');
    return new Float32Array(bin.buffer.slice(bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0), bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0) + a.count * n * 4));
  };
  return {j, src, root, byName, rest, accessor};
}
const LR = (a, l, r) => ({[a + 'Arm']: l('upperarm'), [a + 'ForeArm']: l('lowerarm'), [a + 'Hand']: l('hand'), [a + 'UpLeg']: l('thigh'), [a + 'Leg']: l('calf'), [a + 'Foot']: l('foot'), [a + 'ToeBase']: l('ball'), [a + 'Shoulder']: l('clavicle')});
const ual = {...readGlb(ualFile), names: {Hips: 'pelvis', Spine: 'spine_01', Spine1: 'spine_02', Spine2: 'spine_03', Neck: 'neck_01', Head: 'Head',
  ...LR('Left', n => n + '_l'), ...LR('Right', n => n + '_r')}};
const kay = {...readGlb(kayFile), names: {Hips: 'hips', Spine: 'spine', Spine1: 'chest', Head: 'head',
  LeftArm: 'upperarm.l', LeftForeArm: 'lowerarm.l', LeftHand: 'hand.l', LeftUpLeg: 'upperleg.l', LeftLeg: 'lowerleg.l', LeftFoot: 'foot.l', LeftToeBase: 'toes.l',
  RightArm: 'upperarm.r', RightForeArm: 'lowerarm.r', RightHand: 'hand.r', RightUpLeg: 'upperleg.r', RightLeg: 'lowerleg.r', RightFoot: 'foot.r', RightToeBase: 'toes.r'},
  childOverride: {Spine1: 'Head'}};   // KayKit n'a qu'un os de poitrine : sa direction va de la poitrine à la tête

// Les coups de poing des sources sont donnés par la main droite : miroir → la main libre (gauche) du héros frappe.
const CLIPS = [
  {name: 'punch_cross', src: ual, anim: 'Punch_Cross', mirror: true, bones: ['Spine', 'Spine1', 'Spine2', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand']},
  {name: 'punch_a', src: kay, anim: 'Melee_Unarmed_Attack_Punch_A', mirror: true, bones: ['Spine', 'Spine1', 'LeftArm', 'LeftForeArm', 'LeftHand']},
  {name: 'kick', src: kay, anim: 'Melee_Unarmed_Attack_Kick', mirror: false, bones: ['Spine', 'Spine1', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase']},
];
const swapSide = n => n.startsWith('Left') ? 'Right' + n.slice(4) : n.startsWith('Right') ? 'Left' + n.slice(5) : n;

const REFLECT = new T.Matrix4();   // réflexion dans le plan sagittal de la source (normale = gauche → droite)
function reflect(q, n) {
  REFLECT.set(1 - 2 * n.x * n.x, -2 * n.x * n.y, -2 * n.x * n.z, 0, -2 * n.y * n.x, 1 - 2 * n.y * n.y, -2 * n.y * n.z, 0, -2 * n.z * n.x, -2 * n.z * n.y, 1 - 2 * n.z * n.z, 0, 0, 0, 0, 1);
  const m = new T.Matrix4().makeRotationFromQuaternion(q);
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().multiplyMatrices(REFLECT, m).multiply(REFLECT));
}
const reflectV = (v, n) => v.clone().addScaledVector(n, -2 * v.dot(n));

const out = {};
for (const clip of CLIPS) {
  const S = clip.src, node = name => { const o = S.byName.get(name); if (!o) throw Error('os source absent : ' + name); return o; };
  const srcOf = b => S.names[clip.mirror ? swapSide(b) : b];
  // repère : la source regarde où ? (orteil − cheville, à plat) comparé au héros ; la normale du plan sagittal = gauche → droite de la source
  const horiz = v => new T.Vector3(v.x, 0, v.z).normalize();
  const fs = horiz(S.rest.get(node(S.names.LeftToeBase)).p.clone().sub(S.rest.get(node(S.names.LeftFoot)).p));
  const ft = horiz(bindP.get(tByName.get('LeftToeBase')).clone().sub(bindP.get(tByName.get('LeftFoot'))));
  const F = new T.Quaternion().setFromUnitVectors(fs, ft), Fi = F.clone().invert();
  const side = S.rest.get(node(S.names.RightUpLeg)).p.clone().sub(S.rest.get(node(S.names.LeftUpLeg)).p).setY(0).normalize();
  const mir = q => clip.mirror ? reflect(q, side) : q;
  // alignement de repos par os utilisé (Qa)
  const used = new Set(clip.bones), Qa = new Map();
  for (const b of used) {
    const tb = tByName.get(b), s0 = srcOf(b); if (!s0) throw Error('pas de source pour ' + b);
    let dt, ds;
    if (TERMINAL[b]) {
      dt = bindP.get(tb).clone().sub(bindP.get(tByName.get(TERMINAL[b])));
      const sp = srcOf(TERMINAL[b]); ds = S.rest.get(node(s0)).p.clone().sub(S.rest.get(node(sp)).p);
    } else {
      const c = CHILD[b], sc = S.childOverride?.[b] ? S.names[S.childOverride[b]] : srcOf(c);
      dt = bindP.get(tByName.get(c)).clone().sub(bindP.get(tb));
      ds = S.rest.get(node(sc)).p.clone().sub(S.rest.get(node(s0)).p);
    }
    if (clip.mirror) ds = reflectV(ds, side);
    ds.applyQuaternion(F);
    Qa.set(b, new T.Quaternion().setFromUnitVectors(dt.normalize(), ds.normalize()));
  }
  // animation source
  const anim = S.j.animations.find(a => a.name === clip.anim); if (!anim) throw Error('clip absent : ' + clip.anim);
  const chans = anim.channels.filter(c => c.target.path !== 'scale').map(c => {
    const s = anim.samplers[c.sampler], times = S.accessor(s.input), values = S.accessor(s.output), rot = c.target.path === 'rotation';
    return {o: S.src[c.target.node], key: rot ? 'quaternion' : 'position', read: new (rot ? T.QuaternionLinearInterpolant : T.LinearInterpolant)(times, values, rot ? 4 : 3), end: times[times.length - 1]};
  });
  const duration = Math.max(...chans.map(c => c.end)), frames = Math.round(duration * 30) + 1;
  const tracks = Object.fromEntries([...used].map(b => [b, []]));
  const order = tBones.map(b => b);   // parents avant enfants (ordre de la donnée)
  for (let k = 0; k < frames; k++) {
    const t = Math.min(k / 30, duration);
    for (const c of chans) c.o[c.key].fromArray(c.read.evaluate(Math.min(t, c.end)));
    S.root.updateMatrixWorld(true);
    const desired = new Map();
    for (const tb of order) {
      const name = tb.name.replace(/^mixamorig:?/, ''), parent = tb.parent && tIndex.has(tb.parent) ? desired.get(tb.parent) : new T.Quaternion();
      let q;
      if (used.has(name)) {
        const s0 = node(srcOf(name)), D = mir(wq(s0).multiply(S.rest.get(s0).q.clone().invert()));
        q = F.clone().multiply(D).multiply(Fi).multiply(Qa.get(name)).multiply(bindQ.get(tb));
        // rotation MONDE (repère du héros debout) : au runtime le parent a déjà bougé (locomotion, visée), on la convertit alors en local
        tracks[name].push(...q.clone().normalize().toArray().map(v => +v.toFixed(4)));
      } else {
        // os non piloté : garde sa rotation locale de repos sous son parent (qui peut, lui, avoir bougé)
        q = (parent || new T.Quaternion()).clone().multiply(tb.quaternion);
      }
      desired.set(tb, q);
    }
  }
  out[clip.name] = {frames, duration: +duration.toFixed(4), bones: tracks};
  console.log(clip.name, frames, 'images', duration.toFixed(3), 's', [...used].join(','));
}
fs.writeFileSync(new URL('../dist/hero-melee-motion-data.js', import.meta.url),
  '// Coups de poing et de pied du héros (Quaternius UAL et KayKit, CC0), retargetés par tools/build-hero-melee-motion.mjs : ne pas éditer à la main.\n' +
  '// Rotations MONDE (x, y, z, w ; héros debout face à +Z) de chaque os utile, une image par 1/30 s ; le poing est donné par la main gauche (réflexion de la main droite des sources).\n' +
  'export const HERO_MELEE_MOTION = Object.freeze(' + JSON.stringify({fps: 30, clips: out}) + ');\n');
console.log('écrit dist/hero-melee-motion-data.js', fs.statSync(new URL('../dist/hero-melee-motion-data.js', import.meta.url)).size, 'octets');
