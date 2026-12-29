// Voix de NOX-1. Ses répliques sont des pistes enregistrées (audio/nox-voice/, une par phrase, produites par
// tools/nox_voix.py : voix Piper « gilles », jeu de données CC0, puis effet robot). Un message composé par le jeu est dit en
// enchaînant ses phrases. S'il manque une seule piste, ou sans Web Audio, toute la réplique passe par la synthèse de l'appareil.
import {YOUNG_NOX_CLIPS} from './campaign-voice-clips.js?v=1';
import {NOX_CLIPS} from './nox-voice-clips.js?v=1';
export const NOX_VOICE_KEY = 'pink-wars-nox-voice';
const synth = () => (typeof globalThis !== 'undefined' && globalThis.speechSynthesis && globalThis.SpeechSynthesisUtterance) ? globalThis.speechSynthesis : null;

export function noxVoiceEnabled(storage = globalThis.localStorage) { try { return storage?.getItem(NOX_VOICE_KEY) !== '0'; } catch { return true; } }
export function setNoxVoiceEnabled(on, storage = globalThis.localStorage) { try { storage?.setItem(NOX_VOICE_KEY, on ? '1' : '0'); } catch { /* stockage indisponible */ } if (!on) stopNoxVoice(); return !!on; }
function gameSoundEnabled(storage=globalThis.localStorage){try{return JSON.parse(storage?.getItem('rosee-settings')||'{}').sound!==false;}catch{return true;}}
export const noxVoiceSupported = () => !!synth();

// Ce que le moteur de voix lirait de travers : sigles, nombres à espace, marques de mise en forme.
const SPOKEN = [
  [/[—–-]*\s*\bk?sh+\b\s*[—–-]*/gi, ' '],   // parasites de la radio (« —ksh— ») : on les entend déjà dans le grésillement, pas à lire
  [/NOX-1/g, 'Nox un'], [/NX-1/g, 'N X un'], [/N-08/g, 'N zéro huit'], [/\bAEGIS\b/g, 'Aïgisse'], [/\bHELIX\b/g, 'Hélix'], [/\bORDRE\b/g, 'Ordre'],
  [/\bNP\b/g, 'nano'], [/\bP-0\b/g, 'P zéro'], [/\bGAB-1\b/g, 'Gab un'], [/\bCAR-14\b/g, 'Car quatorze'],
  [/(\d)[\s  ](\d{3})\b/g, '$1$2'], [/\s*[·•]\s*/g, ', '], [/[«»“”"]/g, ''], [/\s*[—–]\s*/g, ', '], [/\(\)|\[\]|[<>{}]/g, ''], [/\s{2,}/g, ' ']
];
export function spokenText(text) { let s = String((text && typeof text === 'object' ? text.text : text) ?? ''); for (const [re, to] of SPOKEN) s = s.replace(re, to); return s.trim(); }

const MALE = /thomas|paul|henri|nicolas|daniel|jacques|antoine|male|homme|xavier|claude/i;
let cachedVoice, cachedFor = -1;
export function pickNoxVoice(voices = synth()?.getVoices?.() || []) {
  if (cachedFor === voices.length && cachedVoice !== undefined) return cachedVoice;
  const fr = voices.filter(v => /^fr(-|_|$)/i.test(v.lang || ''));
  const best = fr.find(v => /fr[-_]FR/i.test(v.lang) && MALE.test(v.name)) || fr.find(v => MALE.test(v.name)) || fr.find(v => /fr[-_]FR/i.test(v.lang)) || fr[0] || null;
  cachedVoice = best; cachedFor = voices.length; return best;
}

// Phrases telles qu'elles sont enregistrées : un montant de NP qui change d'une partie à l'autre n'est pas dit.
export function voiceSentences(text) {
  return spokenText(text).replace(/Il me manque [\d\s]+nano\b/g, 'Il me manque des nanos').split(/(?<=[.!?…])\s+/).map(p => p.trim()).filter(p => /[\p{L}\d]/u.test(p));
}
export function voiceKey(sentence) { let h = 2166136261; for (const c of sentence) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, '0'); }

const Ctx = () => globalThis.AudioContext || globalThis.webkitAudioContext;
let ctx = null, chain = Promise.resolve(), generation = 0, playing = null;
const buffers = new Map();
// iOS n'autorise le son qu'après un geste : le contexte est créé et réveillé au premier contact.
function unlock() {
  if (!Ctx()) return null;
  try { ctx ||= new (Ctx())(); if (ctx.state !== 'running') ctx.resume()?.catch?.(() => {}); } catch { ctx = null; }
  return ctx;
}
function load(key,young) {
  const cacheKey=(young?'young:':'legacy:')+key;
  if (!buffers.has(cacheKey)) buffers.set(cacheKey, fetch(new URL(young?'./audio/campaign-voice/nox-'+key+'.mp3':'./audio/nox-voice/'+key+'.mp3', import.meta.url))
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
    .then(data => new Promise((ok, ko) => ctx.decodeAudioData(data, ok, ko)))
    .catch(e => { buffers.delete(cacheKey); throw e; }));
  const pending=buffers.get(cacheKey);buffers.delete(cacheKey);buffers.set(cacheKey,pending);while(buffers.size>12)buffers.delete(buffers.keys().next().value);
  return pending;
}
function play(buffer, volume) {
  return new Promise(done => {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = buffer; gain.gain.value = volume; source.connect(gain); gain.connect(ctx.destination);
    source.onended = () => { if (playing === source) playing = null; done(); };
    playing = source; source.start();
  });
}

export const noxVoiceState = { spoken: [], speaking: false, last: '', supported: noxVoiceSupported(), clips: 0 };
export function stopNoxVoice() {
  generation++; chain = Promise.resolve();
  try { playing?.stop(); } catch { /* déjà arrêtée */ } playing = null;
  try { synth()?.cancel(); } catch { /* ignoré */ } noxVoiceState.speaking = false;
}

function speakClips(keys, line, { volume, storage, young }) {
  const mine = generation;
  chain = chain.then(async () => {
    if (mine !== generation) return;
    // Sans geste du joueur, le son reste suspendu : on ne l'attend pas indéfiniment.
    if (ctx.state !== 'running') await Promise.race([Promise.resolve(ctx.resume?.()).catch(() => {}), new Promise(ok => setTimeout(ok, 500))]);
    let list;
    try { if (ctx.state !== 'running') throw new Error('son suspendu'); list = await Promise.all(keys.map(k=>load(k,young))); } catch { if (mine === generation) speakDevice(line, { interrupt: false, volume }); return; }
    for (const buffer of list) {
      if (mine !== generation || !noxVoiceEnabled(storage)||!gameSoundEnabled(storage)) break;
      noxVoiceState.speaking = true; noxVoiceState.clips++; await play(buffer, volume);
    }
    if (mine === generation) noxVoiceState.speaking = false;
  }).catch(() => {});
  return true;
}

// speakNox(texte, { interrupt }) : interrupt = vrai par défaut (une réplique en remplace une autre) ; faux pour la radio, où
// ses répliques se mettent à la suite de celles des autres personnages.
export function speakNox(text, { interrupt = true, volume = 1, storage } = {}) {
  const line = spokenText(text); if (!line) return false;
  noxVoiceState.last = line; noxVoiceState.spoken.push(line); if (noxVoiceState.spoken.length > 20) noxVoiceState.spoken.shift();
  if (!noxVoiceEnabled(storage)||!gameSoundEnabled(storage)){stopNoxVoice();return false;}
  if (interrupt) stopNoxVoice();
  const keys = voiceSentences(text).map(voiceKey), level = Math.max(0, Math.min(1, volume));
  // Never alternate older and younger timbres inside a single utterance.
  const young=keys.every(k=>YOUNG_NOX_CLIPS.has(k));
  if (keys.length && (young||keys.every(k=>NOX_CLIPS.has(k))) && unlock()) return speakClips(keys, line, { volume: level, storage, young });
  return speakDevice(line, { volume: level });
}
function speakDevice(line, { volume }) {
  const s = synth(); if (!s) return false;
  try {
    const u = new globalThis.SpeechSynthesisUtterance(line);
    const voice = pickNoxVoice(); if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'fr-FR';
    u.pitch = 1.15; u.rate = 1.08; u.volume = volume;
    u.onstart = () => { noxVoiceState.speaking = true; }; u.onend = u.onerror = () => { noxVoiceState.speaking = false; };
    s.speak(u); return true;
  } catch { return false; }
}
if (typeof globalThis !== 'undefined' && globalThis.addEventListener) {
  globalThis.addEventListener('pagehide', () => stopNoxVoice());
  for (const type of ['pointerdown', 'touchend', 'keydown']) globalThis.addEventListener(type, unlock, { capture: true, passive: true });
  globalThis.speechSynthesis?.addEventListener?.('voiceschanged', () => { cachedFor = -1; });
}
