import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PREQUEL} from '../dist/prequel-story.js';

const read = f => readFileSync(new URL('../dist/' + f, import.meta.url), 'utf8');

test('le préquel charge sa scène 3D sans la rendre obligatoire', () => {
  const html = read('prologue.html');
  assert.match(html, /id="prequel-world"[^>]*aria-hidden="true"/);
  const reader = read('story-prologue.js');
  assert.match(reader, /startPrologueWorld\(byId\('world'\)/);
  assert.match(reader, /world\.setEntry\(index\)/);
  assert.match(reader, /pagehide/);
  const world = read('story-prologue-world.js');
  // chargement différé, repli silencieux, désactivation possible
  assert.match(world, /prologue3d/);
  assert.match(world, /saveData/);
  assert.match(world, /setTimeout\(\(\) => \{\s*boot\(\)/);
  assert.match(world, /catch\s*\{\s*renderer = null/);
  // la scène ne s'annonce qu'après un premier rendu effectif
  assert.match(world, /stats\(\)\.visible/);
});

test('chaque entrée du préquel a un tableau 3D valide parmi les six', () => {
  const world = read('story-prologue-world.js');
  const table = world.match(/SHOT_FOR_ENTRY = Object\.freeze\(\[([^\]]+)\]\)/)[1].split(',').map(Number);
  assert.equal(table.length, PREQUEL.length);
  assert.ok(table.every(n => Number.isInteger(n) && n >= 0 && n <= 5));
  // la chronologie ne revient pas en arrière avant la Chute
  assert.deepEqual(table.slice(0, 5), [...table.slice(0, 5)].sort((a, b) => a - b));
});

test('le texte reste lisible sur la scène : feuille basse en portrait, colonne à gauche en paysage', () => {
  const css = read('story-prologue.css');
  assert.match(css, /body\.prequel-3d \.pw-prequel[^{]*\{[^}]*backdrop-filter/);
  assert.match(css, /margin-top: 36svh/);
  assert.match(css, /min-width: 900px\) and \(orientation: landscape\)/);
  assert.match(css, /\.prequel-world \{[^}]*pointer-events: none/);
});

test('les façades de Vesper n’utilisent plus le sable beige comme albédo', () => {
  const src = read('m00-vesper-architecture.js');
  assert.match(src, /vesper-concrete_diff_512\.jpg/);
});

test('incrément 2 : baies encadrées et reflets du ciel', () => {
  const arch = read('m00-vesper-architecture.js');
  assert.match(arch, /Encadrement en saillie/);
  assert.match(arch, /Même encadrement et meneau central/);
  const world = read('m00-vesper-world.js');
  assert.match(world, /scene\.environment=reflections/);
  assert.match(world, /reflections\.dispose\(\);scene\.environment=null/);
});
