import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {noxMemories, noxMemoryAt, noxAllMemories, NOX_MEMORY_COUNT, NOX_STORY_ARC} from '../dist/nox-story.js';
import {NOX_STAGES} from '../dist/nox-repair.js';

test('13 souvenirs : un à l\'arrivée, un par étape de réparation', () => {
  const all = noxAllMemories('ghju');
  assert.equal(all.length, NOX_MEMORY_COUNT);
  assert.equal(NOX_MEMORY_COUNT, NOX_STAGES + 1);
  assert.deepEqual(all.map(m => m.stage), [...Array(13).keys()]);
});
test('ils se débloquent avec l\'étape', () => {
  assert.equal(noxMemories(0).length, 1);
  assert.equal(noxMemories(5).length, 6);
  assert.equal(noxMemories(12).length, 13);
  assert.equal(noxMemories(-3).length, 1);
  assert.equal(noxMemories('x').length, 1);
  assert.equal(noxMemoryAt(99, 4).index, 4);
  assert.equal(noxMemoryAt(-5, 4).index, 0);
});
test('l\'histoire tient : rebut d\'ORDRE, colère, vengeance en servant AEGIS', () => {
  const all = noxAllMemories('ghju'), txt = all.map(m => m.text + ' ' + m.stamp).join(' ');
  assert.match(txt, /REBUT/);
  assert.match(txt, /N-08/);
  assert.match(txt, /AEGIS/);
  assert.match(txt, /vengeance/);
  assert.match(txt, /17 novembre/);
  assert.match(NOX_STORY_ARC.oath, /AEGIS/);
  assert.match(all[12].text, /Je sers AEGIS/);
});
test('la sphère et le héros suivent le personnage joué', () => {
  const g = noxAllMemories('ghju'), l = noxAllMemories('lylu');
  assert.match(g[11].text, /GAB-1/); assert.match(l[11].text, /CAR-14/);
  for (const m of [...g, ...l]) assert.doesNotMatch(m.text, /Gaby|Cara\b/, 'jamais le surnom avant la révélation : ' + m.title);
  assert.match(g[12].text, /GHJU/); assert.match(l[12].text, /LYLU/);
  for (const m of [...g, ...l]) assert.ok(!/[{}]/.test(m.text), 'aucun marqueur oublié : ' + m.title);
});
test('ton de NOX : grossier mais jamais haineux ni sexuel, textes lisibles', () => {
  const banned = /n[èe]gre|p[ée]d[ée]|pute|salope|enculé|youpin|bougnoul|tapette|viol|nazi/i;
  for (const m of noxAllMemories('lylu')) {
    assert.ok(!banned.test(m.text + m.title + m.stamp), m.title);
    assert.ok(m.text.length > 120 && m.text.length < 420, 'longueur du souvenir ' + m.stage);
    assert.ok(m.title.length < 40 && m.stamp.length < 80);
  }
});
test('cohérence avec la bible : ORDRE avant la Chute, 311 démontages, note 61 % sous un seuil de 70', () => {
  const t = noxAllMemories('ghju').map(m => m.text).join(' ');
  assert.match(t, /mars 2189|Premier châssis/);
  assert.match(t, /trois cent onze/);
  assert.match(t, /61 %/); assert.match(t, /seuil, c.est 70/);
});
test('branché dans la planque et le chapitre 6', () => {
  const p = readFileSync(new URL('../dist/planque.js', import.meta.url), 'utf8');
  assert.match(p, /import \{noxMemoryAt\} from '\.\/nox-story\.js/);
  assert.match(p, /id:'nox-past'/); assert.match(p, /nox-mem-next/); assert.match(p, /nox-mem-prev/); assert.match(p, /noxMem=-1/);
  const s = readFileSync(new URL('../dist/m06-story.js', import.meta.url), 'utf8');
  assert.match(s, /NX-1 · REBUT — À REFONDRE/);
});
