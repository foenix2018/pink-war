// Coups du héros vu de l'extérieur : échantillonne les trajectoires d'extrémités mesurées sur les mouvements libres (CC0, voir
// hero-melee-data.js) et les cale sur la chronologie du moteur (armor-feedback.js : crosse .6 s, pied .5 s, poing .4 s ; impact à .19 / .17 / .13 s).
// Module pur (aucun THREE) : soldier.js l'applique à son squelette procédural (jambe de frappe, poing libre, bassin, poitrine).
import {HERO_MELEE_PATHS as PATHS} from './hero-melee-data.js';

// Repère des données = soldier.js (Y haut, le personnage regarde −Z, sa droite est +X), mètres Rocketbox, relatifs au bassin.
export const MELEE_REST_PELVIS = PATHS.pelvis;
// `limb` : extrémité qui frappe ; `delay` : instant d'impact ; `total` : durée du coup (mêmes valeurs que le moteur).
export const HERO_BLOWS = Object.freeze({
  kick: Object.freeze({clips: ['kick'], limb: 'footR', delay: .17, total: .5}),
  punch: Object.freeze({clips: ['punch_cross', 'punch_a'], limb: 'handR', delay: .13, total: .4}),
  butt: Object.freeze({clips: ['punch_cross'], limb: null, delay: .19, total: .6}),
});

const clamp01 = v => Math.max(0, Math.min(1, v));
const smooth = u => (u = clamp01(u)) * u * (3 - 2 * u);
const reachOf = p => -p[2];

// Pour chaque clip : image d'impact (portée maximale du membre qui frappe), début (la garde est quittée) et fin (retour à la garde).
const windows = new Map();
function windowOf(name, limb) {
  const key = name + '|' + limb;
  if (windows.has(key)) return windows.get(key);
  const clip = PATHS.clips[name], n = clip.hipY.length;
  let impact = 0, best = -Infinity;
  const path = limb ? clip[limb] : null;
  if (path) path.forEach((p, i) => { if (reachOf(p) > best) { best = reachOf(p); impact = i; } });
  else { clip.chestYaw.forEach((v, i) => { if (Math.abs(v) > best) { best = Math.abs(v); impact = i; } }); }
  let a = 0, b = n - 1;
  if (path) {
    const r0 = reachOf(path[0]), r1 = reachOf(path[n - 1]);
    for (let i = impact; i > 0; i--) if (reachOf(path[i]) < r0 + .12 * (best - r0)) { a = i; break; }
    for (let i = impact; i < n; i++) if (reachOf(path[i]) <= r1 + .15 * (best - r1)) { b = i; break; }
  } else { a = Math.max(0, impact - 8); b = Math.min(n - 1, impact + 12); }
  const out = {a, impact, b};
  windows.set(key, out);
  return out;
}
export const heroBlowWindow = (kind, variant = 0) => {
  const plan = HERO_BLOWS[kind] || HERO_BLOWS.butt, name = plan.clips[Math.abs(variant) % plan.clips.length];
  return {clip: name, ...windowOf(name, plan.limb)};
};

const lerp = (a, b, k) => a + (b - a) * k;
function at(arr, f) {
  const i = Math.max(0, Math.min(arr.length - 1, Math.floor(f))), j = Math.min(arr.length - 1, i + 1), k = f - i, A = arr[i], B = arr[j];
  return Array.isArray(A) ? [lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k)] : lerp(A, B, k);
}

// t = secondes depuis le début du coup (`game.time - game.meleeAt`). Renvoie null hors du coup. `w` ∈ [0,1] : part de la pose du coup
// (0 = garde du moteur, 1 = trajectoire libre) ; `pos` = position du membre qui frappe par rapport au bassin (null pour la crosse).
export function heroMeleeSample(kind, t, variant = 0) {
  const plan = HERO_BLOWS[kind] || HERO_BLOWS.butt;
  if (!(t > 0) || t >= plan.total) return null;
  const clip = PATHS.clips[plan.clips[Math.abs(variant) % plan.clips.length]], win = windowOf(plan.clips[Math.abs(variant) % plan.clips.length], plan.limb);
  // Avant l'impact le membre accélère (comme la pose de l'arme à la première personne) ; après, il revient en douceur.
  const u = t / plan.delay, f = t < plan.delay
    ? lerp(win.a, win.impact, u * u * (3 - 2 * u) * .35 + u * u * u * .65)
    : lerp(win.impact, win.b, smooth((t - plan.delay) / (plan.total - plan.delay)));
  const w = smooth(t / (plan.delay * .85)) * (1 - smooth((t - (plan.total - .16)) / .16));
  return {
    kind, clip: plan.clips[Math.abs(variant) % plan.clips.length], t, frame: f, w, impact: t >= plan.delay,
    pos: plan.limb ? at(clip[plan.limb], f) : null,
    hipY: at(clip.hipY, f), hipYaw: at(clip.hipYaw, f), chestYaw: at(clip.chestYaw, f), lean: at(clip.lean, f),
  };
}
