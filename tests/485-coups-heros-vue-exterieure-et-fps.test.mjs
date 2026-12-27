import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {HERO_MELEE_MOTION} from '../dist/hero-melee-motion-data.js';
import {heroMeleeSample, HERO_BLOWS, heroBlowWindow} from '../dist/hero-melee-pose.js';
import {createMeleeLimbFX} from '../dist/melee-limb-fx.js';
import {blowTime} from '../dist/armor-feedback.js';

const src = n => fs.readFileSync(new URL('../dist/' + n, import.meta.url), 'utf8');

test('les mouvements du héros : trois clips, os du haut du corps et de la jambe, quaternions unitaires', () => {
  const clips = HERO_MELEE_MOTION.clips;
  assert.deepEqual(Object.keys(clips).sort(), ['kick', 'punch_a', 'punch_cross']);
  assert.equal(HERO_MELEE_MOTION.fps, 30);
  for (const [name, c] of Object.entries(clips)) {
    assert.ok(c.frames >= 20 && Math.abs(c.duration - c.frames / 30) < .08, name + ' : durée');
    for (const [bone, track] of Object.entries(c.bones)) {
      assert.equal(track.length, c.frames * 4, name + '/' + bone);
      for (let i = 0; i < c.frames; i++) {
        const l = Math.hypot(track[i * 4], track[i * 4 + 1], track[i * 4 + 2], track[i * 4 + 3]);
        assert.ok(Math.abs(l - 1) < 2e-3, name + '/' + bone + ' : quaternion non unitaire');
      }
    }
  }
  for (const b of ['RightUpLeg', 'RightLeg', 'RightFoot']) assert.ok(clips.kick.bones[b], 'coup de pied : ' + b);
  for (const n of ['punch_cross', 'punch_a']) for (const b of ['LeftArm', 'LeftForeArm', 'LeftHand']) assert.ok(clips[n].bones[b], n + ' : ' + b);
  for (const n of ['punch_cross', 'punch_a']) assert.equal(clips[n].bones.RightArm, undefined, 'la main de l\'arme n\'est pas touchée');
});

test('les durées des coups suivent celles du moteur et le poids retombe à zéro', () => {
  for (const kind of ['kick', 'punch', 'butt']) assert.equal(HERO_BLOWS[kind].total, blowTime(kind), kind + ' : durée');
  for (const kind of ['kick', 'punch']) {
    const total = HERO_BLOWS[kind].total;
    assert.equal(heroMeleeSample(kind, 0, 0), null);
    assert.equal(heroMeleeSample(kind, total + .01, 0), null);
    let best = 0;
    for (let t = .01; t < total; t += .01) { const s = heroMeleeSample(kind, t, 0); assert.ok(s.w >= 0 && s.w <= 1); best = Math.max(best, s.w); }
    assert.ok(best > .95, kind + ' : pleine pose atteinte');
    assert.ok(heroMeleeSample(kind, total - .005, 0).w < .1, kind + ' : retour à la garde');
    const win = heroBlowWindow(kind, 0);
    assert.ok(win.a < win.impact && win.impact < win.b, kind + ' : fenêtre');
  }
  // le poing alterne entre les deux mouvements, la crosse ne bouge que le buste
  assert.notEqual(heroMeleeSample('punch', .13, 0).clip, heroMeleeSample('punch', .13, 1).clip);
  assert.equal(heroMeleeSample('butt', .1, 0).pos, null);
});

test('le pied est tendu vers l\'avant à l\'impact et le poing aussi', () => {
  const k = heroMeleeSample('kick', .17, 0), p = heroMeleeSample('punch', .13, 0);
  assert.ok(-k.pos[2] > .5, 'pied devant le bassin : ' + k.pos);
  assert.ok(-p.pos[2] > .4, 'poing devant le bassin : ' + p.pos);
});

test('le moteur publie le coup et le héros le joue (branchements)', () => {
  assert.match(src('armor-combat.js'), /game\.meleeCount = \(game\.meleeCount \|\| 0\) \+ 1/);
  const g = src('game.js');
  assert.match(g, /function meleeBlowFlight\(g\)/);
  assert.match(g, /melee:meleeBlowFlight\(game\)/);
  const r = src('rlh-firefighter.js');
  assert.match(r, /heroMeleeSample\(flight\.melee\.kind,flight\.melee\.t,flight\.melee\.variant\)/);
  assert.match(r, /applyBlow\(blow\)/);
  assert.match(r, /punching=!!blow&&blow\.kind==='punch'&&blow\.w>\.25/);
  assert.match(r, /supported=\(\)=>!arcArm&&!punching/, 'la main d\'appui est libérée pendant le poing');
  assert.match(src('soldier.js'), /rlh-firefighter\.js\?v=melee-hero-1/);
  assert.match(src('entry.js'), /melee-hero-1/);
});

test('première personne : le poing et la botte entrent dans le champ pendant le coup, et seulement alors', () => {
  const camera = new T.PerspectiveCamera(70, 16 / 9, .03, 60), scene = new T.Scene(); scene.add(camera);
  const fx = createMeleeLimbFX(T, {camera, renderer: {xr: {isPresenting: false}}, getModel: () => ({root: {visible: false}}), getWeapon: () => null});
  const game = {state: 'playing',time: 0, meleeAt: 0, meleeKind: null, meleeCount: 0, player: {hp: 100}, weapon: {}};
  const run = (kind, t, count = 0) => { game.meleeKind = kind; game.meleeCount = count; game.time = t; fx.update(game, .016); return fx.stats(); };
  const idle=run(null,.1);assert.deepEqual({visible:idle.visible,kind:idle.kind,fist:idle.fist,boot:idle.boot},{visible:false,kind:null,fist:false,boot:false});assert.equal(idle.trail.visible,false);assert.equal(idle.trail.samples,0);
  assert.equal(run('kick', .17).boot, true);
  assert.equal(run('kick', .17).fist, false);
  assert.equal(run('punch', .13).fist, true);
  assert.equal(run('punch', .13, 1).fist, true);
  assert.equal(run('punch', .13).boot, false);
  assert.equal(run('butt', .1).visible, false, 'la crosse ne montre ni poing ni botte');
  assert.equal(run('kick', .6).visible, false, 'après le coup tout est rangé');
  assert.equal(run('kick', .01).visible, false, 'le coup vient de partir : la jambe n\'est pas encore levée');
  game.player.hp = 0; assert.equal(run('kick', .17).visible, false, 'mort : rien');
  game.player.hp = 100;
  // en troisième personne (héros visible) ou en casque, la couche reste muette
  const third = createMeleeLimbFX(T, {camera, renderer: {xr: {isPresenting: false}}, getModel: () => ({root: {visible: true}}), getWeapon: () => null});
  game.meleeKind = 'kick'; game.time = .17; third.update(game, .016); assert.equal(third.stats().visible, false);
  const xr = createMeleeLimbFX(T, {camera, renderer: {xr: {isPresenting: true}}, getModel: () => ({root: {visible: false}}), getWeapon: () => null});
  xr.update(game, .016); assert.equal(xr.stats().visible, false);
  fx.dispose(); third.dispose(); xr.dispose();
});

test('la couche des coups est branchée sur le retour d\'armure de tous les niveaux', () => {
  const a = src('armor-feedback.js');
  assert.match(a, /import \{createMeleeLimbFX,createWorldStrikeFX\} from '\.\/melee-limb-fx\.js\?v=3-flow'/);
  assert.match(a, /limbs\?\.update\(game,dt\)/);
  assert.match(a, /limbs\?\.dispose\(\)/);
  const levels = fs.readdirSync(new URL('../dist/', import.meta.url)).filter(f => /^(niveau\d+|game|ligne9|couronne-helix)\.js$/.test(f));
  assert.ok(levels.length >= 20);
  for (const f of levels) assert.match(src(f), /from '\.\/armor-feedback\.js/, f + ' utilise armor-feedback');
});
