import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../dist/vendor/three.core.min.js';
import {createBagSwing, createHeavyBag, BAG_SPEC} from '../dist/heavy-bag.js';
import {ShootingRangeGame, RANGE_BAG} from '../dist/shooting-range.js';
import {createShootingRangeArt} from '../dist/shooting-range-art.js';
import {FITNESS_PROGRAMS, BAG_ADDITION, BAG_SITE, extendFitnessLayout} from '../dist/hideout-fitness.js';

const src = n => fs.readFileSync(new URL('../dist/' + n, import.meta.url), 'utf8');

test('le pendule du sac : un coup l\'écarte, l\'amortissement le ramène, l\'angle reste borné', () => {
  const s = createBagSwing();
  assert.equal(s.energy(), 0);
  s.hit(-1, 0, 1.15);
  let peak = 0;
  for (let i = 0; i < 600; i++) { s.step(1 / 60); peak = Math.max(peak, Math.abs(s.state.tx), Math.abs(s.state.tz)); }
  assert.ok(peak > .15, 'le sac part');
  assert.ok(peak <= .62 + 1e-6, 'borné par la limite');
  for (let i = 0; i < 60 * 12; i++) s.step(1 / 60);
  assert.ok(s.energy() < 1e-3, 'le sac se calme');
  for (let i = 0; i < 20; i++) s.hit(1, 0, 9);
  for (let i = 0; i < 120; i++) s.step(1 / 60);
  assert.ok(Math.abs(s.state.tx) <= .62 + 1e-6, 'même spammé, il ne tourne pas autour de la barre');
});

test('le modèle : sac en cuir, portique ou potence, collision pleine hauteur', () => {
  const gantry = createHeavyBag(T, {mount: 'gantry'});
  const wall = createHeavyBag(T, {mount: 'wall', reach: .99});
  for (const b of [gantry, wall]) {
    assert.ok(b.root.children.length >= 3);
    assert.ok(b.obstacles.length >= 1);
    b.setSwing({tx: .3, tz: -.2});
    assert.ok(Math.abs(b.pivot.rotation.z - .3) < 1e-6 && Math.abs(b.pivot.rotation.x - .2) < 1e-6);
    b.dispose();
  }
  assert.ok(BAG_SPEC.length > 1 && BAG_SPEC.radius > .15);
});

test('le stand : le sac est un mannequin de mêlée, le combo le frappe, le sac balance', () => {
  const art = createShootingRangeArt(T, new T.Scene());
  const g = new ShootingRangeGame(art.obstacles, () => .5);
  const dummy = g.meleeDummies[0];
  assert.ok(dummy && dummy.dummy && dummy.x === RANGE_BAG.x && dummy.z === RANGE_BAG.z);
  assert.ok(art.obstacles.some(o => o.id === 'range-heavy-bag'), 'collision du sac');
  Object.assign(g.player, {x: RANGE_BAG.x, z: RANGE_BAG.z + 1.6, yaw: 0, elevation: 0});
  assert.equal(g.meleeInContact({x: 0, z: -1}), true, 'sac à portée, malgré son propre collider');
  assert.ok(g.meleeCombo({x: 0, z: -1}));
  for (let i = 0; i < 25; i++) { g.step(.02, {}); art.update(g); }
  assert.equal(dummy.hits, 1, 'un appui = un coup : rien ne s\'enchaîne tout seul');
  for (const kind of ['punch', 'kick']) {
    // on rappuie une fois le coup précédent récupéré, dans la fenêtre du combo
    while (g.time < g.meleeReadyAt) { g.step(.02, {}); art.update(g); }
    assert.ok(g.meleeCombo({x: 0, z: -1}));
    for (let i = 0; i < 20; i++) { g.step(.02, {}); art.update(g); }
    assert.equal(dummy.lastKind, kind);
  }
  assert.equal(dummy.hits, 3, 'crosse, poing, pied');
  assert.equal(dummy.combo, 3);
  assert.equal(g.enemies.length, 0, 'aucun ennemi n\'est créé');
  art.dispose();
});

test('le stand : un mur plein arrête toujours le coup (le sac ne se frappe pas à travers le décor)', () => {
  const art = createShootingRangeArt(T, new T.Scene());
  const g = new ShootingRangeGame(art.obstacles, () => .5);
  Object.assign(g.player, {x: RANGE_BAG.x, z: RANGE_BAG.z + 1.6, yaw: 0, elevation: 0});
  g.player.z = 12; // très loin du sac
  assert.equal(g.meleeInContact({x: 0, z: -1}), false);
  art.dispose();
});

test('la salle de sport : poste « Sac de frappe », collision, ajout idempotent', () => {
  const p = FITNESS_PROGRAMS.bag;
  assert.ok(p && p.stat === 'strength' && p.label === 'Sac de frappe');
  assert.equal(BAG_ADDITION.id, 'bag');
  assert.ok(BAG_SITE.reach > .5 && BAG_SITE.pivotY > 2);
  const layout = {colliders: [], fitnessEquipment: [], fitnessRuntimeRevision: 1};
  extendFitnessLayout(layout);
  const n = layout.fitnessEquipment.filter(e => e.id === 'bag').length;
  const c = layout.colliders.filter(w => w.kind === 'Gym sac de frappe').length;
  assert.equal(n, 1);
  assert.equal(c, 1);
  extendFitnessLayout(layout);
  assert.equal(layout.fitnessEquipment.filter(e => e.id === 'bag').length, 1, 'pas de doublon');
  assert.equal(layout.colliders.filter(w => w.kind === 'Gym sac de frappe').length, 1);
});

test('câblage : clip boxe, frappe du sac, version de cache', () => {
  assert.match(src('lylu-civil-motion.js'), /bag:\s*'fitnessBag'/);
  assert.match(src('lylu-civil-motion.js'), /fitnessBag/);
  assert.match(src('hideout-fitness-props.js'), /updateBag/);
  assert.match(src('planque.js'), /updateBag/);
  assert.match(src('planque.js'), /'bag'/);
  assert.match(src('planque.html'), /bag-1/);
  assert.match(src('armor-combat.js'), /meleeDummies/);
});
