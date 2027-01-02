import * as T from './vendor/three.webgpu.min.js';
import {solveChain} from './hero-posing.js';

// Réalistes : corps humains Rocketbox (Microsoft, MIT) sur un seul squelette « Bip01 », mouvements Mixamo retargetés
// (tools/blender/human_roster.py). Un acteur = un corps skinné + une bibliothèque de clips partagée ; le repère est celui du jeu
// (le personnage regarde −Z quand root.rotation.y = 0).
export const HUMAN_BODIES = Object.freeze({
 ordre_m1: Object.freeze({role: 'ordre', sex: 'm', label: 'Soldat ORDRE · lourd'}),
 ordre_m3: Object.freeze({role: 'ordre', sex: 'm', label: 'Soldat ORDRE · fusilier'}),
 ordre_f1: Object.freeze({role: 'ordre', sex: 'f', label: 'Soldate ORDRE'}),
 ordre_off: Object.freeze({role: 'ordre', sex: 'm', rank: 'officer', label: 'Officier ORDRE'}),
 civ_m01: Object.freeze({role: 'civil', sex: 'm', label: 'Civil'}),
 civ_m05: Object.freeze({role: 'civil', sex: 'm', label: 'Civil · gilet'}),
 civ_m09: Object.freeze({role: 'civil', sex: 'm', label: 'Civil · pull'}),
 civ_f01: Object.freeze({role: 'civil', sex: 'f', label: 'Civile · chemisier'}),
 civ_f03: Object.freeze({role: 'civil', sex: 'f', label: 'Civile · débardeur'}),
 civ_f07: Object.freeze({role: 'civil', sex: 'f', label: 'Civile · veste'}),
 civ_med: Object.freeze({role: 'civil', sex: 'f', label: 'Soignante'}),
 civ_work: Object.freeze({role: 'civil', sex: 'm', label: 'Ouvrier'}),
 // Enfants de Vesper : épilogue seulement, jamais dans une scène de combat.
 civ_c01: Object.freeze({role: 'enfant', sex: 'f', label: 'Fillette'}),
 civ_c02: Object.freeze({role: 'enfant', sex: 'm', label: 'Garçon · pull bleu'}),
 civ_c03: Object.freeze({role: 'enfant', sex: 'm', label: 'Garçon · t-shirt'})
});
export const HUMAN_ORDRE = Object.freeze(Object.keys(HUMAN_BODIES).filter(k => HUMAN_BODIES[k].role === 'ordre'));
export const HUMAN_CIVIL = Object.freeze(Object.keys(HUMAN_BODIES).filter(k => HUMAN_BODIES[k].role === 'civil'));

const CANON_PELVIS = new T.Vector3(0, 0.8951874, 0);      // bassin du corps de référence (Military_Male_01), repère glTF
// Longueur de foulée (m par cycle complet) de chaque mouvement de déplacement : sert à caler la cadence sur la vitesse réelle.
const STRIDE = Object.freeze({walk: 1.35, run: 3.3, sprint: 4.2, rifle_walk: 1.35, rifle_walk_back: 1.15, rifle_strafe_l: 1.1,
 rifle_strafe_r: 1.1, rifle_run: 3.2, rifle_run_l: 2.8, rifle_run_r: 2.8, crouch_walk: 1.0});
const WALK_SPEED = 1.35, RUN_SPEED = 3.9;
const LOOPING = ['idle', 'rifle_idle', 'rifle_aim', 'crouch_idle', 'pistol_aim', ...Object.keys(STRIDE)];
// Coups au corps à corps (human-melee.glb : Quaternius UAL et KayKit, CC0). `impact` = instant, en secondes de clip, où le poing
// ou le pied est le plus loin du bassin (mesuré sur les clips retargetés) ; sert à caler le coup sur la fin de l'armement.
export const HUMAN_STRIKES = Object.freeze({punch_jab: {impact: 0.23}, punch_cross: {impact: 0.30}, kick: {impact: 0.47}, punch_a: {impact: 0.53}});
const STRIKE_NAMES = Object.keys(HUMAN_STRIKES);
const ONCE = ['hit', 'knockback', 'reload', 'roll', 'punch', ...STRIKE_NAMES, 'jump', 'crouch_down', 'crouch_up', 'death_a', 'death_b', 'death_c'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (cur, target, dt, rate) => cur + (target - cur) * (1 - Math.exp(-dt * rate));

let loaderPromise = null;
const loadGLB = url => (loaderPromise ||= import('./vendor/s19-gltf-loader.js').then(m => new m.GLTFLoader())).then(l => l.loadAsync(url));
const bodyCache = new Map(), fitted = new Map();
let clipsPromise = null;
export const humanAssetUrl = name => new URL('./assets/humans/' + name, import.meta.url).href;
// Téléphones et tablettes : textures de corps réduites de moitié (tools/lite-humans.py). Une douzaine de corps
// pleine définition = ≈ 230 Mo de textures GPU, de quoi faire planter Safari iPhone au chapitre 13.
// ?humanlite=1 force la version légère, ?humanlite=0 la version complète.
export function humanLite(env = globalThis) {
 const q = (() => { try { return new URLSearchParams(env.location?.search || '').get('humanlite'); } catch { return null; } })();
 if (q === '1') return true;
 if (q === '0') return false;
 const nav = env.navigator || {}, ua = nav.userAgent || '';
 return /iPhone|iPad|iPod|Android/i.test(ua) || (nav.platform === 'MacIntel' && (nav.maxTouchPoints || 0) > 1);
}
export const humanBodyUrl = (id, lite = humanLite()) => humanAssetUrl((lite ? 'lite/' : '') + id + '.glb');
export function loadHumanBody(id) {
 if (!HUMAN_BODIES[id]) throw new Error('Corps inconnu : ' + id);
 if (!bodyCache.has(id)) bodyCache.set(id, loadGLB(humanBodyUrl(id)));
 return bodyCache.get(id);
}
export function loadHumanClips() {
 // Les coups sont un second fichier : s'il manque, les 26 mouvements d'origine restent utilisables (strike() renvoie alors false).
 clipsPromise ||= Promise.all([loadGLB(humanAssetUrl('human-clips.glb')), loadGLB(humanAssetUrl('human-melee.glb')).catch(() => null)])
  .then(([g, m]) => new Map([...g.animations, ...(m ? m.animations : [])].map(a => [a.name, a])));
 return clipsPromise;
}
export function preloadHumans(ids, {fetchImpl} = {}) { return Promise.all([loadHumanClips(), ...ids.map(loadHumanBody)]); }

// Chaque corps a son propre bassin : on décale la piste de position du bassin, jamais l'amplitude du mouvement.
function fitClipsFor(id, model, clips) {
 if (fitted.has(id)) return fitted.get(id);
 const pelvis = model.getObjectByName('Bip01_Pelvis'), shift = pelvis ? pelvis.position.clone().sub(CANON_PELVIS) : new T.Vector3();
 const out = new Map();
 for (const [name, clip] of clips) {
  const c = clip.clone();
  for (const track of c.tracks) if (track.name === 'Bip01_Pelvis.position') {
   const v = track.values;
   for (let i = 0; i < v.length; i += 3) { v[i] += shift.x; v[i + 1] += shift.y; v[i + 2] += shift.z; }
  }
  out.set(name, c);
 }
 fitted.set(id, out);
 return out;
}

export function cloneSkinned(source) {
 const clone = source.clone(true), a = [], b = [];
 source.traverse(o => a.push(o)); clone.traverse(o => b.push(o));
 const map = new Map(a.map((o, i) => [o, b[i]]));
 b.forEach((o, i) => {
  const s = a[i];
  if (!s.isSkinnedMesh) return;
  o.skeleton = new T.Skeleton(s.skeleton.bones.map(x => map.get(x)), s.skeleton.boneInverses.map(m => m.clone()));
  o.bind(o.skeleton, s.bindMatrix);
 });
 return clone;
}

export function createHumanActor(id, body, clips, {seed = 1} = {}) {
 const meta = HUMAN_BODIES[id], model = cloneSkinned(body.scene);
 const root = new T.Group(); root.name = 'Humain · ' + id;
 const facing = new T.Group(); facing.rotation.y = Math.PI; facing.add(model); root.add(facing);   // le GLB regarde +Z, le jeu −Z
 root.userData.human = {id, role: meta.role};
 model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
 const bone = n => model.getObjectByName(n.replace(/ /g, '_'));
 const B = {
  pelvis: bone('Bip01 Pelvis'), spine: bone('Bip01 Spine'), spine1: bone('Bip01 Spine1'), spine2: bone('Bip01 Spine2'),
  clavicleL: bone('Bip01 L Clavicle'), clavicleR: bone('Bip01 R Clavicle'), ankleL: bone('Bip01 L Foot'), ankleR: bone('Bip01 R Foot'), neck: bone('Bip01 Neck'), head: bone('Bip01 Head'), jaw: bone('Bip01 MJaw'), handR: bone('Bip01 R Hand'), handL: bone('Bip01 L Hand'),
  foreR: bone('Bip01 R Forearm'), thighL: bone('Bip01 L Thigh'), thighR: bone('Bip01 R Thigh'), calfL: bone('Bip01 L Calf'), calfR: bone('Bip01 R Calf'), upperR: bone('Bip01 R UpperArm'), upperL: bone('Bip01 L UpperArm'), foreL: bone('Bip01 L Forearm')
 };
 // Un enfant a les jambes plus courtes : sa foulée suit la hauteur de son bassin.
 const pas = meta.role === 'enfant' && B.pelvis ? Math.min(1, B.pelvis.position.y / CANON_PELVIS.y) : 1;
 const mixer = new T.AnimationMixer(model), set = fitClipsFor(id, model, clips), actions = {};
 for (const name of [...LOOPING, ...ONCE]) {
  const clip = set.get(name); if (!clip) continue;
  const a = mixer.clipAction(clip);
  a.enabled = true; a.setEffectiveWeight(0); a.play();
  if (ONCE.includes(name)) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.paused = true; a.time = 0; }
  actions[name] = a;
 }
 const FING = ['R', 'L'].map(side => ({bones: [0, 1, 2, 3, 4].map(f => [f ? 'Finger' + f : 'Finger0', f ? 'Finger' + f + '1' : 'Finger01', f ? 'Finger' + f + '2' : 'Finger02'].map(n => bone('Bip01 ' + side + ' ' + n)).filter(Boolean))}));
 for (const h of FING) for (const chain of h.bones) for (const b of chain) b.userData.base0 = b.quaternion.clone();
 const qCurl = new T.Quaternion(), axZ = new T.Vector3(0, 0, 1);
 function curl() {
  const armed = st.armed && !st.dead && weapon, amounts = armed ? [0.8, 0.85] : [st.dead ? 0.15 : 0.3, st.dead ? 0.15 : 0.3];
  if(meta.role==='civil'&&st.refugeActivity&&!st.dead){amounts[0]*=1-.78*contactState.R;amounts[1]*=1-.78*contactState.L;}
  FING.forEach((h, hi) => h.bones.forEach((chain, fi) => chain.forEach((b, k) => {
   const tap=meta.role==='civil'&&st.refugeActivity?.standingContact&&fi===1?clamp(Number(st.refugeActivity[hi===0?'digitR':'digitL'])||0,0,.65):0;
   const a = amounts[hi] * (fi === 0 ? [0.25, 0.45, 0.3][k] : [0.9, 1.1, 0.8][k])+tap*[.22,.42,.32][k];
   b.quaternion.copy(b.userData.base0).multiply(qCurl.setFromAxisAngle(axZ, a));
  })));
 }
 const st = {
  vx: 0, vz: 0, speed: 0, armed: meta.role === 'ordre', aiming: false, crouch: false, look: null,
  phase: ((seed * 0.6180339) % 1), weights: {}, once: null, onceT: 0, onceLen: 0, dead: false, deadVariant: 0,
  sit: 0, sitTarget: 0, refugeActivity:null, ik: 0, flinch: 0, choc: 0, chocX: 0, chocZ: 0, chocY: 0, dernierChoc: null, releve: 0, kick: 0, aimYaw: 0, aimPitch: 0, headYaw: 0, headPitch: 0, active: true, t: 0
 };
 for (const k of Object.keys(actions)) st.weights[k] = 0;
 st.weights[st.armed ? 'rifle_idle' : 'idle'] = 1;
 const events = {fire: null};

 // ---- arme : montée sur la main droite, orientation réglée une fois pour toutes (voir MOUNT)
 const mount = new T.Group(); mount.name = 'Arme';
 if (B.handR) B.handR.add(mount);
 let weapon = null;
 const MOUNT = {p: [0.02, 0.0, 0.0], q: [0, 0, 0, 1]};

 function setWeapon(obj, mount_ = MOUNT) {
  if (weapon) mount.remove(weapon);
  weapon = obj; if (!obj) return;
  mount.position.fromArray(mount_.p); mount.quaternion.fromArray(mount_.q); mount.add(obj);
  root.userData.weapon = obj;
 }

 // Cale l'arme sur la pose de visée réelle : le canon suit l'axe main droite -> main gauche, la poignée est dans la paume droite
 // et l'arme est mise à l'échelle pour que l'avant-garde tombe dans la paume gauche. Mesuré une fois, sur le clip, jamais à l'œil.
 function fitWeapon(obj, {grip = [0, -0.075, -0.07], fore = [0, -0.03, 0.16], palm = 0.085, clip = 'rifle_aim', scale = 1.12} = {}) {
  if (weapon) mount.remove(weapon);
  weapon = obj; if (!obj) return;
  const saved = {}; for (const [k, a] of Object.entries(actions)) { saved[k] = [a.getEffectiveWeight(), a.time, a.timeScale, a.paused]; a.setEffectiveWeight(k === clip ? 1 : 0); if (k === clip) a.time = 0; }
  mixer.update(0); root.updateMatrixWorld(true); model.updateWorldMatrix(true, true);
  const pw = (hand, fore_) => { const h = hand.getWorldPosition(new T.Vector3()), f = fore_.getWorldPosition(new T.Vector3()); return h.add(h.clone().sub(f).normalize().multiplyScalar(palm)); };
  const pr = pw(B.handR, B.foreR), pl = pw(B.handL, B.foreL);
  const z = pl.clone().sub(pr), dist = z.length(); z.normalize();
  const up = new T.Vector3(0, 1, 0), x = new T.Vector3().crossVectors(up, z).normalize(), y = new T.Vector3().crossVectors(z, x);
  const rw = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  const g = new T.Vector3(...grip), f = new T.Vector3(...fore), sc = scale;
  obj.userData.foregrip = f; obj.userData.grip = g;
  const origin = pr.clone().sub(g.clone().multiplyScalar(sc).applyQuaternion(rw));
  const hq = B.handR.getWorldQuaternion(new T.Quaternion()), hp = B.handR.getWorldPosition(new T.Vector3()), hinv = hq.clone().invert();
  mount.position.copy(origin.sub(hp).applyQuaternion(hinv)); mount.quaternion.copy(hinv.multiply(rw)); mount.scale.setScalar(sc);
  mount.add(obj); root.userData.weapon = obj; weapon = obj;
  for (const [k, a] of Object.entries(actions)) { a.setEffectiveWeight(saved[k][0]); a.time = saved[k][1]; a.timeScale = saved[k][2]; a.paused = saved[k][3]; }
  mixer.update(0);
  return {scale: sc, dist};
 }

 // ---- couches procédurales (dans le repère de l'acteur : x droite, y haut, −z devant ; θ>0 autour de +x = regarder en haut)
 const qP = new T.Quaternion(), qR = new T.Quaternion(), qD = new T.Quaternion(), axX = new T.Vector3(1, 0, 0), axY = new T.Vector3(0, 1, 0);
 function twist(b, axis, angle) {
  if (!b || !angle) return;
  b.parent.getWorldQuaternion(qP); root.getWorldQuaternion(qR);
  qD.setFromAxisAngle(axis, angle).premultiply(qR).multiply(qR.clone().invert());   // delta monde = R · d · R⁻¹
  b.quaternion.premultiply(qP.clone().invert().multiply(qD).multiply(qP));          // local' = P⁻¹ · delta · P · local
  b.updateMatrixWorld(true);
 }
 // Un corps tombé repose sur le sol. Les captures de chute descendent le bassin un demi-mètre sous les pieds : on remonte le corps d'autant,
 // d'après ses os les plus bas, avec l'épaisseur de chaque partie.
 const EPAISSEUR = [['pelvis', .11], ['spine2', .11], ['head', .09], ['thighL', .08], ['thighR', .08], ['calfL', .06], ['calfR', .06], ['foreL', .04], ['foreR', .04]];
 function auSol() {
  root.getWorldPosition(v0); const sol = v0.y; let lift = 0;
  for (const [k, e] of EPAISSEUR) if (B[k]) { B[k].getWorldPosition(v0); lift = Math.max(lift, sol + e - v0.y); }
  if (lift > 0) { model.position.y += lift; model.updateWorldMatrix(true, true); }
 }
 function layers(dt) {
  model.updateWorldMatrix(true, true);
  // Assis : cuisses à l'horizontale, jambes repliées, bassin abaissé à hauteur d'assise (le haut du corps garde son mouvement).
  model.position.y = (model.userData.baseY ??= model.position.y) - st.sit * (st.sitDrop ?? 0.37);
  if (st.sit > 0.01) { for (const k of ['L', 'R']) { twist(B['thigh' + k], axX, 1.5 * st.sit); twist(B['calf' + k], axX, -1.45 * st.sit); } twist(B.spine1, axX, 0.05 * st.sit); twist(B.neck, axX, -0.10 * st.sit); twist(B.head, axX, -0.16 * st.sit); model.updateWorldMatrix(true, true); }
  const flinch = st.flinch, kick = st.kick;
  if (flinch > 0.01) { twist(B.spine1, axX, -0.12 * flinch); twist(B.spine2, axX, -0.14 * flinch); twist(B.head, axX, 0.1 * flinch); }
  // Coup de poing ou de pied : le buste et la tête partent dans le sens du coup, puis reviennent.
  if (st.choc > 0.01 && !st.dead) {
   const c = st.choc, ax = st.chocZ * c, az = -st.chocX * c, ay = st.chocY * c;
   for (const [b, k] of [[B.spine, .16], [B.spine1, .20], [B.spine2, .22], [B.neck, .12], [B.head, .24]]) { twist(b, axX, ax * k); twist(b, axZ, az * k); twist(b, axY, ay * k); }
  }
  const aimOn = st.aiming && st.armed && !st.dead && st.choc < .25;
  if (aimOn || kick > 0.01) {
   const yaw = clamp(st.aimYaw, -0.7, 0.7), pit = clamp(st.aimPitch, -0.6, 0.6);
   twist(B.spine, axY, yaw * 0.15); twist(B.spine1, axY, yaw * 0.25); twist(B.spine2, axY, yaw * 0.3);
   twist(B.spine1, axX, pit * 0.2 + kick * 0.04); twist(B.spine2, axX, pit * 0.3 + kick * 0.07);
   twist(B.upperR, axX, kick * 0.05); twist(B.upperL, axX, kick * 0.05);
   twist(B.neck, axY, -yaw * 0.12); twist(B.head, axX, -pit * 0.18);
  }
  if ((st.look||(st.refugeActivity&&Math.abs(st.headYaw)+Math.abs(st.headPitch)>.001)) && !st.dead && st.refugeActivity?.nanoGaze!==true) {
   twist(B.neck, axY, st.headYaw * 0.4); twist(B.head, axY, st.headYaw * 0.6);
   twist(B.neck, axX, st.headPitch * 0.35); twist(B.head, axX, st.headPitch * 0.65);
  }
  leftHand(dt);
  if (st.dead) auSol();
  curl();
 }
 // Optional civilian refuge layer. Restore its exact previous pose before
 // evaluating the next animation frame, so gestures never accumulate on
 // a bone with a constant/missing track. Nothing uses this layer in combat.
 const refugeChannels={torso:[B.spine1,axX],upperL:[B.upperL,axX],foreL:[B.foreL,axX],upperR:[B.upperR,axX],foreR:[B.foreR,axX],headRoll:[B.head,axZ],torsoRoll:[B.spine1,axZ],headPitch:[B.head,axX],clavicleL:[B.clavicleL,axX],clavicleR:[B.clavicleR,axX],ankleL:[B.ankleL,axX],ankleR:[B.ankleR,axX],jaw:[B.jaw,axX],thighL:[B.thighL,axX],thighR:[B.thighR,axX],calfL:[B.calfL,axX],calfR:[B.calfR,axX]};
 const refugePose=Object.fromEntries(Object.keys(refugeChannels).map(k=>[k,0])),refugeBases=new Map();
 function rememberRefugeBase(b){if(b&&!refugeBases.has(b))refugeBases.set(b,b.quaternion.clone());}
 function restoreRefugeActivity(){for(const [bone,base] of refugeBases)bone.quaternion.copy(base);refugeBases.clear();}
 function applyRefugeActivity(dt){
  const active=meta.role==='civil'&&!st.armed&&!st.dead&&!st.once&&st.refugeActivity;
  for(const [key,[bone,axis]] of Object.entries(refugeChannels)){
   const target=active?clamp(Number(st.refugeActivity[key])||0,-.8,.8):0;
   refugePose[key]=smooth(refugePose[key],target,dt,8);
   if(!bone||Math.abs(refugePose[key])<.0002||!active)continue;
   rememberRefugeBase(bone);twist(bone,axis,refugePose[key]);
  }
  if(active){applyRefugeContacts(dt,st.refugeActivity);if(st.refugeActivity.nanoGaze===true)applyNanoGaze();}
 }
 // Two N-07 colleagues use their actual authored facial reference:
 // derive the actual facial plane from two eye and two mouth-corner bones;
 // the bind +Y head axis alone contains a visible fixed angular bias.
 // Constrain the additive idle head pose to an eye-height partner target
 // after mixer/gesture evaluation without moving the neck/root.
 let nanoEyes=null;
 const gazeA=new T.Vector3(),gazeB=new T.Vector3(),gazeFace=new T.Vector3(),gazeGoal=new T.Vector3(),gazeAcross=new T.Vector3(),gazeUp=new T.Vector3(),gazeMouth=new T.Vector3();
 const gazeWorld=new T.Quaternion(),gazeParent=new T.Quaternion(),gazeDelta=new T.Quaternion();
 function applyNanoGaze(){
  if(!st.look||!B.head?.parent)return;
  nanoEyes??=[bone('Bip01 LEye'),bone('Bip01 REye'),bone('Bip01 LMouthCorner'),bone('Bip01 RMouthCorner'),bone('Bip01 MNose')];
  if(nanoEyes[0]&&nanoEyes[1]){
   nanoEyes[0].getWorldPosition(gazeA);nanoEyes[1].getWorldPosition(gazeB);
   gazeAcross.copy(gazeA).sub(gazeB).normalize();gazeA.lerp(gazeB,.5);
  }else B.head.getWorldPosition(gazeA);
  gazeGoal.copy(st.look).sub(gazeA);if(gazeGoal.lengthSq()<.05)return;gazeGoal.normalize();
  B.head.getWorldQuaternion(gazeWorld);
  if(nanoEyes.every(Boolean)){
   nanoEyes[2].getWorldPosition(gazeMouth);nanoEyes[3].getWorldPosition(gazeB);gazeMouth.lerp(gazeB,.5);
   gazeUp.copy(gazeA).sub(gazeMouth).normalize();gazeFace.crossVectors(gazeUp,gazeAcross).normalize();
   nanoEyes[4].getWorldPosition(gazeB);if(gazeFace.dot(gazeB.sub(gazeA))<0)gazeFace.negate();
  }else gazeFace.set(0,1,0).applyQuaternion(gazeWorld).normalize();
  // Validate desired gaze against the body's true forward axis, not the
  // biased current idle face (screen reading can require a large correction).
  gazeB.set(0,0,-1).transformDirection(root.matrixWorld);if(gazeB.dot(gazeGoal)<.12||gazeFace.dot(gazeGoal)<-.30)return;
  rememberRefugeBase(B.head);
  gazeDelta.setFromUnitVectors(gazeFace,gazeGoal).multiply(gazeWorld);
  B.head.parent.getWorldQuaternion(gazeParent).invert();
  B.head.quaternion.slerp(gazeParent.multiply(gazeDelta),.90);
  B.head.updateWorldMatrix(false,true);
 }
 // Contact solver reserved for civilian seated presentation. It uses the
 // existing limb lengths, with no mesh deformation, collision or movement.
 const contactState={L:0,R:0};
 const contactTarget=new T.Vector3(),contactPole=new T.Vector3(),contactStart=new T.Vector3(),contactKnee=new T.Vector3(),contactShoulder=new T.Vector3(),contactElbow=new T.Vector3(),contactWrist=new T.Vector3();
 const contactQs=[new T.Quaternion(),new T.Quaternion(),new T.Quaternion()],contactFinger=new T.Vector3(),contactDown=new T.Vector3(0,-1,0),contactAcross=new T.Vector3(),contactWristQ=new T.Quaternion(),contactBasis=new T.Matrix4();
 function applyRefugeContacts(dt,a){
  for(const [side,k] of [[-1,'L'],[1,'R']]){
   const upper=B['upper'+k],fore=B['fore'+k],hand=B['hand'+k],thigh=B['thigh'+k],calf=B['calf'+k];
   if(!upper||!fore||!hand)continue;
   const table=a['table'+k],lap=a['lap'+k]??0,requested=(table?Number(a['contact'+k])||0:lap)*(table&&a.standingContact===true?1:st.sit);
   contactState[k]=smooth(contactState[k],clamp(requested,0,1),dt,9);
   if(contactState[k]<.005||(!table&&!lap))continue;
   model.updateWorldMatrix(true,true);
   if(table)contactTarget.set(table.x,table.y,table.z);
   else if(thigh&&calf){thigh.getWorldPosition(contactStart);calf.getWorldPosition(contactKnee);
    contactTarget.copy(contactStart).lerp(contactKnee,.50);contactTarget.y+=.087;}
   else continue;
   upper.getWorldPosition(contactShoulder);fore.getWorldPosition(contactElbow);hand.getWorldPosition(contactWrist);
   const length=contactShoulder.distanceTo(contactElbow)+contactElbow.distanceTo(contactWrist);
   // Don't pin the hand to a target when the actor cannot reach it.
   if(contactTarget.distanceTo(contactShoulder)>length+.14||length<.2)continue;
   contactPole.set(side*.41,.76,-.07);root.localToWorld(contactPole);
   const chain=[upper,fore,hand];
   for(let j=0;j<3;j++){rememberRefugeBase(chain[j]);contactQs[j].copy(chain[j].quaternion);}
   solveChain(upper,fore,hand,contactTarget,contactPole);
   // Rocketbox hands have +X toward the fingers and +Y toward the palm.
   // Align them along the surface, then reduce finger curl for a resting hand.
   hand.getWorldPosition(contactWrist);fore.getWorldPosition(contactElbow);
   // N-07 has a narrow authored control ledge, facing the machine. Keep
   // the palm across that ledge instead of letting the finger axis follow
   // a sideways elbow angle. Every other refuge/combat contact is unchanged.
   if(a.nanoContact===true&&a.standingContact===true)contactFinger.set(0,0,-1).transformDirection(root.matrixWorld);
   else contactFinger.copy(contactWrist).sub(contactElbow);
   contactFinger.y=0;
   if(contactFinger.lengthSq()>.0001){contactFinger.normalize();contactAcross.crossVectors(contactFinger,contactDown).normalize();
    contactWristQ.setFromRotationMatrix(contactBasis.makeBasis(contactFinger,contactDown,contactAcross));
    hand.parent.getWorldQuaternion(qP);hand.quaternion.copy(qP.invert().multiply(contactWristQ));}
   for(let j=0;j<3;j++){const q=chain[j].quaternion.clone();chain[j].quaternion.copy(contactQs[j]).slerp(q,contactState[k]);}
   model.updateWorldMatrix(true,true);
  }
 }
 const pLeft = new T.Vector3(), pPole = new T.Vector3(), pDir = new T.Vector3(), qs = [new T.Quaternion(), new T.Quaternion(), new T.Quaternion()];
 // La main gauche va chercher l'avant-garde de l'arme (poignée tenue par la droite), sauf pendant un geste libre.
 function leftHand(dt) {
  const want = !!weapon && weapon.userData.foregrip && st.armed && !st.dead && !st.once ? 1 : 0;
  st.ik = smooth(st.ik, want, dt, want ? 10 : 6);
  if (st.ik < 0.02) return;
  const chain = [B.upperL, B.foreL, B.handL];
  chain.forEach((b, i) => qs[i].copy(b.quaternion));
  model.updateWorldMatrix(true, true);
  weapon.updateWorldMatrix(true, false);
  pLeft.copy(weapon.userData.foregrip); weapon.localToWorld(pLeft);
  pDir.copy(B.handL.getWorldPosition(new T.Vector3())).sub(B.foreL.getWorldPosition(new T.Vector3())).normalize();
  pLeft.addScaledVector(pDir, -0.085);
  pPole.set(-0.3, 1.05, 0.25); root.localToWorld(pPole);
  solveChain(B.upperL, B.foreL, B.handL, pLeft, pPole);
  if (st.ik < 0.999) chain.forEach((b, i) => { const solved = b.quaternion.clone(); b.quaternion.copy(qs[i]).slerp(solved, st.ik); });
  model.updateWorldMatrix(true, true);
 }

 function playOnce(name, {fade = 0.08, rate = 1} = {}) {
  const a = actions[name]; if (!a) return false;
  a.reset(); a.enabled = true; a.paused = false; a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = rate; a.play();
  st.once = name; st.onceT = 0; st.onceLen = a.getClip().duration / Math.max(rate, 0.05);
  return true;
 }

 // Variante 3 : renversé en arrière (coup de poing ou de pied) ; 0 à 2 : chutes par balle.
 const deathClip = () => st.deadVariant === 3 && actions.knockback ? 'knockback' : 'death_' + 'abc'[st.deadVariant % 3];
 const q0 = new T.Quaternion(), v0 = new T.Vector3(), headWorld = new T.Vector3();
 function update(dt) {
  if (!st.active) return;
  if(refugeBases.size)restoreRefugeActivity();
  dt = Math.min(dt, 0.1); st.t += dt;
  const yaw = root.rotation.y, cos = Math.cos(yaw), sin = Math.sin(yaw);
  const lx = st.vx * cos - st.vz * sin, lz = st.vx * sin + st.vz * cos, fwd = -lz, left = -lx;
  st.speed = Math.hypot(st.vx, st.vz);
  const target = {};
  for (const k of Object.keys(actions)) target[k] = 0;
  if (st.dead) {
   target[deathClip()] = 1;
  } else if (st.once) {
   target[st.once] = 1;
   st.onceT += dt; if (st.onceT >= st.onceLen) { st.once = null; }
  } else if (st.crouch) {
   if (st.speed > 0.15) target.crouch_walk = 1; else target.crouch_idle = 1;
  } else if (st.speed < 0.12) {
   if (st.armed) target[st.aiming ? 'rifle_aim' : 'rifle_idle'] = 1; else target.idle = 1;
  } else if (!st.armed) {
   const blend = clamp((st.speed - WALK_SPEED) / (RUN_SPEED - WALK_SPEED), 0, 1);
   const base = clamp(st.speed / 0.5, 0, 1);   // arrêt -> marche
   target.idle = 1 - base; target.walk = base * (1 - blend); target.run = base * blend;
  } else {
   const mag = Math.hypot(fwd, left) || 1, f = fwd / mag, l = left / mag;
   const wF = Math.max(0, f), wB = Math.max(0, -f), wL = Math.max(0, l), wR = Math.max(0, -l);
   const norm = (wF + wB + wL + wR) || 1, run = clamp((st.speed - WALK_SPEED) / (RUN_SPEED - WALK_SPEED), 0, 1), base = clamp(st.speed / 0.5, 0, 1);
   target[st.aiming ? 'rifle_aim' : 'rifle_idle'] = 1 - base;
   target.rifle_walk += (wF / norm) * base * (1 - run); target.rifle_run += (wF / norm) * base * run;
   target.rifle_walk_back += (wB / norm) * base;
   target.rifle_strafe_l += (wL / norm) * base * (1 - run); target.rifle_run_l += (wL / norm) * base * run;
   target.rifle_strafe_r += (wR / norm) * base * (1 - run); target.rifle_run_r += (wR / norm) * base * run;
  }
  let stride = 0, total = 0;
  for (const k of Object.keys(actions)) {
   const rate = st.dead || st.once === k ? 14 : st.releve > 0 && !st.once ? 3.4 : 9;
   st.weights[k] = smooth(st.weights[k], target[k] || 0, dt, rate);
   if (STRIDE[k]) { stride += STRIDE[k] * st.weights[k]; total += st.weights[k]; }
  }
  const cycles = total > 0.001 ? st.speed / (stride / total * pas) : 0;
  st.phase = (st.phase + dt * cycles) % 1;
  for (const [k, a] of Object.entries(actions)) {
   const w = st.weights[k];
   a.setEffectiveWeight(w);
   if (STRIDE[k]) { a.timeScale = 0; a.time = st.phase * a.getClip().duration; }
  }
  mixer.update(dt);
  st.sit = smooth(st.sit, st.sitTarget, dt, 6);
  st.flinch = smooth(st.flinch, 0, dt, 7); st.kick = smooth(st.kick, 0, dt, 12); st.choc = smooth(st.choc, 0, dt, 5.5); if (!st.once) st.releve = Math.max(0, st.releve - dt);
  // regard : cible monde -> yaw/pitch locaux (lissés)
  if (st.look) {
   B.head.getWorldPosition(headWorld);
   root.worldToLocal(v0.copy(st.look).setY(st.look.y));
   const hl = root.worldToLocal(headWorld.clone());
   const dx = v0.x - hl.x, dy = v0.y - hl.y, dz = v0.z - hl.z, tyaw = clamp(Math.atan2(-dx, -dz), -1.2, 1.2), tpit = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.45, 0.45);
   st.headYaw = smooth(st.headYaw, tyaw, dt, 5); st.headPitch = smooth(st.headPitch, tpit, dt, 5);
  } else { st.headYaw = smooth(st.headYaw, 0, dt, 4); st.headPitch = smooth(st.headPitch, 0, dt, 4); }
  layers(dt);if(st.refugeActivity)applyRefugeActivity(dt);
 }

 const api = {
  id, root, model, bones: B, mixer, actions, state: st, meta, mount, update, setWeapon, fitWeapon, MOUNT,
  setIntent({vx, vz, aiming, armed, crouch, look, aimYaw, aimPitch, sit, sitDrop, refugeActivity} = {}) {
   if (vx !== undefined) st.vx = vx; if (vz !== undefined) st.vz = vz;
   if (aiming !== undefined) st.aiming = !!aiming; if (armed !== undefined) st.armed = !!armed;
   if (crouch !== undefined) st.crouch = !!crouch;
   if (sit !== undefined) st.sitTarget = sit ? 1 : 0;
   if (sitDrop !== undefined) st.sitDrop = sitDrop;
   if (refugeActivity !== undefined) {st.refugeActivity = refugeActivity;if(!refugeActivity){for(const k of Object.keys(refugePose))refugePose[k]=0;contactState.L=contactState.R=0;}}
   if (look !== undefined) st.look = look ? (st.look || new T.Vector3()).copy(look) : null;
   if (aimYaw !== undefined) st.aimYaw = aimYaw; if (aimPitch !== undefined) st.aimPitch = aimPitch;
  },
  hit(heavy = false) { if (st.dead) return; st.flinch = 1; if (heavy) playOnce(Math.random() < 0.5 ? 'hit' : 'knockback', {rate: 1.2}); else if (!st.once && !st.crouch) playOnce('hit', {rate: 1.35}); },
  // Coup reçu au corps à corps. (x, z) : sens du coup dans le monde. Chaque coup se voit : il coupe le geste en cours, même accroupi, et les
  // deux mouvements alternent pour qu'un enchaînement ne reparte jamais de la même image.
  struck({x = 0, z = 0, kind = 'punch', finisher = false} = {}) {
   if (st.dead) return;
   const yaw = root.getWorldQuaternion(q0).normalize() && Math.atan2(2 * (q0.w * q0.y + q0.x * q0.z), 1 - 2 * (q0.y * q0.y + q0.x * q0.x)), c = Math.cos(yaw), s = Math.sin(yaw), n = Math.hypot(x, z) || 1;
   st.chocX = (x * c - z * s) / n; st.chocZ = (x * s + z * c) / n; st.chocY = (st.dernierChoc === 'hit' ? -1 : 1) * (kind === 'kick' ? .15 : .55);
   st.choc = finisher ? 1.7 : kind === 'kick' ? 1.45 : 1.15; st.flinch = 0;
   st.dernierChoc = finisher || st.dernierChoc === 'hit' ? 'knockback' : 'hit';
   playOnce(st.dernierChoc, {rate: st.dernierChoc === 'hit' ? 1 : 1.1});
   // « knockback » le couche au sol en 0,3 s : un coup ordinaire n'en garde que le début (il part en arrière et se rattrape), le dernier coup
   // de la série le met à terre, et il se relève lentement.
   st.releve = 0;
   if (st.dernierChoc === 'knockback') { if (finisher) { st.onceLen = 1.05; st.releve = 1.1; } else st.onceLen = .13; }
  },
  fire() { st.kick = 1; events.fire?.(); },
  reload() { if (!st.dead && !st.once) playOnce('reload', {rate: 1.15}); },
  // Coup au corps à corps : `kind` ∈ HUMAN_STRIKES ; `windup` (s) = délai avant que le coup doit porter, le clip est accéléré ou ralenti
  // (0,8 à 1,8 ×) pour que son extension maximale tombe à cet instant. Renvoie false si le mouvement est absent ou si l'acteur est occupé.
  strike(kind = 'punch_jab', windup = 0) {
   const info = HUMAN_STRIKES[kind]; if (!info || st.dead || st.once || !actions[kind]) return false;
   return playOnce(kind, {rate: windup > 0 ? clamp(info.impact / windup, 0.8, 1.8) : 1, fade: 0.06});
  },
  die(variant = 0) { if (st.dead) return; st.dead = true; st.deadVariant = variant; st.once = null; const a = actions[deathClip()]; if (a) { a.reset(); a.enabled = true; a.timeScale = 1; a.paused = false; a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.play(); } },
  // Relève un acteur tombé (remise à zéro d'un poste) : coupe la chute et rend la main au mouvement normal.
  revive() { if (!st.dead) return; st.dead = false; st.once = null; for (const n of ['death_a', 'death_b', 'death_c', 'knockback']) { const a = actions[n]; if (a) { a.stop(); a.enabled = true; a.setEffectiveWeight(0); a.play(); a.paused = true; a.time = 0; } } },
  get dead() { return st.dead; },
  get deadProgress() { const a = actions[deathClip()]; return st.dead && a ? clamp(a.time / a.getClip().duration, 0, 1) : 0; },
  playOnce,
  onFire(fn) { events.fire = fn; },
  setActive(v) { st.active = !!v; },
  headPosition(out = new T.Vector3()) { return B.head.getWorldPosition(out); },
  dispose() { mixer.stopAllAction(); mixer.uncacheRoot(model); }
 };
 update(0.016);
 return api;
}
