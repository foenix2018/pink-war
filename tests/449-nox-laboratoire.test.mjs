// Laboratoire NOX-1 : parcours, verrous de mouvements, épreuves, sauvegarde, intégration au jeu (menu, scène, planque).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NoxLabGame} from '../dist/nox-lab-game.js';
import {LAB_EXAMS, LAB_EXAM_IDS, LAB_HALL, LAB_START, LAB_KEY, labObstacles, labAbilities, currentExam, labProgress, readLab} from '../dist/nox-lab-course.js';

const dt = 1 / 60;
const store = learned => { const mem = { v: JSON.stringify({ learned }) }; return { getItem: () => mem.v, setItem: (k, v) => { mem.v = v; }, mem }; };
const make = (learned, z, x = 0) => { const st = store(learned); const g = new NoxLabGame(labObstacles(), () => .5, 'nox', { storage: st }); g.player.z = z; g.player.x = x; g.st = st; return g; };
const learnedIds = g => g.lab.learned.slice();
const src = f => readFileSync(new URL('../dist/' + f, import.meta.url), 'utf8');

test('le parcours compte dix épreuves ordonnées, dans la salle, avec un anneau ou une cible chacune', () => {
  assert.equal(LAB_EXAMS.length, 10);
  assert.deepEqual(LAB_EXAM_IDS, ['walk', 'sprint', 'jump', 'double', 'triple', 'crouch', 'slide', 'shoot', 'reload', 'diploma']);
  LAB_EXAMS.forEach((e, i) => assert.equal(e.n, i + 1));
  for (const e of LAB_EXAMS) { if (e.ring) { assert.ok(e.ring.z <= LAB_HALL.zStart && e.ring.z >= LAB_HALL.zEnd, e.id); assert.ok(Math.abs(e.ring.x) + e.ring.r <= LAB_HALL.x1, e.id); } }
  assert.ok(LAB_START.z < LAB_HALL.zStart && LAB_START.z > LAB_HALL.zEnd);
});

test('les mouvements sont verrouillés au départ et rendus un par un', () => {
  const a0 = labAbilities([], null);
  assert.equal(a0.sprint, false); assert.equal(a0.jump, false); assert.equal(a0.crouch, false); assert.equal(a0.shoot, false);
  assert.ok(a0.speedMul < 1);
  const all = labAbilities(LAB_EXAM_IDS, null);
  assert.ok(all.sprint && all.jump && all.double && all.triple && all.crouch && all.slide && all.shoot && all.reload);
  assert.ok(all.speedMul >= 1.28 - 1e-9); assert.equal(all.maxAirJumps, 2);
  const g = make([], 24); for (let i = 0; i < 120; i++) g.step(dt, { yaw: 0, z: -1, sprint: true, jumpPressed: i === 5 });
  const u = make(['walk', 'sprint'], 24); for (let i = 0; i < 120; i++) u.step(dt, { yaw: 0, z: -1, sprint: true });
  assert.ok(24 - g.player.z < (24 - u.player.z) * .75, 'verrouillé, il ne sprinte pas'); assert.ok(g.player.elevation < .05, 'ni saut au départ');
});

test('marche et sprint se valident à l’anneau ; le sprint se chronomètre', () => {
  const g = make([], 24); let n = 0;
  while (!g.lab.learned.includes('walk') && n++ < 900) g.step(dt, { yaw: 0, z: -1 });
  assert.ok(g.lab.learned.includes('walk'), 'marche apprise'); assert.equal(currentExam(g.lab.learned).id, 'sprint');
  const s = make(['walk'], 5); n = 0;
  while (!s.lab.learned.includes('sprint') && n++ < 900) s.step(dt, { yaw: 0, z: -1, sprint: true });
  assert.ok(s.lab.learned.includes('sprint'), 'sprint appris');
});

test('accroupi : debout, la poutre bloque ; accroupi, on passe ; le double saut ne la contourne pas', () => {
  const g = make(['walk', 'sprint', 'jump', 'double', 'triple'], -56);
  for (let i = 0; i < 400; i++) g.step(dt, { yaw: 0, z: -1 });
  assert.ok(g.player.z > -62.3, 'bloqué devant la poutre à z −62'); assert.ok(!g.lab.learned.includes('crouch'));
  g.step(dt, { yaw: 0, crouchToggle: true }); let n = 0;
  while (!g.lab.learned.includes('crouch') && n++ < 900) g.step(dt, { yaw: 0, z: -1 });
  assert.ok(g.lab.learned.includes('crouch'), 'accroupi passe');
  const h = make(['walk', 'sprint', 'jump', 'double', 'triple'], -58);
  for (let i = 0; i < 200; i++) h.step(dt, { yaw: 0, z: -1, jumpPressed: i === 0 || i === 14 || i === 30 });
  assert.ok(!h.lab.learned.includes('crouch'), 'pas de contournement par saut');
});

test('glissade : tunnel bas, il faut glisser puis ramper', () => {
  const g = make(['walk', 'sprint', 'jump', 'double', 'triple', 'crouch'], -68); let n = 0;
  while (g.player.z > -72.5 && n++ < 400) g.step(dt, { yaw: 0, z: -1, sprint: true });
  let i = 0; while (!g.lab.learned.includes('slide') && i++ < 900) g.step(dt, { yaw: 0, z: -1, sprint: true, crouchToggle: i === 1 });
  assert.ok(g.lab.learned.includes('slide'), 'glissade apprise'); assert.ok(i / 60 < 7, 'dans le temps imparti');
  const w = make(['walk', 'sprint', 'jump', 'double', 'triple', 'crouch'], -68); n = 0;
  while (w.player.z > -72.5 && n++ < 400) w.step(dt, { yaw: 0, z: -1, sprint: true });
  for (i = 0; i < 900; i++) w.step(dt, { yaw: 0, z: -1 });
  assert.ok(!w.lab.learned.includes('slide'), 'debout, le tunnel est infranchissable');
});

test('tir, rechargement et diplôme', () => {
  const g = make(['walk', 'sprint', 'jump', 'double', 'triple', 'crouch', 'slide'], -92); g.step(dt, { yaw: 0 });
  const eye = { x: 0, y: 1.5, z: -92 };
  for (const p of LAB_EXAMS.find(e => e.id === 'shoot').plates) {
    const dx = p.x - eye.x, dy = p.y - eye.y, dz = p.z - eye.z, l = Math.hypot(dx, dy, dz);
    g.shoot(eye, { x: dx / l, y: dy / l, z: dz / l }); for (let i = 0; i < 40; i++) g.step(dt, { yaw: 0 });
  }
  assert.ok(g.lab.learned.includes('shoot'), 'tir appris');
  let m = 0; while (!g.lab.learned.includes('reload') && m++ < 400) { if (m === 2) g.reload(); g.step(dt, { yaw: 0 }); }
  assert.ok(g.lab.learned.includes('reload'), 'recharge apprise');
  g.player.z = -120.5; g.player.x = 0; for (let i = 0; i < 10; i++) g.step(dt, { yaw: 0 });
  assert.ok(g.lab.diploma); assert.deepEqual(labProgress(g.lab.learned), { done: 10, total: 10 });
});

test('la progression est sauvegardée et « effacer la mémoire » repart de zéro', () => {
  const g = make(['walk', 'sprint'], 5); g.persist();
  assert.deepEqual(readLab(g.st).learned, ['walk', 'sprint']);
  g.resetMemory(); assert.deepEqual(readLab(g.st).learned, []); assert.equal(learnedIds(g).length, 0);
  assert.equal(g.player.z, LAB_START.z);
  assert.equal(LAB_KEY, 'pink-wars-noxlab-v1');
});

test('aucun obstacle ne bouche le chemin : la salle reste traversable aux anneaux', () => {
  const walls = labObstacles(); assert.ok(walls.length >= 10);
  for (const e of LAB_EXAMS) if (e.ring && e.ring.y == null) assert.ok(!walls.some(o => o.kind !== 'mur de la salle' && Math.abs(o.x - e.ring.x) < o.hx && Math.abs(o.z - e.ring.z) < o.hz && (o.y || 0) < .5), 'anneau ' + e.id + ' libre');
});

test('intégration : mode noxlab retiré de l’accueil, conservé dans la scène, le jeu et la planque', () => {
  const entry = src('entry.js'), game = src('game.js'), scene = src('scene.js'), planque = src('planque.js'), chars = src('characters.js'), html = src('index.html');
  assert.match(entry, /'noxlab'\]\.includes\(requestedMode\)/); assert.match(entry, /mode==='noxlab'\)character='nox'/);
  assert.doesNotMatch(html, /id="noxlab-open"/); assert.match(html, /id="pause-lab-reset"/);
  assert.match(game, /new NoxLabGame\(world\.obstacles/); assert.match(game, /world\.setLabActive\(selectedMode==='noxlab'\)/); assert.match(game, /noxLabHud\(/);
  assert.match(scene, /function setLabActive/); assert.match(scene, /createNoxLabArt\(/); assert.match(scene, /setRangeActive\(labActive\)/);
  assert.match(planque, /enterNoxLab/); assert.match(planque, /mode:'noxlab'/); assert.match(chars, /mode=noxlab/);
});
