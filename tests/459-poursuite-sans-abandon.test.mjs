import test from 'node:test';
import assert from 'node:assert/strict';
import {BreachLevel1} from '../dist/breach-level1.js';
import {breachSolids} from '../dist/breach-layout.js';
import {stillClosingOnLastKnown, PURSUIT_GRACE_S} from '../dist/game-logic.js';

// Un ennemi qui a vu le joueur ne l'abandonne pas à l'expiration de sa mémoire quand il est encore en route vers
// l'endroit où il l'a vu : un détour (couloir couvert de La Brèche, 20 m) dure plus longtemps que 8 s.
const scene = (form, ex, ez, px, pz, memory) => {
  const g = new BreachLevel1(breachSolids(), () => .5, 'ghju'); g.reset('ghju'); g.invulnerable = 1e9; g.pendingSpawns = []; g.activePortals = [];
  const e = g.makeEnemy(form, {x: ex, z: ez, y: 0, id: 0, yaw: 0}); e.homeHeight = 0; g.enemies.push(e);
  Object.assign(g.player, {x: px, z: pz, elevation: 0, grounded: true});
  Object.assign(e, {awareness: 'engaged', lastSeenAt: g.time, lastKnownX: px, lastKnownZ: pz, lastKnownHeight: 0, alertedUntil: g.time + memory});
  return {g, e};
};

test('le joueur à couvert dans le couloir bas : l’ennemi fait le détour au lieu de repartir en patrouille', () => {
  const {g, e} = scene('stalker', -5, 13, -11, 13, 3);
  let dmin = Infinity, patrolAt = null;
  for (let t = 0; t < 22; t += 1 / 30) {
    g.nextWave = Infinity; g.toSpawn = 0; g.invulnerable = 1e9; g.step(1 / 30, {});
    dmin = Math.min(dmin, Math.hypot(e.x + 11, e.z - 13));
    if (patrolAt === null && e.awareness === 'patrol') patrolAt = g.time;
  }
  assert.ok(dmin < 4, 'il arrive au point de dernière vue : ' + dmin.toFixed(1) + ' m');
});

test('la règle : en route vers la dernière position vue, jusqu’à la limite de grâce', () => {
  const e = {awareness: 'search', lastSeenAt: 10, lastKnownX: 20, lastKnownZ: 0, x: 0, z: 0};
  assert.equal(stillClosingOnLastKnown(e, 12), true);
  assert.equal(stillClosingOnLastKnown(e, 10 + PURSUIT_GRACE_S + 1), false, 'pas indéfiniment');
  assert.equal(stillClosingOnLastKnown({...e, x: 19, z: 0}, 12), false, 'arrivé sur place');
  assert.equal(stillClosingOnLastKnown({...e, awareness: 'patrol'}, 12), false);
  assert.equal(stillClosingOnLastKnown({...e, boss: true}, 12), false);
  assert.equal(stillClosingOnLastKnown({...e, defense: {x: 0, z: 0}}, 12), false, 'un poste garde son poste');
  assert.equal(stillClosingOnLastKnown({...e, patrolRoute: {}}, 12), false);
  assert.equal(stillClosingOnLastKnown({...e, lastSeenAt: undefined}, 12), false, 'jamais vu : aucune piste');
});
