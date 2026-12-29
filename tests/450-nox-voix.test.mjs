// Voix de NOX : synthèse vocale de l'appareil (pas de piste enregistrée) — texte préparé, voix choisie, branchements.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const calls = []; let cancelled = 0;
class Utter { constructor(t) { this.text = t; } }
globalThis.SpeechSynthesisUtterance = Utter;
const voices = [{ name: 'Samantha', lang: 'en-US' }, { name: 'Amelie', lang: 'fr-CA' }, { name: 'Thomas', lang: 'fr-FR' }, { name: 'Audrey', lang: 'fr-FR' }];
globalThis.speechSynthesis = { getVoices: () => voices, speak: u => calls.push(u), cancel: () => { cancelled++; }, addEventListener() {} };
const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } };
const V = await import('../dist/nox-voice.js');
const src = f => readFileSync(new URL('../dist/' + f, import.meta.url), 'utf8');

test('le texte est préparé pour la synthèse : sigles, nombres, mise en forme', () => {
  assert.equal(V.spokenText('Il me manque 4 200 NP, bordel.'), 'Il me manque 4200 nano, bordel.');
  assert.match(V.spokenText('« NOX-1 · NX-1 · AEGIS »'), /^Nox un, N X un, Aïgisse$/);
  assert.equal(V.spokenText('—ksh— Allô ? Je suis une tête.'), 'Allô ? Je suis une tête.');
  assert.equal(V.spokenText('Une phrase — avec un tiret.'), 'Une phrase, avec un tiret.');
  assert.equal(V.spokenText({ text: 'Une réplique.', mood: 'x' }), 'Une réplique.'); assert.equal(V.spokenText(null), ''); assert.equal(V.spokenText('   '), '');
});

test('la voix choisie est une voix française masculine quand il y en a une', () => {
  assert.equal(V.pickNoxVoice(voices).name, 'Thomas');
  assert.equal(V.pickNoxVoice([{ name: 'Audrey', lang: 'fr-FR' }, { name: 'Amelie', lang: 'fr-CA' }]).name, 'Audrey');
  assert.equal(V.pickNoxVoice([{ name: 'Samantha', lang: 'en-US' }]), null);
});

test('il parle jeune et vif, une réplique en remplace une autre, la radio s’empile', () => {
  calls.length = 0; cancelled = 0;
  assert.equal(V.speakNox('Ça va chier, merde.'), true);
  const u = calls[0]; assert.equal(u.text, 'Ça va chier, merde.'); assert.ok(u.pitch >= 1 && u.pitch <= 1.3); assert.ok(u.rate > 1); assert.equal(u.voice.name, 'Thomas'); assert.equal(u.lang, 'fr-FR');
  assert.equal(cancelled, 1, 'interrompt la précédente');
  V.speakNox('Pour la radio.', { interrupt: false }); assert.equal(cancelled, 1, 'la radio ne coupe pas');
  assert.equal(calls.length, 2); assert.equal(V.noxVoiceState.last, 'Pour la radio.');
});

test('le réglage « Voix de NOX » coupe la voix (le texte reste lu)', () => {
  calls.length = 0; assert.equal(V.noxVoiceEnabled(), true);
  V.setNoxVoiceEnabled(false); assert.equal(V.noxVoiceEnabled(), false);
  assert.equal(V.speakNox('Muet.'), false); assert.equal(calls.length, 0);
  V.setNoxVoiceEnabled(true); assert.equal(V.speakNox('Je reparle.'), true);
});

test('le son général coupe aussi les voix de NOX sans modifier son réglage individuel',()=>{
  calls.length=0;mem['rosee-settings']='{"sound":false}';
  assert.equal(V.noxVoiceEnabled(),true);
  assert.equal(V.speakNox('Pas de son.'),false);assert.equal(calls.length,0);
  delete mem['rosee-settings'];assert.equal(V.speakNox('Retour.'),true);
});

test('branchements : radio des chapitres, établi, dossier, laboratoire, réglage', () => {
  assert.match(src('hologram-comms.js'), /kindOf\(line\)==='nox'&&soundEnabled\(\)\)speakNox\(line\.text,\{interrupt:false\}\)/);
  assert.match(src('hologram-comms.js'), /stopNoxVoice\(\)/);
  const nc = src('nox-character.js'); assert.match(nc, /onSay/); assert.match(nc, /get current\(\) \{ return current; \}/);
  const pl = src('planque.js'); assert.match(pl, /createNoxTalk\(20261212,\{onSay:line=>speakNox\(line\)\}\)/); assert.match(pl, /speakNox\(noxMemoryAt\(/);
  const g = src('game.js'); assert.match(g, /event\.nox&&settings\.sound!==false\)speakNox\(event\.subtitle\)/); assert.match(g, /stopNoxVoice\(\);/);
  assert.match(src('index.html'), /id="nox-voice-setting"/); assert.match(src('entry.js'), /setNoxVoiceEnabled/);
  assert.equal((src('nox-lab-game.js').match(/nox: true/g) || []).length, 3, 'trois répliques du laboratoire sont dites par NOX');
});

test('sans synthèse vocale, rien ne plante', async () => {
  const keep = globalThis.speechSynthesis; delete globalThis.speechSynthesis;
  assert.doesNotThrow(() => V.speakNox('Silence.')); assert.equal(V.speakNox('Silence.'), false);
  globalThis.speechSynthesis = keep;
});

test('chaque phrase de NOX a sa piste enregistrée, et une réplique composée se découpe en phrases connues', async () => {
  const {execFileSync} = await import('node:child_process');
  const {existsSync, statSync} = await import('node:fs');
  const phrases = JSON.parse(execFileSync(process.execPath, [new URL('../tools/nox_voix_repliques.mjs', import.meta.url).pathname], {encoding: 'utf8'}));
  const {NOX_CLIPS} = await import('../dist/nox-voice-clips.js');
  const manquantes = Object.entries(phrases).filter(([k]) => !NOX_CLIPS.has(k));
  assert.deepEqual(manquantes.map(([, p]) => p), [], 'relancer tools/nox_voix.py');
  for (const k of NOX_CLIPS) { const f = new URL('../dist/audio/nox-voice/' + k + '.mp3', import.meta.url); assert.ok(existsSync(f) && statSync(f).size > 800, k); }
  const R = await import('../dist/nox-radio.js');
  const ligne = R.noxProgressLine({found: true, phase: 'mid', blocked: 'both', stage: 5, need: 4200, nextChapter: 8, nextStep: {label: 'Bras droit'}});
  assert.ok(V.voiceSentences(ligne).every(p => NOX_CLIPS.has(V.voiceKey(p))), ligne);
});
