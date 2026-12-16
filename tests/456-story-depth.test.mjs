import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STORY_DEPTH, depthLines, withStoryDepth} from '../dist/story-depth.js';

const chapters = Object.keys(STORY_DEPTH).map(Number);
const src = n => readFileSync(new URL('../dist/m' + String(n).padStart(2, '0') + '-story.js', import.meta.url), 'utf8');

test('chaque réplique ajoutée est rattachée à un événement qui existe déjà dans le chapitre', () => {
  assert.deepEqual(chapters, [9, 10, 11, 12, 13, 14, 15, 16]);
  for (const n of chapters) {
    const text = src(n);
    assert.match(text, new RegExp('withNoxRadio\\(' + n + ',withStoryDepth\\(' + n + ',baseLinesFor\\)\\)'), 'chapitre ' + n + ' : branché');
    for (const key of Object.keys(STORY_DEPTH[n])) {
      assert.ok(new RegExp("(^|[{,;\\s])'?" + key.replace('-', '\\-') + "'?:\\[\\[?'").test(text), 'chapitre ' + n + ' : événement « ' + key + ' » inconnu');
    }
  }
});

test('les répliques d\'origine passent en premier et ne bougent pas ; la scène de la vidéo (chapitre 15) n\'est jamais étendue', async () => {
  for (const n of chapters) {
    const mod = await import('../dist/m' + String(n).padStart(2, '0') + '-story.js');
    for (const key of Object.keys(STORY_DEPTH[n])) {
      const lines = mod.linesFor(key, 'ghju'), extra = STORY_DEPTH[n][key];
      assert.ok(lines.length >= extra.length, n + '/' + key);
      const tail = lines.slice(lines.length - extra.length);
      assert.deepEqual(tail.map(l => l.text), extra.map(e => e[1]), n + '/' + key + ' : ajoutées à la fin');
      assert.ok(lines.length > extra.length, n + '/' + key + ' : au moins une réplique d\'origine devant');
    }
  }
  assert.equal(STORY_DEPTH[15].truth, undefined);
  const m15 = await import('../dist/m15-story.js');
  assert.ok(m15.linesFor('truth', 'ghju').every(l => Number.isFinite(l.at)), 'les répliques de la vidéo restent minutées');
});

test('canon : pas de parenté des sphères avant le 15, pas de confidence de GHJU sur la berceuse avant le 15, des voix reconnaissables', () => {
  const ok = new Set(['ghju', 'lylu', 'gaby', 'cara', 'voss', 'civil']);
  for (const n of chapters) for (const [key, list] of Object.entries(STORY_DEPTH[n])) for (const [who, text] of list) {
    assert.ok(ok.has(who), who);
    assert.ok(text.length >= 3 && text.length <= 190, n + '/' + key + ' : longueur ' + text.length);
    if (n < 15) assert.doesNotMatch(text, /Gabrielle|Carla|berceuse|petites? sœurs?/, n + '/' + key);
    assert.doesNotMatch(text, /\bfuck|merde|putain/i, 'pas de grossièreté chez les héros');
  }
  // L'échange qui raccroche le chapitre 9 : les deux héros se parlent après les retrouvailles.
  const ids = STORY_DEPTH[9].fin.map(l => l[0]);
  assert.deepEqual(ids, ['ghju', 'lylu', 'ghju', 'lylu']);
  // Les deux héros se répondent aussi dans chaque chapitre 9 à 14 (relevé de l'audit).
  for (const n of [9, 10, 11, 12, 13, 14]) {
    const speakers = new Set(Object.values(STORY_DEPTH[n]).flat().map(l => l[0]));
    assert.ok(speakers.has('ghju') && speakers.has('lylu'), 'chapitre ' + n);
  }
});

test('l\'enveloppe n\'invente rien hors événements listés et résiste à une erreur', () => {
  assert.deepEqual(depthLines(9, 'intro'), []);
  const base = id => [{who: 'voss', text: id}];
  const wrap = withStoryDepth(9, base);
  assert.equal(wrap('intro').length, 1);
  assert.equal(wrap('core').length, 1 + STORY_DEPTH[9].core.length);
  assert.equal(withStoryDepth(9, () => 'pas un tableau')('core'), 'pas un tableau');
});
