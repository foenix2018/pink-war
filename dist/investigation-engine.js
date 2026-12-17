// Moteur d'enquête des postes de veille : indices découverts, serrures à code, clés, tableau d'enquête.
// Module pur (aucun DOM, aucune scène). La sauvegarde est partagée par les deux héros, comme la recherche.
import { ENQUETES } from './investigation-data.js';

export const ENQUETE_STORAGE_KEY = 'pinkwar.enquete.v1';
const VERSION = 1;
const digits = s => String(s ?? '').replace(/\D+/g, '');

export function createInvestigation({ storage = null, definitions = ENQUETES } = {}) {
  let st = fresh();
  function fresh() { return { v: VERSION, clues: {}, locks: {}, keys: {}, attempts: {}, claimed: {} }; }
  function load() {
    if (!storage) return;
    try {
      const raw = JSON.parse(storage.getItem(ENQUETE_STORAGE_KEY) || 'null');
      if (raw && raw.v === VERSION && typeof raw === 'object') {
        st = { ...fresh(), ...raw, clues: { ...(raw.clues || {}) }, locks: { ...(raw.locks || {}) }, keys: { ...(raw.keys || {}) }, attempts: { ...(raw.attempts || {}) }, claimed: { ...(raw.claimed || {}) } };
      }
    } catch { st = fresh(); }
  }
  function save() { try { storage?.setItem(ENQUETE_STORAGE_KEY, JSON.stringify(st)); } catch { /* quota / navigation privée : l'enquête vit en mémoire */ } }
  load();

  const all = () => Object.values(definitions);
  const clueDef = id => { for (const e of all()) if (e.clues[id]) return { enquete: e, clue: e.clues[id] }; return null; };
  const lockDef = id => { for (const e of all()) if (e.locks[id]) return { enquete: e, lock: e.locks[id] }; return null; };

  const api = {
    // Un document du niveau vient d'être lu : tous les indices qu'il porte sont découverts. Renvoie la liste des nouveaux.
    read(sourceId) {
      const fresh = [];
      for (const e of all()) for (const c of Object.values(e.clues)) {
        if (c.sources.includes(sourceId) && !st.clues[c.id]) { st.clues[c.id] = { at: Date.now(), via: sourceId }; fresh.push(c); }
      }
      if (fresh.length) save();
      return fresh;
    },
    discover(clueId) {
      const d = clueDef(clueId);
      if (!d || st.clues[clueId]) return false;
      st.clues[clueId] = { at: Date.now(), via: 'direct' }; save(); return true;
    },
    has: clueId => !!st.clues[clueId],
    hasKey: keyId => !!st.keys[keyId],
    isOpen: lockId => !!st.locks[lockId],
    attempts: lockId => st.attempts[lockId] || 0,
    // Tableau d'enquête : une carte par indice, trouvée ou non (les cartes non trouvées n'affichent que leur place).
    board(enqueteId) {
      const e = definitions[enqueteId]; if (!e) return [];
      return Object.values(e.clues).map(c => st.clues[c.id]
        ? { id: c.id, found: true, label: c.label, text: c.text }
        : { id: c.id, found: false, label: '?', text: '' });
    },
    progress(enqueteId) {
      const e = definitions[enqueteId]; if (!e) return { found: 0, total: 0, solved: false };
      const clues = Object.values(e.clues), found = clues.filter(c => st.clues[c.id]).length;
      return { found, total: clues.length, solved: Object.values(e.locks).every(l => st.locks[l.id]) };
    },
    // Essai d'un code. Les chiffres sont comparés, jamais affichés ; l'indice s'élargit après deux erreurs.
    tryCode(lockId, input) {
      const d = lockDef(lockId); if (!d) return { ok: false, state: 'unknown' };
      const { lock } = d;
      if (st.locks[lockId]) return { ok: true, state: 'open', already: true, key: lock.opens, reward: null };
      const typed = digits(input);
      if (typed.length !== lock.digits.length) return { ok: false, state: 'short', attempts: st.attempts[lockId] || 0 };
      if (typed === lock.digits) {
        st.locks[lockId] = { at: Date.now() };
        if (lock.opens) st.keys[lock.opens] = { at: Date.now() };
        save();
        return { ok: true, state: 'open', key: lock.opens, reward: lock.reward || null };
      }
      st.attempts[lockId] = (st.attempts[lockId] || 0) + 1; save();
      return { ok: false, state: 'wrong', attempts: st.attempts[lockId], hint: api.hint(lockId) };
    },
    // Aide progressive : après 2 erreurs, ce qu'il reste à retrouver (jamais les chiffres).
    hint(lockId) {
      const d = lockDef(lockId); if (!d) return null;
      const n = st.attempts[lockId] || 0;
      if (n < 2) return null;
      const missing = d.lock.parts.filter(p => !st.clues[p.clue]).map(p => p.ask);
      if (missing.length) return 'Il vous manque encore : ' + missing.join(', ') + '.';
      return 'Vous avez tous les indices : relisez l’ordre des chiffres dans les notes.';
    },
    // Récompense d'une serrure ouverte : à réclamer une seule fois. Si le niveau ne peut pas la donner tout de suite
    // (pas encore de combat actif pour y mettre une charge), elle reste en attente et se réclame plus tard.
    pendingReward(lockId) {
      const d = lockDef(lockId);
      return d && st.locks[lockId] && !st.claimed[lockId] ? (d.lock.reward || null) : null;
    },
    claim(lockId) {
      if (!api.pendingReward(lockId)) return false;
      st.claimed[lockId] = { at: Date.now() }; save(); return true;
    },
    reset() { st = fresh(); save(); },
    snapshot: () => JSON.parse(JSON.stringify(st))
  };
  return api;
}
