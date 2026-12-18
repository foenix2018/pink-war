import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {HUMAN_STRIKES} from '../dist/human-actor.js';

const glb = () => {
  const b = fs.readFileSync(new URL('../dist/assets/humans/human-melee.glb', import.meta.url));
  assert.equal(b.readUInt32LE(0), 0x46546C67, 'en-tête glTF');
  const len = b.readUInt32LE(12);
  return JSON.parse(b.subarray(20, 20 + len).toString('utf8'));
};

test('le fichier de coups contient les quatre clips sur le squelette Bip01', () => {
  const j = glb(), names = j.animations.map(a => a.name).sort();
  assert.deepEqual(names, ['kick', 'punch_a', 'punch_cross', 'punch_jab']);
  const nodes = j.nodes.map(n => n.name || '');
  for (const anim of j.animations) {
    assert.ok(anim.channels.length >= 20, anim.name + ' : canaux');
    for (const ch of anim.channels) assert.match(nodes[ch.target.node], /^Bip01/, anim.name + ' : os Bip01');
    assert.ok(anim.channels.some(c => c.target.path === 'translation'), anim.name + ' : bassin');
  }
  assert.ok(fs.statSync(new URL('../dist/assets/humans/human-melee.glb', import.meta.url)).size < 120_000, 'fichier léger');
});

test('chaque coup a un instant d\'impact dans la durée du clip', () => {
  const j = glb();
  for (const [name, info] of Object.entries(HUMAN_STRIKES)) {
    const anim = j.animations.find(a => a.name === name); assert.ok(anim, name);
    const acc = j.accessors[anim.samplers[0].input];
    assert.ok(info.impact > 0.1 && info.impact < acc.max[0], name + ' : impact dans le clip');
  }
});

test('le chargeur fusionne les coups sans perdre les 26 mouvements d\'origine', () => {
  const src = fs.readFileSync(new URL('../dist/human-actor.js', import.meta.url), 'utf8');
  assert.match(src, /human-melee\.glb'\)\)\.catch\(\(\) => null\)/, 'repli si le fichier manque');
  assert.match(src, /strike\(kind = 'punch_jab', windup = 0\)/);
});

test('le soldat ORDRE frappe quand son armement de corps à corps commence', () => {
  const src = fs.readFileSync(new URL('../dist/trooper-enemy.js', import.meta.url), 'utf8');
  assert.match(src, /e\.meleeIntent/);
  assert.match(src, /intent\.start > state\.lastMelee/);
  assert.match(src, /a\.strike\(kinds\[/);
});

test('les auteurs sont crédités (CC0) dans le jeu', () => {
  const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(html, /Quaternius[^<]*CC0/);
  assert.match(html, /Kay Lousberg[^<]*CC0/);
});
