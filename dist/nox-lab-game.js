// Laboratoire NOX-1 : la simulation. Une ArenaGame sans vagues ni ennemis, où les mouvements de NOX sont verrouillés puis rendus
// un par un par des épreuves (parcours et règles dans nox-lab-course.js). Même moteur, mêmes armes, même HUD que le jeu.
import {ArenaGame, WEAPONS, starterWeaponIndex} from './game-logic.js';
import {traceTrainingTarget} from './shooting-range.js';
import {shotIntersection} from './world-collision.js';
import {readResearch, noxLoadout} from './research-finds.js';
import {readHideoutProfile} from './hideout-state.js';
import {noxStatus, NOX_STAGES} from './nox-repair.js';
import {LAB_EXAMS, LAB_START, LAB_LINES, readLab, saveLab, freshLab, currentExam, labAbilities, examAtZ, labProgress} from './nox-lab-course.js';

const NO_TERRAIN = Object.freeze({ routes: [], lifts: [], surfaces: () => [], height: () => 0, routeForSurface: () => null });
const SHOOT_EXAM = LAB_EXAMS.find(e => e.id === 'shoot');
const ringOf = exam => exam?.ring || null;
export const labRingReached = (player, ring) => !!ring && Math.hypot(player.x - ring.x, player.z - ring.z) <= ring.r
  && (ring.y == null ? (player.elevation || 0) < .6 : player.grounded && (player.elevation || 0) >= ring.y - .15);

// Équipement de NOX (research-finds.js) : plans de corps, arme et accessoire installés à l'établi de la planque. Le laboratoire est le seul
// endroit qui les lit. L'étape de réparation est la plus avancée des deux héros (chacun a son propre établi).
export function labLoadout(storage) {
  try {
    const stage = ['ghju', 'lylu'].map(h => { const st = noxStatus(readHideoutProfile(h)); return st.repaired ? NOX_STAGES : st.stage; }).reduce((a, b) => Math.max(a, b), 0);
    return noxLoadout(readResearch(storage), stage);
  } catch { return noxLoadout(null, 0); }
}

export class NoxLabGame extends ArenaGame {
  constructor(obstacles = [], random = Math.random, characterId = 'nox', { storage } = {}) {
    super(obstacles, random, NO_TERRAIN, characterId);
    this.mode = 'noxlab'; this.storage = storage;
    this.lab = readLab(storage); this.labStart = this.time;
    this.player.x = LAB_START.x; this.player.z = LAB_START.z; this.player.yaw = LAB_START.yaw;
    // La salle fait 154 m de long : on élargit les limites du monde (200 m par défaut, centrées sur 0).
    this.player.worldBounds = { min: -140, max: 140 };
    const starter = starterWeaponIndex('nox');
    this.loadout = labLoadout(storage);
    this.ownedWeapons = new Set([starter, ...this.loadout.weapons]); this.ammo = WEAPONS.map(w => w.capacity); this.weaponIndex = starter;
    this.targets = SHOOT_EXAM.plates.map((t, i) => ({ id: i + 1, kind: 'fixed-near', born: 0, readyAt: 0, life: Infinity, x: t.x, y: t.y, z: t.z, radius: t.r, range: 0, phase: 0, speed: 1, hit: false, expired: false }));
    this.run = null; this.exam = null; this.abilities = labAbilities(this.lab.learned, null);
    this.reloadedInExam = false; this.examStartedAt = {}; this.prevZ = this.player.z; this.failedAt = -99;
    this.nextWave = -1; this.toSpawn = 0; this.wave = 0; this.state = 'playing';
    this.event('campaign', { title: LAB_LINES.welcome.title, subtitle: LAB_LINES.welcome.subtitle });
  }
  // Les armes portées par plan sont disponibles ici même si le chapitre qui les ouvre en campagne n'est pas lancé (la VOLTIS IEM, par exemple).
  isWeaponAvailable(index) { return this.loadout?.weapons.includes(index) || super.isWeaponAvailable(index); }
  get labProgress() { return labProgress(this.lab.learned); }
  persist() { return saveLab(this.lab, this.storage); }
  // « Effacer la mémoire » : NOX repart de la marche.
  resetMemory() {
    this.lab = freshLab(); this.persist(); this.run = null; this.reloadedInExam = false;
    for (const t of this.targets) { t.hit = false; delete t.hitAt; }
    this.player.x = LAB_START.x; this.player.z = LAB_START.z; this.player.elevation = 0; this.player.verticalSpeed = 0; this.player.yaw = LAB_START.yaw; this.player.grounded = true;
    this.ammo = WEAPONS.map(w => w.capacity); this.reloadRemaining = 0;
    this.event('campaign', { title: 'MÉMOIRE EFFACÉE', subtitle: LAB_LINES.reset, nox: true });
  }
  learn(exam) {
    if (this.lab.learned.includes(exam.id)) return;
    this.lab.learned.push(exam.id);
    const started = this.examStartedAt[exam.id];
    if (Number.isFinite(started)) { const t = this.time - started; if (!(this.lab.best[exam.id] <= t)) this.lab.best[exam.id] = Math.round(t * 100) / 100; }
    this.lab.diploma = this.lab.learned.includes('diploma'); this.lab.attempts = (this.lab.attempts || 0) + 1;
    this.persist(); this.run = null; this.reloadedInExam = false;
    this.event('lab-learned', { id: exam.id, title: exam.title });
    this.event('campaign', { title: exam.title + ' · RETROUVÉ', subtitle: LAB_LINES.learned[exam.id], nox: true });
  }
  fail(exam) {
    this.run = null; this.failedAt = this.time;
    this.event('campaign', { title: exam.title + ' · TROP LENT', subtitle: LAB_LINES.fail[exam.id] || 'On la refait.', nox: true });
  }
  evaluate() {
    const p = this.player, exam = currentExam(this.lab.learned);
    this.exam = exam; if (!exam) return;
    if (!(exam.id in this.examStartedAt) && examAtZ(p.z, this.lab.learned)?.id === exam.id) this.examStartedAt[exam.id] = this.time;
    const inRing = labRingReached(p, ringOf(exam));
    if (exam.limit) {
      const crossed = this.prevZ > exam.start.z && p.z <= exam.start.z && p.z > exam.start.z - 6;
      if (crossed && !this.run) this.run = { id: exam.id, t0: this.time };
      if (this.run && p.z > exam.start.z + 1.5) this.run = null;
      if (this.run && inRing) { if (this.time - this.run.t0 <= exam.limit) this.learn(exam); else this.fail(exam); }
      else if (this.run && this.time - this.run.t0 > exam.limit + .2) this.fail(exam);
    } else if (exam.id === 'shoot') {
      if (this.targets.every(t => t.hit)) this.learn(exam);
    } else if (exam.id === 'reload') {
      if (this.reloadedInExam && this.reloadRemaining <= 0) this.learn(exam);
    } else if (inRing) this.learn(exam);
    this.prevZ = p.z;
  }
  step(dt, input = {}) {
    if (this.state !== 'playing') return;
    const p = this.player, here = examAtZ(p.z, this.lab.learned), ab = labAbilities(this.lab.learned, here?.id || null);
    this.abilities = ab;
    p.worldBounds = { min: -140, max: 140 };
    Object.assign(p, { speedMul: ab.speedMul * (1 + this.loadout.speedMul), maxAirJumps: ab.maxAirJumps, doubleJumpEnabled: ab.double || ab.triple, jumpMul: 1.08 * (1 + this.loadout.jumpMul), slideCooldownMul: .45 * (1 + this.loadout.slideCooldownMul) });
    const inp = { ...input };
    if (!ab.sprint) inp.sprint = false;
    if (!ab.jump) { inp.jump = false; inp.jumpPressed = false; }
    if (!ab.crouch) inp.crouchToggle = false;
    if (!ab.slide) p.slideCooldown = Math.max(p.slideCooldown || 0, .5);
    this.nextWave = -1; this.toSpawn = 0; this.wave = 0;
    super.step(dt, inp);
    this.nextWave = -1; this.toSpawn = 0; this.wave = 0;
    // Les ennemis n'existent pas ici ; un tir de plaque touchée est replié après un instant.
    this.enemies = [];
    p.hp = Math.max(p.hp, 100);
    this.evaluate();
  }
  reload() {
    if (!this.abilities?.reload) return false;
    const done = super.reload();
    if (done && this.loadout.reloadMul) this.reloadRemaining *= 1 + this.loadout.reloadMul;
    if (done && this.exam?.id === 'reload') this.reloadedInExam = true;
    return done;
  }
  throwCharge(origin, direction) { return this.abilities?.shoot ? super.throwCharge(origin, direction) : false; }
  shoot(origin, direction, charge = 1, hand = null) {
    if (!this.abilities?.shoot) return false;
    const before = this.bullets.length, result = super.shoot(origin, direction, charge, hand);
    if (!result || this.weapon.melee) return result;
    const spawned = this.bullets.slice(before), struck = new Set();
    for (const b of spawned) {
      if (b.vz >= -.0001) continue;
      const start = { x: b.x, y: b.y, z: b.z };
      for (const target of this.targets) {
        if (target.hit) continue;
        const hit = traceTrainingTarget(start, { x: b.vx, y: b.vy, z: b.vz }, target, this.time);
        if (!hit) continue;
        if (this.obstacles.some(o => { const t = shotIntersection(start, hit.point, o); return t !== null && t < .999; })) continue;
        target.hit = true; target.hitAt = this.time; struck.add(b.id);
        this.score += hit.points;
        this.event('lab-hit', { id: target.id, x: hit.point.x, y: hit.point.y, z: hit.point.z, bullseye: hit.bullseye, points: hit.points });
        break;
      }
    }
    if (struck.size) this.bullets = this.bullets.filter(b => !struck.has(b.id));
    return result;
  }
  snapshot() {
    const exam = this.exam || currentExam(this.lab.learned);
    return { ...super.snapshot(), mode: 'noxlab', lab: {
      learned: [...this.lab.learned], best: { ...this.lab.best }, diploma: this.lab.diploma, progress: this.labProgress, abilities: { ...this.abilities },
      exam: exam ? { id: exam.id, n: exam.n, title: exam.title, goal: exam.goal, hint: exam.hint, limit: exam.limit || null } : null,
      run: this.run ? { id: this.run.id, elapsed: this.time - this.run.t0 } : null, hits: this.targets.filter(t => t.hit).length, plates: this.targets.length,
      targets: this.targets.map(t => ({ ...t, position: { x: t.x, y: t.y, z: t.z } }))
    } };
  }
}
