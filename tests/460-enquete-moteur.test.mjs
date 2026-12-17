import test from 'node:test';
import assert from 'node:assert/strict';
import {createInvestigation, ENQUETE_STORAGE_KEY} from '../dist/investigation-engine.js';
import {ENQUETES, MEMORIES} from '../dist/investigation-data.js';
import {LOGS} from '../dist/m02-extension-story.js';

const memory = () => { const m = new Map(); return {getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m}; };
const E = ENQUETES['ch2-enclave'], LOCK = 'reserve-ines';

test('les données : le code est la suite des valeurs des indices, dans l’ordre des parties', () => {
  const lock = E.locks[LOCK];
  assert.equal(lock.parts.map(p => E.clues[p.clue].value).join(''), lock.digits);
  assert.match(lock.digits, /^\d{4}$/);
  assert.ok(MEMORIES[E.keys[lock.opens].memory], 'la clé mène à un souvenir existant');
  assert.ok(E.notes.join(' ').length > 100);
});

test('chaque indice s’appuie sur un vrai document du niveau 2 qui contient sa valeur', () => {
  const text = id => { const l = LOGS[id]('ghju'); return [l.title, ...l.lines, l.footer].join(' '); };
  assert.match(text('registre-soins'), /9 ans/);
  assert.match(text('dessins'), /9 ans/);
  assert.match(text('cuisine'), /19 bols/);
  assert.match(text('radio'), /à 4 h/);
  for (const c of Object.values(E.clues)) for (const s of c.sources) assert.equal(typeof LOGS[s], 'function', s);
});

test('lire un document découvre ses indices, une seule fois', () => {
  const inv = createInvestigation({storage: memory()});
  assert.deepEqual(inv.read('dessins').map(c => c.id), ['age']);
  assert.deepEqual(inv.read('dessins'), []);
  assert.deepEqual(inv.read('registre-soins'), [], 'déjà trouvé par l’autre document');
  assert.deepEqual(inv.read('doc-inconnu'), []);
  inv.read('cuisine'); inv.read('radio');
  assert.deepEqual(inv.progress('ch2-enclave'), {found: 3, total: 3, solved: false});
});

test('le tableau d’enquête ne montre que les indices trouvés', () => {
  const inv = createInvestigation({storage: memory()});
  inv.read('cuisine');
  const b = inv.board('ch2-enclave');
  assert.equal(b.length, 3);
  assert.equal(b.find(c => c.id === 'bols').found, true);
  const hidden = b.find(c => c.id === 'age');
  assert.deepEqual([hidden.found, hidden.label, hidden.text], [false, '?', '']);
  assert.ok(!JSON.stringify(b).includes('9194'), 'le code n’est jamais exposé');
});

test('la serrure : trop court, faux (avec aide progressive), juste (clé + récompense), puis déjà ouverte', () => {
  const inv = createInvestigation({storage: memory()});
  assert.equal(inv.tryCode(LOCK, '91').state, 'short');
  assert.equal(inv.attempts(LOCK), 0, 'un code incomplet n’est pas une erreur');
  let r = inv.tryCode(LOCK, '0000'); assert.deepEqual([r.ok, r.state, r.hint], [false, 'wrong', null]);
  r = inv.tryCode(LOCK, '1111');
  assert.match(r.hint, /Il vous manque encore : l’âge du petit, le nombre de bols, l’heure du départ/);
  inv.read('dessins'); inv.read('cuisine'); inv.read('radio');
  r = inv.tryCode(LOCK, '1234'); assert.match(r.hint, /relisez l’ordre/);
  assert.ok(!inv.hasKey('memoire-vesper'));
  r = inv.tryCode(LOCK, '9-19-4');
  assert.deepEqual([r.ok, r.state, r.key], [true, 'open', 'memoire-vesper']);
  assert.equal(r.reward.charges, 1);
  assert.ok(inv.hasKey('memoire-vesper') && inv.isOpen(LOCK));
  r = inv.tryCode(LOCK, '9194'); assert.deepEqual([r.ok, r.already, r.reward], [true, true, null], 'pas de seconde récompense');
  assert.equal(inv.progress('ch2-enclave').solved, true);
});

test('la sauvegarde survit au rechargement et tolère un stockage cassé', () => {
  const store = memory();
  const a = createInvestigation({storage: store});
  a.read('radio'); a.tryCode(LOCK, '9194');
  const b = createInvestigation({storage: store});
  assert.ok(b.has('heure') && b.isOpen(LOCK) && b.hasKey('memoire-vesper'));
  store.m.set(ENQUETE_STORAGE_KEY, '{pas du json');
  assert.equal(createInvestigation({storage: store}).has('heure'), false);
  const broken = {getItem() { throw new Error('refusé'); }, setItem() { throw new Error('quota'); }};
  const c = createInvestigation({storage: broken});
  assert.doesNotThrow(() => { c.read('cuisine'); c.tryCode(LOCK, '9194'); });
  assert.ok(c.hasKey('memoire-vesper'), 'en mémoire malgré tout');
  c.reset(); assert.equal(c.hasKey('memoire-vesper'), false);
});

test('la récompense d’une serrure se réclame une seule fois, même rechargée', () => {
  const store = new Map();
  const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const inv = createInvestigation({ storage });
  assert.equal(inv.pendingReward('reserve-ines'), null, 'rien à réclamer tant que la serrure est fermée');
  inv.tryCode('reserve-ines', '9194');
  assert.equal(inv.pendingReward('reserve-ines').charges, 1);
  const rechargee = createInvestigation({ storage });
  assert.equal(rechargee.pendingReward('reserve-ines').charges, 1, 'toujours en attente après rechargement');
  assert.equal(rechargee.claim('reserve-ines'), true);
  assert.equal(rechargee.claim('reserve-ines'), false, 'pas de seconde réclamation');
  assert.equal(createInvestigation({ storage }).pendingReward('reserve-ines'), null);
});

