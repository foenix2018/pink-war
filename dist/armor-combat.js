// Armour combat layer (3.63, « jouabilité Halo » without copying it — Tome II §36): an energy shield over health,
// a close-quarters strike and a thrown impulse charge. Shared by every ArenaGame engine (M01, M02, Arena, Range).
// The engines switch the shield on with enableArmorShield(); unit tests of the bare core keep health only.
import {focusMelee} from './melee-camera.js';
import { hostileGrenadeDamage } from './enemy-squad-mind.js';
import {robotTargetSpheres} from './enemy-combat.js';
import {meleeBodyContact} from './melee-body-contact.js';

export const SHIELD_MAX = 60, SHIELD_DELAY = 3.4, SHIELD_RATE = 32;
// The butt-stroke lands when the animation makes contact, not when the key is pressed: the blow is resolved after
// MELEE_IMPACT_DELAY on engines that enable it (enableArmorShield); the bare core still resolves it at once.
export const MELEE_IMPACT_DELAY = .19;
export const MELEE_RANGE = 2.3, MELEE_DAMAGE = 80, MELEE_BACK_MULTIPLIER = 3, MELEE_CONE = Math.cos(50 * Math.PI / 180);
// Throw: a fixed release speed along the line of sight (no hidden upward boost), real gravity, a little drag, so the
// distance depends on the height of the hand and on the angle given: flat from the shoulder it lands ≈ 8 m away,
// at 30° ≈ 22 m, at 45° ≈ 25 m. The fuse leaves time for the longest lob to land and roll before it goes off.
export const CHARGE_START = 2, CHARGE_MAX = 4, CHARGE_FUSE = 2.6, CHARGE_RADIUS = 7.5, CHARGE_DAMAGE = 850, CHARGE_SPEED = 15.5, CHARGE_STUN = 1.2;
export const CHARGE_GRAVITY = 9.81, CHARGE_DRAG = .002, CHARGE_BODY = .06;
export const CHARGE_GROUND_BOUNCE = .34, CHARGE_WALL_BOUNCE = .42, CHARGE_GROUND_GRIP = .50, CHARGE_ROLL_DECEL = 6.5;
export const CHARGE_CONTACT_RADIUS = 1.4, CHARGE_MID_RADIUS = 4.1, CHARGE_MID_DAMAGE = 240, CHARGE_SELF_FACTOR = .45;
const CHARGE_COOLDOWN = .8, SUBSTEP = 1 / 120;
// Slab test of a segment against an obstacle box (same convention as game-logic's segmentBox, kept local so this
// module stays free of a circular import): the entry fraction in [0, 1], or null.
function segmentBox(start, end, box) {
  let lo = 0, hi = 1;
  for (const axis of ['x', 'y', 'z']) {
    const min = axis === 'y' ? (box.y || 0) : box[axis] - box[axis === 'x' ? 'hx' : 'hz'];
    const max = axis === 'y' ? (box.y || 0) + box.height : box[axis] + box[axis === 'x' ? 'hx' : 'hz'];
    const d = end[axis] - start[axis];
    if (Math.abs(d) < 1e-10) { if (start[axis] < min || start[axis] > max) return null; }
    else { const a = (min - start[axis]) / d, b = (max - start[axis]) / d; lo = Math.max(lo, Math.min(a, b)); hi = Math.min(hi, Math.max(a, b)); if (lo > hi) return null; }
  }
  return lo >= 0 && lo <= 1 ? lo : null;
}

// Forward on the ground for a player yaw (the engine moves by (-sin, -cos) when walking forward).
export const forwardOf = yaw => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) });

// Damage first drains the shield; what it cannot hold reaches health (bleed-through).
export function soakDamage(player, amount) {
  const shield = Math.max(0, player.shield || 0), held = Math.min(shield, amount);
  player.shield = shield - held;
  return { held, rest: amount - held, broke: shield > 0 && player.shield <= 0 };
}

// After SHIELD_DELAY seconds without damage the shield recharges in full at SHIELD_RATE per second.
export function rechargeShield(game, dt) {
  const capacity = game.shieldCapacity || 0, p = game.player;
  if (capacity <= 0 || p.shield >= capacity) { game.shieldCharging = false; return; }
  if (game.time - game.lastDamage < SHIELD_DELAY) return;
  if (!game.shieldCharging) { game.shieldCharging = true; game.event('shield-recharge', { shield: p.shield }); }
  p.shield = Math.min(capacity, p.shield + SHIELD_RATE * (game.nanoStats?.shieldRate||1) * dt);
  if (p.shield >= capacity) { game.shieldCharging = false; game.event('shield-full'); }
}

// Close-quarters combo of the « Charge » button: stock, free-hand punch, kick, then the same again — six blows at most, one per
// press. Each blow lands when its swing makes contact. `damage` scales MELEE_DAMAGE, `push` the knock-back of the
// closing kick, `chain` the knock-back (metres) of the blows inside the combo — the player steps in after the target, so it stays in reach, `back` the multiplier on an unaware
// target seen from behind, `next` the time from the start of a blow to the start of the following one.
export const MELEE_COMBO = Object.freeze([
  Object.freeze({ kind: 'butt',  delay: MELEE_IMPACT_DELAY, damage: 1,   push: 1.2,   chain: .55, stun: .8,  back: MELEE_BACK_MULTIPLIER, range: MELEE_RANGE,      next: .42 }),
  Object.freeze({ kind: 'punch', delay: .13,                damage: .6,  push: 1.1, chain: .45, stun: .8,  back: 1.5,                   range: MELEE_RANGE + .15, next: .36 }),
  Object.freeze({ kind: 'kick',  delay: .17,                damage: .75, push: 1.9, chain: .65, stun: .9,  back: 2,                     range: MELEE_RANGE + .35, next: .46 })
]);
export const MELEE_COMBO_MAX = 6;
// Mains nues (la planque, où les armes sont rangées) : un poing à la place de la crosse. `game.meleeBare` le demande.
export const MELEE_BARE = Object.freeze([MELEE_COMBO[1], MELEE_COMBO[1], MELEE_COMBO[2]]);
// Au contact, on doit voir l'ennemi encaisser : un coup n'enlève jamais plus que cette part de sa vie (davantage dans le dos).
// Un robot léger tient donc quatre coups au lieu de disparaître au premier ; les plus lourds perdent les dégâts habituels.
export const MELEE_SHARE = Object.freeze({ butt: .28, punch: .22, kick: .30 }), MELEE_BACK_SHARE = 1.6;
export const meleeDamageOn = (target, kind, damage, back = false, bonus = 1) => {
  const total = Number(target.maxHp) > 0 ? target.maxHp : target.hp;
  return total > 0 ? Math.min(damage, total * (MELEE_SHARE[kind] ?? .28) * bonus * (back ? MELEE_BACK_SHARE : 1)) : damage;
};
// Coup en cours, pour montrer le geste du héros vu de l'extérieur : secondes depuis son début (null hors du coup).
const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
export function meleeBlow(game) {
  const t = game ? game.time - (game.meleeAt ?? -99) : -1;
  return game?.meleeKind && t > 0 && t < .9 && (game.meleeBare || !game.weapon?.melee) 
    ? { kind: game.meleeKind, t, variant: game.meleeCount || 0, id: game.meleeCount || 0, step: game.meleeStep || 0, chain: game.meleeChain || 0, delay: comboSpec(game.meleeKind).delay,
      turn: game.meleeYaw == null ? 0 : wrapAngle(game.meleeYaw - game.player.yaw) } : null;
}
const comboSpec = kind => MELEE_COMBO.find(c => c.kind === kind) || MELEE_COMBO[0];
// Tout ce qu'un coup peut toucher : ennemis, tourelles, sacs de frappe, et les soldats humains en poste. Ceux-là vivent hors de
// `game.enemies` : chaque couche de gardes s'inscrit dans `game.meleeLayers` (campaign-human-guards.js, m02-ordre-guards.js, niveau8.js).
function meleeBodies(game) {
  const list = [...game.enemies, ...(game.turrets || []).filter(t => t.hp > 0), ...(game.meleeDummies || [])];
  for (const layer of game.meleeLayers || []) for (const b of layer()) if (b.hp > 0) list.push(b);
  return list;
}
// The target a blow thrown now would reach: nearest enemy (or defence turret) in the cone, in range and in plain sight.
function meleeTarget(game, forward, range = MELEE_RANGE) {
  const p = game.player, n = Math.hypot(forward.x, forward.z) || 1, fx = forward.x / n, fz = forward.z / n;
  const eye = { x: p.x, y: p.elevation + (p.crouched ? .9 : 1.35), z: p.z };
  let best = null, bestDistance = Infinity;
  // `meleeDummies` : cibles d'entraînement au corps à corps (sac de frappe du stand) ; elles ne ripostent pas et ne subissent aucun dégât.
  for (const e of meleeBodies(game)) {
    const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz);
    if (d > range + (e.radius || .5) || Math.abs((e.elevation || 0) - p.elevation) > 1.6) continue;
    if (d > .2 && (dx * fx + dz * fz) / d < MELEE_CONE) continue;
    // Le sac de frappe porte son propre volume de collision : la ligne de mire vise sa surface, pas son axe.
    const pull = e.dummy && d > .01 ? (e.radius || .3) / d : 0;
    if (game.blocked(eye, { x: e.x - dx * pull, y: (e.elevation || 0) + (e.aimHeight || 1.15) * .8, z: e.z - dz * pull })) continue;
    if (d < bestDistance) { best = e; bestDistance = d; }
  }
  return best ? { target: best, distance: bestDistance, fx, fz, eye } : null;
}
// True when an enemy is close enough for the « Charge » button to land a blow (one per press).
export function meleeInContact(game, forward = forwardOf(game.player.yaw)) {
  return game.state === 'playing' && !game.weapon?.melee && !!meleeTarget(game, forward, comboSpec('kick').range);
}
// Enchaînement fluide (héros vu de l'extérieur) : un coup va chercher l'ennemi visé par le stick, sinon le plus proche devant, jusqu'à
// MELEE_LUNGE mètres. Il faut une ligne libre à hauteur d'yeux ET de genoux, au même niveau : on glisse au sol, jamais par-dessus.
export const MELEE_LUNGE = 4.2;
const LUNGE_STICK = Math.cos(50 * Math.PI / 180), LUNGE_FRONT = Math.cos(80 * Math.PI / 180);
export function markHeroShown(player) { if (player && Object.isExtensible(player)) player.heroShownAt = player.meleeClock ?? 0; }
export const heroShown = player => player?.meleeClock != null && player.heroShownAt != null && player.meleeClock - player.heroShownAt < .25;
export function meleeSeek(game, forward, chained = false) {
  const p = game.player; if (game.xrInput || p.grounded === false || !heroShown(p)) return null;
  const v = game.playerVelocity || {}, speed = Math.hypot(v.x || 0, v.z || 0), stick = speed > 1.2;
  const n = Math.hypot(forward.x, forward.z) || 1, fx = stick ? v.x / speed : forward.x / n, fz = stick ? v.z / speed : forward.z / n;
  let best = null, score = Infinity;
  for (const e of meleeBodies(game)) {
    const dx = e.x - p.x, dz = e.z - p.z, d = Math.hypot(dx, dz), r = e.radius || .5;
    if (!(d > .05) || d > MELEE_LUNGE + r || Math.abs((e.elevation || 0) - p.elevation) > .3 || (e.hp != null && e.hp <= 0 && !e.dummy)) continue;
    const cos = (dx * fx + dz * fz) / d; if (cos < (stick ? LUNGE_STICK : chained ? -1 : LUNGE_FRONT)) continue;   // dans l'enchaînement, sans direction donnée : tout autour
    const k = (d - r - (e.dummy ? .1 : 0)) / d, x = p.x + dx * k, z = p.z + dz * k;
    if ([.45, 1.35].some(h => game.blocked({ x: p.x, y: p.elevation + h, z: p.z }, { x, y: p.elevation + h, z }))) continue;
    const s = d * (1.6 - .6 * cos); if (s < score) { best = e; score = s; }
  }
  return best;
}
function beginBlow(game, kind, forward) {
  const spec = comboSpec(kind);
  game.meleeAt = game.time; game.meleeKind = spec.kind; game.meleeCount = (game.meleeCount || 0) + 1;
  game.cooldown = Math.max(game.cooldown, .35);
  game.event('melee-start', { kind: spec.kind });
  const delay = game.meleeDelay || 0;
  if (delay > 0) { game.meleePending = { at: game.time + spec.delay * (delay / MELEE_IMPACT_DELAY), forward: { x: forward.x, z: forward.z }, kind: spec.kind }; return true; }
  return resolveMelee(game, forward, spec.kind);
}
// One blow PER PRESS: nothing chains on its own. A press made while a blow is still under way is kept (MELEE_BUFFER at most) and
// thrown as soon as that blow has recovered, so that tapping the button strings the combo together; a press more than
// MELEE_COMBO_WINDOW seconds after the recovery starts again with the stock. The sixth blow closes the combo and drops what is left
// in the buffer. Blows are thrown with or without a target. Returns true when a blow starts now.
export const MELEE_COMBO_WINDOW = .65, MELEE_FINISH_RECOVERY = .75, MELEE_BUFFER = 2;
// Rest after a lone blow until a new press starts again with the stock (same figure as its recovery plus the window).
export const MELEE_COOLDOWN = MELEE_COMBO[0].next + MELEE_COMBO_WINDOW + .01;
export function meleeComboStep(game) {
  const stage = game.meleeStage;
  return stage && game.time <= stage.until ? stage.step : 0;
}
export function meleeCombo(game, forward = forwardOf(game.player.yaw)) {
  if (game.state !== 'playing' || (game.weapon?.melee && !game.meleeBare)) { game.meleeBuffer = 0; return false; }
  if (game.time < (game.meleeReadyAt || 0) || game.meleePending) {
    if (game.meleeStage) game.meleeBuffer = Math.min(MELEE_BUFFER, MELEE_COMBO_MAX - game.meleeStage.step, (game.meleeBuffer || 0) + 1);
    return false;
  }
  const step = meleeComboStep(game), spec = (game.meleeBare ? MELEE_BARE : MELEE_COMBO)[step % MELEE_COMBO.length], last = step >= MELEE_COMBO_MAX - 1;
  const recovery = last ? MELEE_FINISH_RECOVERY : spec.next;
  game.meleeReadyAt = game.time + recovery;
  game.meleeStage = last ? null : { step: step + 1, until: game.time + recovery + MELEE_COMBO_WINDOW };
  if (last || !step) game.meleeBuffer = 0;
  const seek = meleeSeek(game, forward, step > 0);
  if (seek) { const dx = seek.x - game.player.x, dz = seek.z - game.player.z, l = Math.hypot(dx, dz); forward = { x: dx / l, z: dz / l }; game.meleeYaw = Math.atan2(-dx, -dz); }
  else game.meleeYaw = null;
  focusMelee(game, seek || meleeTarget(game, forward, spec.range)?.target);
  if (!step) game.meleeChain = (game.meleeChain || 0) + 1;   // deux enchaînements joués à tour de rôle (hero-combo-pose.js)
  stepIn(game, forward, spec, seek);
  game.meleeStep = step; game.meleeComboBlow = true; game.meleeFinisher = last;
  game.cooldown = Math.max(game.cooldown, Math.min(recovery, .5));
  return beginBlow(game, spec.kind, forward);
}
// Knock-back and step-in are short slides (about a fifth of a second), moved by the engine's own collisions: nobody is teleported
// and nobody goes through a wall. `move(dx, dz)` returns nothing; heavy machines give way less.
const SLIDE_TIME = .2;
function slide(game, target, x, z, move) {
  const list = game.meleeSlides ||= [], old = list.findIndex(s => s.target === target); if (old >= 0) list.splice(old, 1);
  move(x * .2, z * .2); list.push({ target, x: x * .8, z: z * .8, at: game.time, done: 0, move });
}
function updateSlides(game) {
  const list = game.meleeSlides; if (!list?.length) return;
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i], u = Math.min(1, (game.time - s.at) / SLIDE_TIME), k = 1 - (1 - u) ** 2, gone = s.target !== game.player && !(s.target.hp > 0);
    if (!gone && k > s.done) { s.move(s.x * (k - s.done), s.z * (k - s.done)); s.done = k; }
    if (gone || u >= 1 || game.state !== 'playing') list.splice(i, 1);
  }
}
// The hero steps in with the blow (never in a headset, never up or down a level) and stops at arm's length.
const STEP_IN = .95, ARM_LENGTH = .8;
function stepIn(game, forward, spec, seek = null) {
  if (!game.advancePlayer || game.xrInput || game.player.grounded === false) return;
  const reach = seek ? { target: seek, distance: Math.hypot(seek.x - game.player.x, seek.z - game.player.z) } : meleeTarget(game, forward, spec.range); if (!reach || Math.abs((reach.target.elevation || 0) - game.player.elevation) > .3) return;
  const d = reach.distance, step = Math.min(seek ? MELEE_LUNGE : STEP_IN, d - (reach.target.radius || .5) - ARM_LENGTH); if (step < .05) return;
  slide(game, game.player, (reach.target.x - game.player.x) / d * step, (reach.target.z - game.player.z) / d * step, (x, z) => game.advancePlayer(x, z));
}
export function updateMelee(game) {
  if (game.player) { game.player.meleeClock = game.time; game.player.meleeBlow = meleeBlow(game); }
  updateSlides(game);
  const m = game.meleePending;
  if (m && game.time >= m.at) {
    game.meleePending = null;
    if (game.state === 'playing') resolveMelee(game, m.forward, m.kind);
  }
  if (game.meleeStage && (game.state !== 'playing' || game.time > game.meleeStage.until)) { game.meleeStage = null; game.meleeBuffer = 0; }
  if (game.meleeBuffer > 0 && !game.meleePending && game.time >= (game.meleeReadyAt || 0)) { game.meleeBuffer--; meleeCombo(game); }
}
function resolveMelee(game, forward, kind = 'butt') {
  const spec = comboSpec(kind), p = game.player;
  const reach = meleeTarget(game, forward, spec.range);
  game.meleeHit = !!reach; if (reach) focusMelee(game, reach.target);
  if (!reach) { game.event('melee', { hit: false, kind: spec.kind }); return true; }
  const { target: best, distance: bestDistance, fx, fz } = reach;
  // From behind: the unit faces away from the player (yaw - PI is its facing, as in the perception code).
  const facing = (best.yaw ?? 0) - Math.PI, toPlayerX = p.x - best.x, toPlayerZ = p.z - best.z, m = Math.hypot(toPlayerX, toPlayerZ) || 1;
  const back = (Math.sin(facing) * toPlayerX + Math.cos(facing) * toPlayerZ) / m < -.35;
  const at = { x: best.x, y: (best.elevation || 0) + (best.aimHeight || 1.15), z: best.z };
  if (best.dummy) {
    // Sac de frappe : il encaisse le coup (balancement, compteur, enchaînement) sans stun, sans recul ni dégâts.
    best.hits = (best.hits || 0) + 1; best.lastHitAt = game.time; best.lastKind = spec.kind;
    best.combo = game.meleeComboBlow && game.time - (best.lastComboAt ?? -99) < 1.6 ? (best.combo || 0) + 1 : 1; best.lastComboAt = game.time;
    best.swing = { x: fx, z: fz, power: spec.damage * (.6 + spec.push * .4), kind: spec.kind, at: game.time };
    game.event('melee', { hit: true, back: false, kind: spec.kind, id: best.id, dummy: true, ...at });
    return true;
  }
  // Un humain mis à terre par le dernier coup reste sonné le temps de se relever.
  best.stunnedUntil = Math.max(best.stunnedUntil || 0, game.time + (game.meleeFinisher && (best.guard || best.form === 'trooper') ? 1.9 : spec.stun));
  // Every impact drives the target back, away from the hero; the closing kick sends it furthest.
  const push = (game.meleeFinisher ? spec.push : spec.chain) * Math.min(1, .6 / (best.radius || .5));
  // Sens du coup : du héros vers lui. Les corps humains le lisent pour encaisser (human-actor.js, struck).
  const toX = bestDistance > .2 ? (best.x - p.x) / bestDistance : fx, toZ = bestDistance > .2 ? (best.z - p.z) / bestDistance : fz;
  const struck = { x: toX, z: toZ, kind: spec.kind, finisher: !!game.meleeFinisher, at: game.time };
  if (!best.defenceTurret && (best.guard || game.knockback)) {
    const l = bestDistance > .2 ? bestDistance : 1, ax = bestDistance > .2 ? (best.x - p.x) / l : fx, az = bestDistance > .2 ? (best.z - p.z) / l : fz;
    slide(game, best, ax * push, az * push, best.guard ? best.shove : (x, z) => game.knockback(best, x, z));
  }
  // Visuel seulement : calcul après le premier recul, sur la face du corps
  // exposée au joueur. Aucun projectile ni second événement de dégâts.
  const bodyImpact=meleeBodyContact(best,p,spec.kind,{
    spheres:!best.guard&&!best.defenceTurret&&best.form?robotTargetSpheres(best):[],
    finisher:!!game.meleeFinisher,shielded:!!(game.projectedShieldsEnabled&&best.shield>0),forward:{x:fx,z:fz}
  });
  game.event('melee', { hit: true, back, kind: spec.kind, id: best.id, ...at, ...(bodyImpact?{bodyImpact}:{}) });
  const bonus = (game.fitnessStats?.melee ?? 1) * (game.nanoStats?.melee ?? 1), damage = MELEE_DAMAGE * spec.damage * bonus;
  if (best.defenceTurret) game.damageDefenseTurret(best, damage, { weapon: 'melee', at });
  else if (best.guard) {
    // Même chemin que les balles (blessure, alerte, chute, butin), avec le sens du coup en plus.
    const hurt = meleeDamageOn(best, spec.kind, damage * (back ? spec.back : 1), back, bonus);
    game.onCampaignPropImpact?.({ id: 'human-janus:' + best.guardId, guardId: best.guardId, zone: 'torse', t: 0 }, { at, bullet: { ...at, weapon: 'melee', damage: hurt, vx: toX, vy: 0, vz: toZ, power: game.meleeFinisher ? .9 : .5, struck } });
  } else { best.struck = struck; best.maxHp ??= best.hp; game.damageEnemy(best, meleeDamageOn(best, spec.kind, damage * (back ? spec.back : 1), back, bonus), at, 'torso', 1, p); }
  return true;
}

// The point the grenade leaves the hand: in front of the eye, to the right and below it (the throwing hand), kept
// on the near side of any wall in front of the thrower.
function releasePoint(game, origin, n) {
  const flat = Math.hypot(n.x, n.z) || 1, rx = -n.z / flat, rz = n.x / flat;
  const hand = { x: origin.x + rx * .2, y: origin.y - .14, z: origin.z + rz * .2 };
  return game.blocked?.(origin, hand) ? { ...origin } : hand;
}
// Throw an impulse charge along the view: release speed CHARGE_SPEED plus whatever the thrower's own movement adds.
export function throwCharge(game, origin, direction) {
  if (game.state !== 'playing' || (game.charges || 0) <= 0 || game.time < (game.chargeReadyAt || 0)) return false;
  const len = Math.hypot(direction.x, direction.y, direction.z) || 1, n = { x: direction.x / len, y: direction.y / len, z: direction.z / len };
  game.charges--; game.chargeReadyAt = game.time + CHARGE_COOLDOWN; game.chargeAt = game.time;
  const at = releasePoint(game, origin, n), pv = game.playerVelocity || { x: 0, z: 0 }, pk = Math.hypot(pv.x, pv.z) > 9 ? 9 / Math.hypot(pv.x, pv.z) : 1, run = { x: (pv.x || 0) * pk, z: (pv.z || 0) * pk };
  // Throwing steeply upwards is weaker (the arm cannot drive the grenade straight up as hard as it drives it ahead).
  const speed = CHARGE_SPEED * (1 - .35 * Math.max(0, (n.y - .766) / .234));
  // Backspin about the axis across the throw, plus a slow twist along it, like a grenade rolled off the fingers.
  const flat = Math.hypot(n.x, n.z) || 1, side = { x: -n.z / flat, z: n.x / flat };
  const charge = { id: game.nextId++, x: at.x, y: at.y, z: at.z,
    vx: n.x * speed + run.x, vy: n.y * speed, vz: n.z * speed + run.z,
    spin: { x: side.x * -9, y: 3.5, z: side.z * -9 }, bounces: 0, resting: false, rolling: false,
    originX: at.x, originY: at.y, originZ: at.z, fuseAt: game.time + CHARGE_FUSE, thrownAt: game.time };
  (game.thrownCharges ||= []).push(charge);
  game.event('charge-throw', { id: charge.id, x: charge.x, y: charge.y, z: charge.z, charges: game.charges });
  return true;
}

export function grantCharges(game, count = 1) {
  const before = game.charges || 0; game.charges = Math.min(CHARGE_MAX, before + count);
  if (game.charges > before) game.event('charge-gain', { charges: game.charges });
}

// Face of `box` that the point `at` is on: a horizontal normal for a side, { top } for the upper face (null underneath).
function wallNormal(box, at) {
  const rx = (at.x - box.x) / (box.hx || 1), rz = (at.z - box.z) / (box.hz || 1), top = box.height ? (at.y - (box.y || 0) - box.height / 2) / (box.height / 2) : 0;
  if (Math.abs(top) > Math.max(Math.abs(rx), Math.abs(rz)) + .02) return top > 0 ? { top: true, y: (box.y || 0) + box.height } : null;
  return Math.abs(rx) >= Math.abs(rz) ? { x: Math.sign(rx) || 1, z: 0 } : { x: 0, z: Math.sign(rz) || 1 };
}
function floorUnder(game, x, y, z) {
  const h = game.groundHeight ? game.groundHeight(x, z, Math.max(0, y - CHARGE_BODY)) : game.surfaceHeight ? game.surfaceHeight(x, z, game.time, y + .05) : 0;
  return Number.isFinite(h) ? h : 0;
}
// Slope of the surface under (x, z) as a unit normal (stairs, ramps and lifts tilt the bounce).
function floorNormal(game, x, y, z) {
  const e = .25, hx0 = floorUnder(game, x - e, y, z), hx1 = floorUnder(game, x + e, y, z), hz0 = floorUnder(game, x, y, z - e), hz1 = floorUnder(game, x, y, z + e);
  const nx = (hx0 - hx1) / (2 * e), nz = (hz0 - hz1) / (2 * e), l = Math.hypot(nx, 1, nz);
  return { x: nx / l, y: 1 / l, z: nz / l };
}
// One sub-step of free flight, ground contact or roll, wall bounce.
function stepCharge(game, c, dt) {
  const spd = Math.hypot(c.vx, c.vy, c.vz);
  if (!c.resting) {
    c.vy -= CHARGE_GRAVITY * dt;
    if (!c.rolling) { const drag = CHARGE_DRAG * spd * dt; c.vx -= c.vx * drag; c.vy -= c.vy * drag; c.vz -= c.vz * drag; }
  }
  const start = { x: c.x, y: c.y, z: c.z };
  const end = { x: c.x + c.vx * dt, y: c.y + c.vy * dt, z: c.z + c.vz * dt };
  // Walls: the nearest face crossed by the path; reflect the horizontal velocity about it and lose some energy.
  let hit = null, hitT = 2;
  for (const box of game.obstacles || []) {
    const t = segmentBox({ x: start.x, y: start.y, z: start.z }, { x: end.x, y: start.y + (end.y - start.y), z: end.z }, box);
    if (t !== null && t < hitT) { const point = { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t, z: start.z + (end.z - start.z) * t }, normal = wallNormal(box, point); if (normal) { hit = { point, normal }; hitT = t; } }
  }
  if (hit) {
    const { point, normal } = hit, vn = c.vx * (normal.x || 0) + c.vz * (normal.z || 0);
    if (normal.top) {
      // Landing on top of a crate or a wall: bounce, then roll along the top until it drops off an edge.
      c.x = point.x; c.z = point.z; c.y = normal.y + CHARGE_BODY;
      if (c.vy < -1.5) { c.vy *= -CHARGE_GROUND_BOUNCE; c.vx *= 1 - CHARGE_GROUND_GRIP; c.vz *= 1 - CHARGE_GROUND_GRIP; c.bounces++; game.event?.('charge-bounce', { id: c.id, x: c.x, y: c.y, z: c.z, speed: -c.vy }); }
      else { c.vy = 0; c.rolling = true; const h = Math.hypot(c.vx, c.vz); if (h > 0) { const f = Math.max(0, h - CHARGE_ROLL_DECEL * dt) / h; c.vx *= f; c.vz *= f; } }
    } else if (vn < 0) {
      c.vx -= (1 + CHARGE_WALL_BOUNCE) * vn * normal.x; c.vz -= (1 + CHARGE_WALL_BOUNCE) * vn * normal.z;
      c.vx *= .86; c.vz *= .86; c.vy *= .92; c.bounces++; c.spin.y += normal.x * 2.2;
    }
    if (!normal.top) { c.x = point.x + normal.x * .07; c.z = point.z + normal.z * .07; c.y = start.y + (end.y - start.y) * hitT; }
  } else { c.x = end.x; c.y = end.y; c.z = end.z; }
  // Ground (or any surface it falls onto).
  const floor = floorUnder(game, c.x, c.y, c.z) + CHARGE_BODY;
  if (c.y <= floor) {
    const n = floorNormal(game, c.x, c.y, c.z), vn = c.vx * n.x + c.vy * n.y + c.vz * n.z;
    c.y = floor;
    if (vn < 0) {
      if (-vn > 1.5) {
        const k = (1 + CHARGE_GROUND_BOUNCE) * vn; c.vx -= k * n.x; c.vy -= k * n.y; c.vz -= k * n.z;
        const t = c.vx * n.x + c.vy * n.y + c.vz * n.z; c.vx -= (c.vx - t * n.x) * CHARGE_GROUND_GRIP; c.vz -= (c.vz - t * n.z) * CHARGE_GROUND_GRIP;
        c.bounces++; c.spin.x *= .7; c.spin.z *= .7; c.rolling = false;
        game.event?.('charge-bounce', { id: c.id, x: c.x, y: c.y, z: c.z, speed: -vn });
      } else { c.vx -= vn * n.x; c.vy -= vn * n.y; c.vz -= vn * n.z; c.rolling = true; }
    }
    if (c.rolling || vn >= 0 && Math.abs(c.vy) < .3) {
      c.rolling = true; c.vy = 0;
      const horizontal = Math.hypot(c.vx, c.vz);
      if (horizontal > 0) { const slow = Math.min(horizontal, CHARGE_ROLL_DECEL * dt), f = (horizontal - slow) / horizontal; c.vx *= f; c.vz *= f; }
      // It follows the slope under it, rolling downhill when the ground tilts.
      c.vx += n.x * 2.2 * dt; c.vz += n.z * 2.2 * dt;
      if (Math.hypot(c.vx, c.vz) < .12 && Math.abs(n.x) + Math.abs(n.z) < .08) { c.vx = c.vz = 0; c.resting = true; }
    }
  }
  // The visible spin follows the motion: a rolling grenade turns at v / r, a resting one stops.
  if (c.resting) c.spin = { x: 0, y: 0, z: 0 };
  else if (c.rolling) { const v = Math.hypot(c.vx, c.vz) || 0, r = CHARGE_BODY; c.spin = { x: (c.vz / r) * .7, y: c.spin.y * .96, z: (-c.vx / r) * .7 }; }
}
// Fly, bounce off the ground and walls, roll, and go off when the fuse runs out.
export function updateCharges(game, dt) {
  const list = game.thrownCharges; if (!list?.length) return;
  for (let i = list.length - 1; i >= 0; i--) {
    const c = list[i]; c.spin ||= { x: 0, y: 0, z: 0 };
    const steps = Math.max(1, Math.ceil(dt / SUBSTEP)), h = dt / steps;
    for (let k = 0; k < steps; k++) stepCharge(game, c, h);
    if (game.time >= c.fuseAt) { list.splice(i, 1); detonateCharge(game, c); }
  }
}

// Contact is devastating; a two-stage smooth curve fades to zero at the
// blast radius. The thrower shares this range, with self-damage
// still passing through the ordinary energy-shield/health calculation.
export function chargeDamageAt(distance,{self=false}={}){
  if(!Number.isFinite(distance)||distance>=CHARGE_RADIUS)return 0;
  const d=Math.max(0,distance);
  let damage;
  if(d<=CHARGE_CONTACT_RADIUS)damage=CHARGE_DAMAGE;
  else if(d<=CHARGE_MID_RADIUS){
    const t=(d-CHARGE_CONTACT_RADIUS)/(CHARGE_MID_RADIUS-CHARGE_CONTACT_RADIUS);
    const smooth=t*t*(3-2*t);
    damage=CHARGE_DAMAGE+(CHARGE_MID_DAMAGE-CHARGE_DAMAGE)*smooth;
  }else{
    const remaining=1-(d-CHARGE_MID_RADIUS)/(CHARGE_RADIUS-CHARGE_MID_RADIUS);
    damage=CHARGE_MID_DAMAGE*Math.pow(Math.max(0,remaining),1.25);
  }
  return Math.max(0,damage*(self?CHARGE_SELF_FACTOR:1));
}

// Grenade lancée par un soldat d'ORDRE : rayon et dégâts réduits, elle touche le joueur et tout robot resté dedans.
function detonateHostile(game, c, at) {
  const reach = c.radius || 4.6;
  game.event('charge-blast', { ...at, radius: reach, hostile: true });
  for (const e of [...game.enemies]) {
    const center = { x: e.x, y: (e.elevation || 0) + (e.aimHeight || 1.15) * .7, z: e.z }, d = Math.hypot(center.x - at.x, center.y - at.y, center.z - at.z);
    if (d < reach && !game.blocked(at, center)) e.stunnedUntil = Math.max(e.stunnedUntil || 0, game.time + .8);
  }
  const p = game.player, chest = { x: p.x, y: p.elevation + (p.crouched ? .7 : 1.1), z: p.z }, d = Math.hypot(chest.x - at.x, chest.y - at.y, chest.z - at.z);
  if (d < reach && !game.blocked(at, chest)) game.damage(hostileGrenadeDamage(d), at, {});
}

// Proximity damage affects every enemy and the thrower. Solid cover still blocks it.
export function detonateCharge(game, c) {
  const at = { x: c.x, y: c.y + .25, z: c.z };
  if (c.hostile) return detonateHostile(game, c, at);
  game.event('charge-blast', { ...at, radius: CHARGE_RADIUS });
  game.emitNoise?.('blast', 30);
  for (const e of [...game.enemies]) {
    const center = { x: e.x, y: (e.elevation || 0) + (e.aimHeight || 1.15) * .7, z: e.z };
    const d = Math.hypot(center.x - at.x, center.y - at.y, center.z - at.z);
    if (d >= CHARGE_RADIUS || game.blocked(at, center)) continue;
    e.stunnedUntil = Math.max(e.stunnedUntil || 0, game.time + CHARGE_STUN);
    game.damageEnemy(e, chargeDamageAt(d), center, 'torso', 1, { x: at.x, z: at.z, elevation: at.y });
  }
  for(const t of game.turrets||[]){const center={x:t.x,y:1.75,z:t.z},d=Math.hypot(center.x-at.x,center.y-at.y,center.z-at.z);
    if(t.hp>0&&d<CHARGE_RADIUS&&!game.blocked(at,center))game.damageDefenseTurret(t,chargeDamageAt(d),{weapon:'charge',at:center,source:{x:c.originX??c.x,y:c.originY??c.y,z:c.originZ??c.z}});}
  const p = game.player, chest = { x: p.x, y: p.elevation + 1.1, z: p.z }, d = Math.hypot(chest.x - at.x, chest.y - at.y, chest.z - at.z);
  if (d < CHARGE_RADIUS && !game.blocked(at, chest)) game.damage(chargeDamageAt(d,{self:true}), at, {pierceInvulnerability:true});
}
