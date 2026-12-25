import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ArenaGame} from '../dist/game-logic.js';
import {meleeCombo, updateMelee, markHeroShown, meleeBlow} from '../dist/armor-combat.js';
import {meleeCameraYaw, focusMelee, MELEE_CAMERA} from '../dist/melee-camera.js';
import {COMBO_CHAINS, comboFrame} from '../dist/hero-combo-pose.js';
import {HERO_COMBO_MOTION as M} from '../dist/hero-combo-motion-data.js';

const DT = 1 / 60, foe = (id, x, z) => ({id, form: 'synth', x, z, hp: 1000, maxHp: 1000, radius: .5, elevation: 0, aimHeight: 1.15, yaw: 0});
const cap = (g, e) => Math.atan2(-(e.x - g.player.x), -(e.z - g.player.z)), ecart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
function arena(foes) {
  const g = new ArenaGame([], () => .5); g.start?.(); g.state = 'playing'; g.enemies = foes; g.turrets = [];
  Object.assign(g.player, {x: 0, z: 0, yaw: 0, elevation: 0, grounded: true}); g.playerVelocity = {x: 0, y: 0, z: 0}; updateMelee(g); return g;
}
const suit = (g, yaw, s, geste = 0) => { let max = 0; for (let i = 0; i < Math.round(s * 60); i++) { g.time += DT; const avant = yaw + geste * DT; yaw = meleeCameraYaw(g, avant, DT); max = Math.max(max, ecart(yaw, avant) / DT); } return {yaw, max}; };

test('deux enchaînements de six coups différents, joués à tour de rôle', () => {
  assert.equal(COMBO_CHAINS.length, 2);
  for (const c of COMBO_CHAINS) { assert.equal(c.length, 6); assert.equal(new Set(c.map(m => m.clip + (m.mirror ? '*' : ''))).size, 6); for (const m of c) assert.ok(M.clips[m.clip], m.clip); }
  const g = arena([foe(1, 0, -1.6)]); markHeroShown(g.player); const vus = [];
  for (let k = 0; k < 2; k++) { g.time += 3; meleeCombo(g, {x: 0, z: -1}); g.time += .1; vus.push(meleeBlow(g).chain % 2); updateMelee(g); }
  assert.notEqual(vus[0], vus[1]);
  for (let chain = 0; chain < 2; chain++) for (let s = 0; s < 6; s++) assert.equal(comboFrame(s, .3, .15, chain).w, 1);
});

test('la caméra se tourne vers l’ennemi frappé, vite mais sans à-coup, et ne le dépasse pas', () => {
  for (const [x, z] of [[2, -1], [-2, 1], [.3, 2.2]]) {
    const e = foe(1, x, z), g = arena([e]); focusMelee(g, e); const {yaw, max} = suit(g, 0, .88);
    assert.ok(ecart(yaw, cap(g, e)) <= MELEE_CAMERA.marge + .06, `écart ${ecart(yaw, cap(g, e))}`); assert.ok(max <= MELEE_CAMERA.vitesse + 1e-6);
  }
  const e = foe(1, .05, -2), g = arena([e]); focusMelee(g, e); assert.equal(suit(g, 0, .5).yaw, 0, 'déjà en face : la vue ne tremble pas');
});

test('le vrai coup désigne la cible, et la vue la suit quand elle recule', () => {
  const e = foe(1, 1.2, -1.2), g = arena([e]); markHeroShown(g.player); meleeCombo(g, {x: 0, z: -1}); assert.equal(g.meleeFocus.target, e);
  let yaw = suit(g, 0, .3).yaw; e.x += 1; meleeCombo(g, {x: 0, z: -1}); focusMelee(g, e); yaw = suit(g, yaw, .8).yaw; assert.ok(ecart(yaw, cap(g, e)) < .14);
});

test('le joueur garde la main ; rien hors combat, en VR, ni une fois l’ennemi tombé', () => {
  const e = foe(1, 2, 0), g = arena([e]); focusMelee(g, e); suit(g, 0, .1); const m = suit(g, 0, .3, 2); assert.ok(Math.abs(m.yaw - .6) < .05, 'le regard donné est respecté');
  const v = arena([e]); v.xrInput = {}; focusMelee(v, e); assert.equal(suit(v, 0, .5).yaw, 0);
  assert.equal(suit(arena([e]), .4, .5).yaw, .4);
  const k = arena([e]); focusMelee(k, e); e.hp = 0; suit(k, 0, .6); assert.equal(k.meleeFocus, null);
  const t = arena([foe(1, 2, 0)]); focusMelee(t, t.enemies[0]); suit(t, 0, 1.1); assert.equal(t.meleeFocus, null, 'fin du suivi après le dernier coup');
});

test('tous les niveaux où l’on frappe suivent l’ennemi', () => {
  const dir = new URL('../dist/', import.meta.url), lit = f => fs.readFileSync(new URL(f, dir), 'utf8');
  for (const f of ['game', 'couronne-helix', 'ligne9', 'ile-play', 'm01-creuset-play', 'm01bis-play', 'm02bis-play', 'planque', ...[3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21].map(n => 'niveau' + n)])
    assert.match(lit(f + '.js'), /=meleeCameraYaw\(/, f);
});

test('la page du chapitre 20, qui embarque ses modules, suit aussi l’ennemi', () => {
  const h = fs.readFileSync(new URL('../dist/niveau20.html', import.meta.url), 'utf8'), m = JSON.parse(gunzipSync(Buffer.from(JSON.parse(h.match(/id="pw-modules">(.*?)<\/script>/s)[1]).__gzip__, 'base64')));
  assert.match(m['v32-campaign-entry.mjs'], /yaw=meleeCameraYaw\(game,yaw,dt\)/); assert.ok(m['melee-camera.js']);
});

test('à la planque, le corps civil joue le même combo que la tenue', () => {
  const lit = f => fs.readFileSync(new URL('../dist/' + f, import.meta.url), 'utf8');
  assert.match(lit('planque.js'), /civil\.update\(clock,dt,\{combo:[^}]*comboWeight/); assert.match(lit('lylu-civil-hideout.js'), /applyArmure/); assert.match(lit('rlh-firefighter.js'), /api\.comboWeight=combo\.poser/);
});
