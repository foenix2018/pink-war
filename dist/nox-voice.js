// Voix de NOX-1. Aucune piste enregistrée : le texte est dit par la synthèse vocale de l'appareil (Web Speech API),
// réglée grave et rapide pour la grande gueule qu'il est. Ça marche donc pour toutes ses répliques, y compris celles
// qui contiennent le prénom du héros ou l'état réel de sa réparation. La qualité de la voix dépend de l'appareil.
export const NOX_VOICE_KEY = 'pink-wars-nox-voice';
const synth = () => (typeof globalThis !== 'undefined' && globalThis.speechSynthesis && globalThis.SpeechSynthesisUtterance) ? globalThis.speechSynthesis : null;

export function noxVoiceEnabled(storage = globalThis.localStorage) { try { return storage?.getItem(NOX_VOICE_KEY) !== '0'; } catch { return true; } }
export function setNoxVoiceEnabled(on, storage = globalThis.localStorage) { try { storage?.setItem(NOX_VOICE_KEY, on ? '1' : '0'); } catch { /* stockage indisponible */ } if (!on) stopNoxVoice(); return !!on; }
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

export const noxVoiceState = { spoken: [], speaking: false, last: '', supported: noxVoiceSupported() };
export function stopNoxVoice() { try { synth()?.cancel(); } catch { /* ignoré */ } noxVoiceState.speaking = false; }

// speakNox(texte, { interrupt }) : interrupt = vrai par défaut (une réplique en remplace une autre) ; faux pour la radio, où
// ses répliques se mettent à la suite de celles des autres personnages.
export function speakNox(text, { interrupt = true, volume = 1, storage } = {}) {
  const line = spokenText(text); if (!line) return false;
  noxVoiceState.last = line; noxVoiceState.spoken.push(line); if (noxVoiceState.spoken.length > 20) noxVoiceState.spoken.shift();
  const s = synth(); if (!s || !noxVoiceEnabled(storage)) return false;
  try {
    if (interrupt) s.cancel();
    const u = new globalThis.SpeechSynthesisUtterance(line);
    const voice = pickNoxVoice(); if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'fr-FR';
    u.pitch = .5; u.rate = 1.12; u.volume = Math.max(0, Math.min(1, volume));
    u.onstart = () => { noxVoiceState.speaking = true; }; u.onend = u.onerror = () => { noxVoiceState.speaking = false; };
    s.speak(u); return true;
  } catch { return false; }
}
if (typeof globalThis !== 'undefined' && globalThis.addEventListener) {
  globalThis.addEventListener('pagehide', () => stopNoxVoice());
  globalThis.speechSynthesis?.addEventListener?.('voiceschanged', () => { cachedFor = -1; });
}
