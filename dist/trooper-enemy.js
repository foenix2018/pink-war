import * as T from './vendor/three.webgpu.min.js';
import {createHumanActor, loadHumanBody, loadHumanClips, HUMAN_ORDRE, HUMAN_STRIKES} from './human-actor.js?v=melee-1';
import {makeJanusEquipment} from './m08-guard-equipment.js';

// Soldat ORDRE humain de l'arène : corps Rocketbox gris foncé, mouvements Mixamo, fusil ajusté aux mains.
// Le jeu (game-logic.js) décide de tout (déplacement, tir, vie) ; cet adaptateur ne fait que traduire l'état d'un ennemi
// `form === 'trooper'` en intentions pour l'acteur humain.
let equipment = null;
export const TROOPER_BODIES = Object.freeze(HUMAN_ORDRE.filter(id => id !== 'ordre_off'));
export function preloadTroopers() {
 return Promise.all([loadHumanClips(), ...TROOPER_BODIES.map(loadHumanBody)]).then(() => true, () => false);
}
const remove = (a, set) => { for (const x of set) if (x === a) { set.delete(x); return; } };
const live = new Set();
export function trooperStats() { return {live: live.size}; }

// Achevé d'un coup de poing ou de pied : il part à la renverse (variante 3) au lieu de jouer une chute par balle.
const fallVariant = e => e?.struck && e.struck.at >= (e.hitAt ?? -99) - .01 ? 3 : null;
export function createTrooperEnemy(id = 1) {
 const root = new T.Group(); root.name = 'Soldat ORDRE'; root.userData.form = 'trooper'; root.userData.human = true;
 const state = {actor: null, last: null, lastShot: -99, lastHit: -99, lastReload: -99, lastMelee: -99, meleeCount: 0, prev: null, hp: null, dead: false, loading: true};
 root.userData.state = state;
 const bodyId = TROOPER_BODIES[Math.abs(id) % TROOPER_BODIES.length];
 Promise.all([loadHumanBody(bodyId), loadHumanClips()]).then(([body, clips]) => {
  if (state.dead && !root.parent) return;
  equipment ||= makeJanusEquipment(T);
  const actor = createHumanActor(bodyId, body, clips, {seed: id * 7 + 3});
  actor.fitWeapon(equipment.carbine()); actor.setIntent({armed: true});
  root.add(actor.root); state.actor = actor; state.loading = false; live.add(actor);
  if (state.dead) actor.die(id % 3);
 }).catch(() => { state.loading = false; });
 root.userData.animate = (time, phase, healthy, e) => {
  state.entity = e;
  const a = state.actor; if (!a) return;
  const dt = state.last === null ? 0.016 : Math.min(0.1, Math.max(0.001, time - state.last)); state.last = time;
  const prev = state.prev || (state.prev = {x: root.position.x, z: root.position.z});
  const vx = (root.position.x - prev.x) / dt, vz = (root.position.z - prev.z) / dt; prev.x = root.position.x; prev.z = root.position.z;
  const speed = Math.hypot(vx, vz);
  if (e.struck && e.struck !== state.struck) { state.struck = e.struck; state.lastHit = Math.max(state.lastHit, e.hitAt ?? -99); a.struck(e.struck); }
  else if (e.hitAt !== undefined && e.hitAt > state.lastHit) { state.lastHit = e.hitAt; a.hit(e.hitZone === 'head'); }
  if (e.lastShotAt !== undefined && e.lastShotAt > state.lastShot) { state.lastShot = e.lastShotAt; a.fire(); }
  if(e.reloadAt!==undefined&&e.reloadAt>state.lastReload){state.lastReload=e.reloadAt;a.reload();}
  // Contact : le soldat frappe (poing, croisé, coup de pied, crochet en alternance) et le coup porte quand l'armement se termine.
  const intent = e.meleeIntent;
  if (intent && intent.start > state.lastMelee) {
   state.lastMelee = intent.start;
   const kinds = Object.keys(HUMAN_STRIKES); a.strike(kinds[(Math.abs(id) + state.meleeCount++) % kinds.length], Math.max(0.2, intent.until - intent.start));
  }
  const engaged = e.awareness === 'engaged' || e.awareness === 'alert';
  a.setIntent({vx: Math.min(speed, 6) * (vx / (speed || 1)), vz: Math.min(speed, 6) * (vz / (speed || 1)), aiming: engaged && speed < 2.2,
   crouch: (e.coverCrouch || 0) > .5, armed: true, aimPitch: e.aimPitch || 0});
  a.update(dt);
 };
 root.userData.die = () => {
  state.dead = true;
  if (state.actor) state.actor.die(fallVariant(state.entity) ?? Math.floor(Math.random() * 3));
 };
 root.userData.update = dt => { if (state.dead && state.actor) state.actor.update(dt); };
 root.userData.dispose = () => { const a = state.actor; if (a) { remove(a, live); a.dispose(); } root.removeFromParent(); };
 return root;
}
