import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {meleeCombo, updateMelee, markHeroShown, heroShown, MELEE_LUNGE, MELEE_COMBO, MELEE_COMBO_MAX} from '../dist/armor-combat.js';
import {COMBO_MOVES, comboFrame} from '../dist/hero-combo-pose.js';
import {HERO_COMBO_MOTION as M} from '../dist/hero-combo-motion-data.js';
import {FITNESS_PROGRAMS, BAG_SITE} from '../dist/hideout-fitness.js';
import {apartmentPoint} from '../dist/aegis-apartment-v3.js';

const foe = (id, x, z) => ({id, form: 'synth', x, z, hp: 1000, maxHp: 1000, radius: .5, elevation: 0, aimHeight: 1.15, yaw: 0});
function arena(foes, obstacles = []) {
  const g = new ArenaGame(obstacles, () => .5); g.start?.(); g.state = 'playing'; g.meleeDelay = .19; g.enemies = foes; g.turrets = [];
  Object.assign(g.player, {x: 0, z: 0, yaw: 0, elevation: 0, grounded: true}); g.playerVelocity = {x: 0, y: 0, z: 0}; g.hits = [];
  const ev = g.event.bind(g); g.event = (t, d) => { if (t === 'melee') g.hits.push(d); return ev(t, d); };
  updateMelee(g); return g;
}
const run = (g, s, third = true) => { for (let i = 0; i < s * 60; i++) { g.time += 1 / 60; if (third) markHeroShown(g.player); updateMelee(g); } };

test('six mouvements différents deux à deux, en corps entier, alternés droite et gauche', () => {
  assert.equal(COMBO_MOVES.length, MELEE_COMBO_MAX);
  assert.equal(new Set(COMBO_MOVES.map(m => m.clip + (m.mirror ? '*' : ''))).size, 6, 'aucun coup répété');
  for (const m of COMBO_MOVES) { const c = M.clips[m.clip]; assert.ok(c.impact > 3 && c.impact < c.frames - 4); assert.ok(c.bones.Hips && c.bones.LeftUpLeg && c.bones.RightArm, m.clip); assert.equal(c.hips.length, c.frames * 3); }
});

test('la pose est pleine à l’impact et le coup suivant part avant tout retour en garde', () => {
  for (let step = 0; step < 6; step++) {
    const spec = MELEE_COMBO[step % 3], hit = comboFrame(step, spec.delay, spec.delay);
    assert.equal(Math.round(hit.frame), M.clips[COMBO_MOVES[step].clip].impact); assert.equal(hit.w, 1);
    assert.equal(comboFrame(step, spec.next, spec.delay).w, 1, 'toujours dans le mouvement quand le suivant peut partir');
    assert.ok(comboFrame(step, 1.2, spec.delay).w === 0);
  }
});

test('vu de l’extérieur : le héros bondit au sol jusqu’à l’ennemi, sans dépasser la portée ni traverser un mur', () => {
  const far = arena([foe(1, 0, -3.8)]); markHeroShown(far.player); assert.ok(heroShown(far.player));
  meleeCombo(far, {x: 0, z: -1}); run(far, .4);
  assert.ok(far.hits[0].hit && far.player.z < -1.8, 'bond : z ' + far.player.z); assert.equal(far.player.elevation, 0);
  const out = arena([foe(1, 0, -(MELEE_LUNGE + 1.2))]); markHeroShown(out.player); meleeCombo(out, {x: 0, z: -1}); run(out, .4); assert.equal(out.hits[0].hit, false);
  const wall = arena([foe(1, 0, -3.8)], [{x: 0, z: -2, hx: 3, hz: .1, y: 0, height: 1}]); markHeroShown(wall.player); meleeCombo(wall, {x: 0, z: -1}); run(wall, .4);
  assert.equal(wall.hits[0].hit, false); assert.equal(wall.player.z, 0, 'un muret arrête le bond');
});

test('le stick choisit l’ennemi ; dans l’enchaînement le coup va chercher le plus proche tout autour', () => {
  const g = arena([foe(1, 0, -3), foe(2, 3, 0)]); markHeroShown(g.player); g.playerVelocity = {x: 4, y: 0, z: 0};
  meleeCombo(g, {x: 0, z: -1}); run(g, .45); assert.equal(g.hits[0].id, 2, 'stick à droite');
  const k = arena([foe(1, 0, -1.6), foe(2, 0, 2.4)]); markHeroShown(k.player); meleeCombo(k, {x: 0, z: -1}); run(k, .45); assert.equal(k.hits[0].id, 1);
  k.enemies = k.enemies.filter(e => e.id === 2); meleeCombo(k, {x: 0, z: -1}); run(k, .4); assert.equal(k.hits[1].id, 2, 'derrière lui');
});

test('à la première personne rien ne tire le joueur de côté', () => {
  const g = arena([foe(1, 3, 0)]); assert.equal(heroShown(g.player), false); meleeCombo(g, {x: 0, z: -1}); run(g, .4, false); assert.equal(g.hits[0].hit, false); assert.equal(g.player.x, 0);
});

test('un appui = un coup, six au plus', () => {
  const g = arena([foe(1, 0, -1.6)]); let n = 0; const ev = g.event.bind(g); g.event = (t, d) => { if (t === 'melee-start') n++; return ev(t, d); };
  markHeroShown(g.player); meleeCombo(g, {x: 0, z: -1}); run(g, 2); assert.equal(n, 1);
});

test('salle de sport : le sac pend loin des murs et des appareils, l’élève face à lui', () => {
  const b = apartmentPoint('gym', BAG_SITE), a = apartmentPoint('gym', FITNESS_PROGRAMS.bag.anchor);
  assert.ok(b.x - -10.75 > 3 && -4.55 - b.x > 2 && b.z - 4.45 > 3 && 11.45 - b.z > 3);
  assert.ok(Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 1) < .02);
  for (const id of ['treadmill', 'mat', 'rower', 'squat']) { const p = apartmentPoint('gym', FITNESS_PROGRAMS[id].anchor); assert.ok(Math.hypot(p.x - b.x, p.z - b.z) > 1.4, id); }
});

test('le sac n’existe qu’au stand et à la salle de sport', () => {
  const dir = new URL('../dist/', import.meta.url);
  const users = fs.readdirSync(dir).filter(f => f.endsWith('.js') && /createHeavyBag\(/.test(fs.readFileSync(new URL(f, dir), 'utf8'))).sort();
  assert.deepEqual(users, ['heavy-bag.js', 'hideout-fitness-props.js', 'shooting-range-art.js']);
});
