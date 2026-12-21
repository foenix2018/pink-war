import test from 'node:test';
import assert from 'node:assert/strict';
import {NOX_RADIO, NOX_RADIO_CHAPTERS, NOX_RADIO_SPEAKERS, noxRadioLines, noxProgressLine, noxStatusFromStorage, withNoxRadio, noxVoicePhase} from '../dist/nox-radio.js';
import {noxStatus} from '../dist/nox-repair.js';

const story = {};
for (const n of NOX_RADIO_CHAPTERS) story[n] = await import(`../dist/m${String(n).padStart(2, '0')}-story.js`);
const prof = (completed, reserve = 0, found = true) => ({ completed, nox: { found, reserve, shown: 0 } });
const upTo = n => Array.from({ length: n }, (_, i) => i + 1);
const first = () => 0; // toujours la première prise

test('12 chapitres (7 à 18), chacun avec une réplique de fin', () => {
  assert.deepEqual([...NOX_RADIO_CHAPTERS], [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);
  for (const n of NOX_RADIO_CHAPTERS) { assert.ok(NOX_RADIO[n], 'chapitre ' + n); assert.ok(NOX_RADIO[n].fin, 'fin du chapitre ' + n); }
});
test('chaque événement existe vraiment dans les répliques du chapitre (rien ne tombe dans le vide)', () => {
  let count = 0;
  for (const n of NOX_RADIO_CHAPTERS) for (const id of Object.keys(NOX_RADIO[n])) {
    const base = story[n].linesFor(id, 'ghju');
    assert.ok(base.length > 0, `m${n} « ${id} » n'a pas de répliques d'origine`);
    count++;
  }
  assert.ok(count >= 40, 'au moins 40 événements, trouvé ' + count);
});
test('NOX se tait tant qu\'il n\'est pas retrouvé', () => {
  const st = noxStatus(prof(upTo(5), 0, false));
  assert.equal(st.found, false);
  assert.deepEqual(noxRadioLines({ chapter: 7, id: 'lisiere', hero: 'ghju', status: st, rng: first }), []);
  assert.deepEqual(noxRadioLines({ chapter: 7, id: 'fin', hero: 'ghju', status: null }), []);
});
test('sa voix suit sa réparation : grésille en épave, claire ensuite', () => {
  const wreck = noxStatus(prof(upTo(6))), mid = noxStatus(prof(upTo(12), 2300)), almost = noxStatus(prof(upTo(15), 4200));
  assert.deepEqual([noxVoicePhase(wreck), noxVoicePhase(mid), noxVoicePhase(almost)], ['wreck', 'mid', 'almost']);
  const w = noxRadioLines({ chapter: 11, id: 'barrage', hero: 'ghju', status: wreck, rng: first });
  const m = noxRadioLines({ chapter: 11, id: 'barrage', hero: 'ghju', status: mid, rng: first });
  assert.match(w[0].text, /^—ksh—/); assert.ok(!/^—ksh—/.test(m[0].text));
  const w7 = noxRadioLines({ chapter: 7, id: 'lisiere', hero: 'ghju', status: wreck, rng: first });
  assert.match(w7[0].text, /Allô/); assert.equal(w7[0].who, 'nox');
  const a = noxRadioLines({ chapter: 7, id: 'n08', hero: 'ghju', status: almost, rng: first });
  assert.match(a[0].text, /Laisse-moi sortir/);
});
test('dialogue à plusieurs : Voss, la sphère du héros, puis NOX', () => {
  const st = noxStatus(prof(upTo(12), 2300));
  const l = noxRadioLines({ chapter: 12, id: 'assaut', hero: 'lylu', status: st, rng: first });
  assert.deepEqual(l.map(x => x.who), ['nox', 'voss', 'nox']);
  assert.equal(l[1].speaker.name, 'AEGIS · ANTONY'); assert.equal(l[0].speaker.name, 'NOX-1 · ATELIER'); // chapitre 12 : Antony ; Mara Voss à partir du 16
  assert.ok(NOX_RADIO_SPEAKERS.cara && NOX_RADIO_SPEAKERS.gaby);
});
test('plusieurs prises : le tirage varie à chaque lancement', () => {
  const st = noxStatus(prof(upTo(7)));
  const a = noxRadioLines({ chapter: 8, id: 'kessler', hero: 'ghju', status: st, rng: () => 0 })[0].text;
  const b = noxRadioLines({ chapter: 8, id: 'kessler', hero: 'ghju', status: st, rng: () => .99 })[0].text;
  assert.notEqual(a, b);
});
test('dernière réplique d\'un chapitre : l\'état réel de la réparation', () => {
  const nano = noxStatus(prof(upTo(12), 500)), mission = noxStatus(prof(upTo(7), 5000)), both = noxStatus(prof(upTo(6), 0)), full = noxStatus(prof(upTo(18), 5000));
  assert.equal(full.repaired, true);
  assert.match(noxProgressLine(nano), /Il me manque [\d  ]+ NP/);
  assert.match(noxProgressLine(mission), /finir la mission/);
  assert.match(noxProgressLine(both), /NP, et la mission/);
  assert.match(noxProgressLine(full), /réparé/);
  assert.equal(noxProgressLine(null), null);
  const l = noxRadioLines({ chapter: 9, id: 'fin', hero: 'ghju', status: nano, rng: first });
  assert.equal(l.length, 2); assert.match(l[1].text, /Étape \d+ sur 12/);
  // un événement sans réplique écrite garde la ligne d'état à la fin
  assert.equal(noxRadioLines({ chapter: 9, id: 'fin', hero: 'ghju', status: full, rng: first }).at(-1).text, noxProgressLine(full));
});
test('enveloppe de chapitre : mêmes répliques, plus celles de NOX seulement quand il est là', () => {
  const base = story[7].linesFor('lisiere', 'ghju');
  assert.ok(base.length > 0);
  const on = withNoxRadio(7, (id, h) => story[7].linesFor(id, h), { status: () => noxStatus(prof(upTo(6))), rng: first });
  const off = withNoxRadio(7, (id, h) => story[7].linesFor(id, h), { status: () => null });
  assert.equal(off('lisiere', 'ghju').length, base.length);
  const got = on('lisiere', 'ghju');
  assert.ok(got.length > base.length); assert.deepEqual(got.slice(0, base.length), base);
  assert.equal(got.at(-1).who !== undefined, true);
  // une erreur de lecture ne casse jamais les répliques d'origine
  const boom = withNoxRadio(7, (id, h) => story[7].linesFor(id, h), { status: () => { throw new Error('x'); } });
  assert.equal(boom('lisiere', 'ghju').length, base.length);
});
test('lecture de la sauvegarde sans stockage ni module lourd', () => {
  assert.equal(noxStatusFromStorage('ghju', null), null);
  const mem = { getItem: k => k === 'pink-wars-hideout-v1-lylu' ? JSON.stringify({ completed: upTo(12), nox: { found: true, reserve: 2500 } }) : null };
  assert.equal(noxStatusFromStorage('lylu', mem).found, true);
  assert.equal(noxStatusFromStorage('ghju', mem), null);
  assert.equal(noxStatusFromStorage('ghju', { getItem() { throw new Error('refusé'); } }), null);
});
test('ton de NOX : grossier mais jamais haineux ni sexuel ; textes lisibles', () => {
  const banned = /n[èe]gre|p[ée]d[ée]|pute|salope|enculé|youpin|bougnoul|tapette|viol|nazi/i;
  const st = noxStatus(prof(upTo(12), 2300));
  for (const n of NOX_RADIO_CHAPTERS) for (const [id, ev] of Object.entries(NOX_RADIO[n])) for (const k of Object.keys(ev)) for (const take of ev[k]) {
    assert.ok(take.length >= 1);
    for (const it of take) { const t = typeof it === 'string' ? it : it[1]; assert.ok(!banned.test(t), `${n}/${id}`); assert.ok(t.length >= 3 && t.length < 420, `${n}/${id} longueur`); }
  }
  void st;
});
test('branché dans les 12 chapitres et dans la carte de transmission', async () => {
  const { readFileSync } = await import('node:fs');
  for (const n of NOX_RADIO_CHAPTERS) {
    const s = readFileSync(new URL(`../dist/m${String(n).padStart(2, '0')}-story.js`, import.meta.url), 'utf8');
    assert.match(s, new RegExp(`withNoxRadio\\(${n}, ?(?:withStoryDepth\\(${n}, ?)?baseLinesFor\\)?\\)`), 'm' + n);
    const l = readFileSync(new URL(`../dist/niveau${n}.js`, import.meta.url), 'utf8');
    assert.match(l, new RegExp(`m${String(n).padStart(2, '0')}-story\\.js\\?v=nox-radio-1`), 'niveau' + n);
  }
  const h = readFileSync(new URL('../dist/hologram-comms.js', import.meta.url), 'utf8');
  assert.match(h, /key==='nox'\)return 'nox'/); assert.match(h, /pw-character-nox-icon\.webp/);
});
