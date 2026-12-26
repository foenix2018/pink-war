#!/usr/bin/env python3
"""Produit les pistes de NOX : node tools/nox_voix_repliques.mjs, synthèse Piper, effet robot (ffmpeg), mp3 mono.

Usage : python3 tools/nox_voix.py <modele.onnx>   (avec piper-tts installé)
Modèle : rhasspy/piper-voices, fr_FR-gilles-medium (données CC0). Ne refait que les pistes manquantes.
"""
import io, json, pathlib, re, subprocess, sys, wave
from piper import PiperVoice, SynthesisConfig

racine = pathlib.Path(__file__).resolve().parent.parent
sortie = racine / 'dist/audio/nox-voice'
sortie.mkdir(parents=True, exist_ok=True)
phrases = json.loads(subprocess.run(['node', str(racine / 'tools/nox_voix_repliques.mjs')], capture_output=True, check=True, text=True).stdout)
voix = PiperVoice.load(sys.argv[1])
reglage = SynthesisConfig(length_scale=.9, noise_scale=.75, noise_w_scale=.9)
# Voix plus grave sans ralentir, léger timbre métallique, petite résonance de coque, niveau égal d'une piste à l'autre.
EFFET = ('aresample=22050,asetrate=22050*0.88,aresample=22050,atempo=1.12,highpass=f=90,'
         'chorus=0.7:0.9:12|17:0.35|0.3:0.3|0.4:1.2|1.6,aecho=0.8:0.85:9:0.25,'
         'acompressor=threshold=-18dB:ratio=3:makeup=3,loudnorm=I=-16:TP=-1.5')
for i, (cle, phrase) in enumerate(sorted(phrases.items())):
    cible = sortie / f'{cle}.mp3'
    if cible.exists():
        continue
    # Les mots criés en majuscules seraient épelés.
    texte = re.sub(r'\b[A-ZÀ-Ü]{2,}\b', lambda m: m.group().lower(), phrase)
    tampon = io.BytesIO()
    with wave.open(tampon, 'wb') as w:
        voix.synthesize_wav(texte, w, syn_config=reglage)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'pipe:0', '-af', EFFET, '-ac', '1', '-ar', '22050', '-b:a', '40k', str(cible)],
                   input=tampon.getvalue(), check=True)
for f in sortie.glob('*.mp3'):
    if f.stem not in phrases:
        f.unlink()
cles = ' '.join(sorted(phrases))
(racine / 'dist/nox-voice-clips.js').write_text(
    '// Produit par tools/nox_voix.py : clés des phrases de NOX qui ont une piste.\n'
    f"export const NOX_CLIPS = new Set('{cles}'.split(' '));\n", encoding='utf8')
print(len(phrases), 'phrases,', round(sum(f.stat().st_size for f in sortie.glob('*.mp3')) / 1e6, 1), 'Mo')
