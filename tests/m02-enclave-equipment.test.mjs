import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createFPSChapter} from '../dist/fps-environments.js';
import {createM02EnclaveEquipment} from '../dist/m02-enclave-equipment.js';
import {extensionObstacles, INTERACTIONS} from '../dist/m02-extension-layout.js';

const materials = Object.fromEntries(
  'dark helixBlack plate paintedMetal steel helixWhite green black filterPaint white helixRed sheet paper rust amber'
    .split(' ').map(key => [key, new T.MeshStandardMaterial()]),
);

function install(obstacle, low) {
  const root = new T.Group();
  const equipment = createM02EnclaveEquipment(T, root, {M:materials, low, sign() {}, signTex() {}});
  assert.ok(equipment.dress(obstacle));
  equipment.finish();
  return {root, equipment};
}

test('M02 dock command is supported inside the existing collider and reachable from the aisle', () => {
  const collider = extensionObstacles().find(o => o.kind === 'control-post');
  const interaction = INTERACTIONS.find(it => it.id === 'commande-quai');
  const {root, equipment} = install(collider, true);
  const envelope = new T.Box3().setFromObject(root, true);
  assert.ok(envelope.min.y >= 0);
  assert.ok(envelope.max.y <= collider.height + .025);
  assert.ok(envelope.min.x >= collider.x - collider.hx && envelope.max.x <= collider.x + collider.hx);
  assert.ok(envelope.min.z >= collider.z - collider.hz && envelope.max.z <= collider.z + collider.hz);
  assert.ok(interaction.x < envelope.min.x && envelope.min.x - interaction.x < interaction.radius);
  const control = equipment.dockControl;
  assert.equal(control.root.userData.controlId, interaction.id);
  assert.equal(control.root.userData.controlState, 'locked');
  control.setState(false, {available:true});
  assert.equal(control.root.userData.controlState, 'ready');
  control.setState(true, {available:false});
  assert.equal(control.root.userData.controlState, 'done');
});

test('M02 compact scene keeps the same authored equipment with fewer triangles', () => {
  const expected = new Set(['filters','treatmentTables','batteryBanks','containers','dockConsoles']);
  const colliders = extensionObstacles().filter(o =>
    o.interiorZone === 'dispensaire' || ['tank','batteries','container','control-post'].includes(o.kind));
  assert.equal(colliders.length, expected.size);
  for (const obstacle of colliders) {
    const normal = install(obstacle, false).equipment.stats;
    const compact = install(obstacle, true).equipment.stats;
    const key = [...expected].find(key => compact[key] === 1);
    assert.ok(key);
    expected.delete(key);
    assert.ok(compact.triangles < normal.triangles);
  }
});

test('M02 wall fittings attach to the dock wall instead of the cargo container', () => {
  const dock = {id:'quai', x1:0, x2:14, z1:0, z2:12, ceiling:10};
  const cargo = {kind:'container', extension:true, x:7, z:6, y:0, hx:1.4, hz:2.4, height:2.8};
  const wall = {kind:'wall', extension:true, x:0, z:6, y:0, hx:.15, hz:6, height:10};
  for (const [obstacles, count] of [[[cargo],0], [[cargo,wall],1]]) {
    const art = createFPSChapter(T,new T.Scene(),{chapter:'m02',areas:[dock],obstacles,low:true});
    assert.equal(art.stats().serviceDetails,count);
    art.dispose();
  }
});
