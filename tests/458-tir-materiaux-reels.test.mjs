import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {isOpenFrameRail, withOpenFrameShots} from '../dist/open-frame-shots.js';
import {segmentBox, shotIntersection} from '../dist/world-collision.js';

// Un tir ne s'arrête que sur de la vraie matière : les barreaux d'une rambarde, pas le « mur » invisible
// que dessinait sa boîte de marche. Et une balle n'est plus retirée à ±99 m dans un niveau sans bornes.
const rail = (extra = {}) => ({kind: 'garde-corps', x: 0, z: 10, y: 0, hx: 6, hz: .1, height: 1.12, surface: 'metal', openFrame: true, ...extra});
const shot = (z0, z1, y, x = .6) => [{x, y, z: z0}, {x, y, z: z1}];

test('rambarde ouverte : la balle passe entre les lisses, bute sur une lisse ou un poteau', () => {
  const g = new ArenaGame([rail()], () => .5, null);
  const o = g.obstacles[0];
  assert.ok(o.openFrameShots && o.shotParts.length > 6, 'les vraies pièces remplacent la boîte pour le tir');
  // x = .6 tombe entre deux poteaux ; y = .35 est entre la plinthe et la lisse basse, y = .85 entre les deux lisses.
  for (const y of [.33, .85]) assert.equal(shotIntersection(...shot(6, 14, y), o), null, 'entre les barreaux : libre à y=' + y);
  // Sur la lisse haute et sur la lisse basse : arrêté.
  assert.notEqual(shotIntersection(...shot(6, 14, 1.07), o), null, 'lisse haute');
  assert.notEqual(shotIntersection(...shot(6, 14, .58), o), null, 'lisse basse');
  // Contre un poteau : arrêté.
  const posts = o.shotParts.filter(p => p.height > .9);
  assert.ok(posts.length >= 3, 'des poteaux');
  assert.notEqual(shotIntersection(...shot(6, 14, .6, posts[1].x), o), null, 'poteau');
  // Par-dessus (au-dessus de la hauteur de la rambarde) : libre.
  assert.equal(shotIntersection(...shot(6, 14, 1.4), o), null, 'au-dessus');
  assert.equal(g.blockedByShot({x: .6, y: .85, z: 6}, {x: .6, y: .85, z: 14}), false, 'vue et tir : libre entre les barreaux');
});

test('la boîte de marche reste pleine : on ne traverse pas la rambarde à pied', () => {
  const g = new ArenaGame([rail()], () => .5, null);
  assert.notEqual(segmentBox({x: .6, y: .85, z: 6}, {x: .6, y: .85, z: 14}, g.obstacles[0]), null);
});

test('seules les vraies rambardes ouvertes sont touchées', () => {
  assert.equal(isOpenFrameRail(rail()), true);
  assert.equal(isOpenFrameRail(rail({kind: 'wall'})), false, 'un mur reste un mur');
  assert.equal(isOpenFrameRail(rail({surface: 'glass'})), false, 'un garde-corps vitré arrête le tir');
  assert.equal(isOpenFrameRail(rail({height: 2.4})), false, 'une grille haute n’est pas une rambarde');
  assert.equal(isOpenFrameRail(rail({slope: .4})), false, 'rambarde d’escalier : inchangée');
  assert.equal(isOpenFrameRail(rail({ballistic: false})), false);
  assert.equal(isOpenFrameRail(rail({shotParts: [{x: 0, z: 0, y: 0, hx: .1, hz: .1, height: 1}]})), false, 'déjà détaillée par le niveau');
  const w = {kind: 'wall', x: 0, z: 0, hx: 3, hz: .2, y: 0, height: 3, surface: 'concrete'};
  assert.equal(withOpenFrameShots(w), w);
});

test('sans marquage openFrame, un rail dessiné plein reste plein (La Brèche, niveau 8)', () => {
  const g = new ArenaGame([rail({openFrame: undefined, kind: 'rail', hx: .06, hz: 13})], () => .5, null);
  assert.equal(g.obstacles[0].shotParts, undefined);
  assert.notEqual(g.blockedByShot({x: -2, y: .85, z: 13}, {x: 2, y: .85, z: 13}), false);
});

test('replaceObstacles applique la même règle', () => {
  const g = new ArenaGame([], () => .5, null);
  const wall = {kind: 'wall', x: 20, z: 0, hx: 3, hz: .2, y: 0, height: 3, surface: 'concrete'};
  g.replaceObstacles([rail(), wall]);
  assert.ok(g.obstacles[0].openFrameShots);
  assert.equal(g.obstacles[1], wall);
  assert.equal(g.blockedByShot({x: .6, y: .85, z: 6}, {x: .6, y: .85, z: 14}), false);
});

test('une balle n’est plus retirée à ±99 m dans un niveau sans bornes déclarées', () => {
  const g = new ArenaGame([], () => .5, null);
  g.reset('ghju');
  g.wave = 6; g.nextWave = Infinity; g.toSpawn = 0; g.invulnerable = 1e9;
  g.bullets.push({id: 9001, x: 95, y: 1.4, z: 0, vx: 60, vy: 0, vz: 0, life: 4, damage: 1, weapon: 'test', originX: 95, originY: 1.4, originZ: 0, power: 1});
  for (let i = 0; i < 30; i++) g.step(1 / 30, {});
  const b = g.bullets.find(o => o.id === 9001);
  assert.ok(b && b.x > 110, 'la balle continue au-delà de 99 m : x=' + b?.x);
});
