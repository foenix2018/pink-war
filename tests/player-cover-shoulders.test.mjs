import test from 'node:test';
import assert from 'node:assert/strict';
import { ArenaGame, moveInArena } from '../dist/game-logic.js';
import { createPlayerCover, findFootprintCover } from '../dist/player-cover.js';
import { canOccupy as caserne } from '../dist/m01bis-world.js';
import { canOccupy as enclave } from '../dist/m02bis-world.js';

const dt = 1 / 60;
const avatar = (x, z) => ({ x, z, elevation: 0, hp: 100, grounded: true });
function settle(cover, player, boxes, input) {
  for (let frame = 0; frame < 60; frame++) cover.step(player, boxes, { dt, ...input });
}
function attach(cover, player, boxes, input) {
  cover.step(player, boxes, { dt, ...input });
  cover.press();
  assert.ok(cover.step(player, boxes, { dt, ...input }));
}
function checkShoulder(cover, expected) {
  const pose = cover.shoulderPose();
  assert.equal(pose.shoulderSide, expected);
  assert.ok(pose.shoulderBlend * expected > .9, JSON.stringify(pose));
  assert.equal(cover.shoulderBlend, pose.shoulderBlend);
}

test('the intended side is in camera coordinates at both ends of a rotated wall', () => {
  for (const yaw of [0, Math.PI / 3, Math.PI]) {
    const wall = { x: 0, z: 0, hx: 2, hz: .24, height: 2.6, collisionYaw: yaw };
    const cover = createPlayerCover(null);
    const at = (u, v) => avatar(Math.cos(yaw) * u + Math.sin(yaw) * v, -Math.sin(yaw) * u + Math.cos(yaw) * v);
    const left = at(-1.77, .875);
    const initial = cover.shoulderPose();
    assert.equal(initial.shoulderSide, 1);
    attach(cover, left, [wall], { yaw });
    settle(cover, left, [wall], { yaw, aim: true });
    checkShoulder(cover, -1);

    // Stay at the wall and release on backward movement.
    settle(cover, left, [wall], { yaw, z: .95 });
    assert.equal(cover.active, false);
    checkShoulder(cover, 1);

    const right = at(1.77, .875);
    attach(cover, right, [wall], { yaw });
    settle(cover, right, [wall], { yaw, aim: true });
    checkShoulder(cover, 1);
    cover.step(right, [wall], { dt, yaw, aim: true, allow: false });
    assert.equal(cover.active, false);
    checkShoulder(cover, 1);
  }
});

test('moving along one cover changes shoulder without a camera snap or a teleport', () => {
  const box = { x: 0, z: 0, hx: 2, hz: .24, height: 2.6 };
  const boxes = [box];
  const player = avatar(1.7, .875);
  const cover = createPlayerCover(null);
  attach(cover, player, boxes, { yaw: 0 });
  for (let frame = 0; frame < 185; frame++) {
    const before = cover.shoulderBlend;
    const px = player.x;
    const slide = cover.step(player, boxes, { dt, yaw: 0, x: -1 });
    assert.ok(slide, 'cover remains attached when moving towards the other corner');
    moveInArena(player, slide.vx * dt, slide.vz * dt, .55, boxes);
    assert.ok(Math.abs(cover.shoulderBlend - before) < .45);
    assert.ok(Math.abs(px - player.x) < .035);
  }
  assert.ok(player.x < -1.65 && player.z >= .79);
  checkShoulder(cover, -1);
});

test('the Caserne and market footprint routes can choose either shoulder', () => {
  const market = (x, z, r) => enclave(x, z, true, r, true, true, true, true, true, true);
  const routes = [
    { clear: caserne, yaw: Math.PI, z: 4.75, xs: [-10.5, -11] },
    { clear: market, yaw: 0, z: 83.8, xs: [-27.4, -25.4] }
  ];
  for (const { clear, yaw, z, xs } of routes) {
    for (const [i, x] of xs.entries()) {
      const player = avatar(x, z);
      const cover = createPlayerCover(null);
      const input = { yaw, clear, radius: .29 };
      assert.ok(findFootprintCover(player, clear, yaw, input.radius));
      attach(cover, player, [], input);
      settle(cover, player, [], { ...input, aim: true });
      checkShoulder(cover, i === 0 ? -1 : 1);
    }
  }
});

test('a left-shoulder aim does not let the muzzle or projectile cross the solid wall', () => {
  const wall = { x: 0, z: 0, hx: 2, hz: .24, height: 2.6, kind: 'wall' };
  const game = new ArenaGame([wall], () => .5);
  game.nextWave = Infinity;
  game.toSpawn = 0;
  Object.assign(game.player, avatar(-1.58, .875));
  const cover = createPlayerCover(null);
  attach(cover, game.player, game.obstacles, { yaw: 0 });
  settle(cover, game.player, game.obstacles, { yaw: 0, aim: true });
  checkShoulder(cover, -1);
  // A deliberately obstructed origin still clips to the safe side before firing.
  assert.equal(game.shoot({ x: -1.86, y: 1.48, z: -.5 }, { x: 0, y: 0, z: -1 }), true);
  assert.ok(game.bullets.every(bullet => bullet.originZ > wall.hz));
  game.step(.05, {});
  assert.equal(game.bullets.length, 0);
  assert.ok(game.drainEvents().some(event => event.type === 'impact' && Math.abs(event.z - wall.hz) < .02));
});
