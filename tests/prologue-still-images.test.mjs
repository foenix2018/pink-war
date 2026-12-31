import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {PREQUEL} from '../dist/prequel-story.js';

const read = f => readFileSync(new URL('../dist/' + f, import.meta.url), 'utf8');

// Choix du créateur (8 décembre 2026) : le préquel reste un récit illustré
// d'images fixes, sans scène 3D animée en fond.
test('le préquel reste un lecteur d’images fixes, sans scène 3D animée', () => {
  const html = read('prologue.html');
  const reader = read('story-prologue.js');
  assert.doesNotMatch(html + reader, /m00-vesper|prequel-world|startPrologueWorld/);
  assert.equal(existsSync(new URL('../dist/story-prologue-world.js', import.meta.url)), false);
  assert.match(html, /prequel-animatique\.js/);
});

test('chaque archive du préquel garde son image fixe et son texte', () => {
  assert.equal(PREQUEL.length, 10);
  for (const entry of PREQUEL) {
    assert.match(entry.image, /^\.\/art\/.+\.webp$/);
    assert.ok(existsSync(new URL('../dist/' + entry.image.slice(2), import.meta.url)), entry.image);
    assert.ok(entry.paragraphs.length >= 2 && entry.alt && entry.caption);
  }
});
