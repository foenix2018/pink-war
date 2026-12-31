#!/usr/bin/env python3
"""Voix de l'interlude I (onze mineurs, serres de Vesper) : synthèse Piper, filtre radio (ffmpeg), mp3 mono.

Usage : python3 tools/m21_voix.py <modele.onnx>   (avec piper-tts installé)
Modèle : rhasspy/piper-voices, fr_FR-gilles-medium (données CC0), le même que la voix de NOX.
Une seule voix d'origine : hauteur et débit changent pour distinguer les personnes. Les textes sont ceux de dist/m21-recit.js.
"""
import io, pathlib, subprocess, sys, wave
from piper import PiperVoice, SynthesisConfig
import shutil
ff = shutil.which('ffmpeg') or __import__('imageio_ffmpeg').get_ffmpeg_exe()
sortie = pathlib.Path(__file__).resolve().parent.parent / 'dist/audio/m21-voix'; sortie.mkdir(parents=True, exist_ok=True)
voix = PiperVoice.load(sys.argv[1])
# nom : (texte lu, hauteur, lenteur, souffle)
P = {
 'onze-1': ('Ici le poste de nuit. On est onze, personne n’est blessé. On attend la cage.', .94, 1.0, .010),
 'onze-2': ('Ici la mine des sables. On partage les gamelles. Quelqu’un a chanté, c’était faux.', 1.05, 1.0, .012),
 'onze-3': ('On appelle toujours. Si vous ne pouvez pas venir, dites-le. On préfère savoir.', .88, 1.12, .016),
 'onze-4': ('Il reste deux jours d’eau. Dites à nos familles qu’on a bien travaillé.', .97, 1.16, .020),
 'onze-5': ('On a trouvé un passage. On sent de l’air. On remonte.', 1.05, .92, .012),
 'serres-1': ('Ici les serres, au-dessus de Vesper. On appelle tous les matins. Est-ce que quelqu’un nous entend ?', 1.10, 1.05, .008),
 'serres-2': ('Ils nous entendent. Ils nous entendent !', 1.12, .92, .006),
}
for nom, (texte, h, lent, souffle) in P.items():
    t = io.BytesIO()
    with wave.open(t, 'wb') as w: voix.synthesize_wav(texte, w, syn_config=SynthesisConfig(length_scale=lent, noise_scale=.7, noise_w_scale=.95))
    f = (f'[0:a]aresample=22050,asetrate=22050*{h},aresample=22050,highpass=f=330,lowpass=f=2900,acompressor=threshold=-22dB:ratio=5:makeup=4,'
         f'volume=1.4,alimiter=limit=0.7,adelay=260[v];anoisesrc=c=pink:r=22050:a={souffle}:d=30,highpass=f=500,lowpass=f=3800[n];'
         '[v][n]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-18:TP=-2,afade=t=in:d=0.08')
    subprocess.run([ff, '-v', 'error', '-y', '-i', 'pipe:0', '-filter_complex', f, '-ac', '1', '-ar', '22050', '-b:a', '48k', str(sortie / f'{nom}.mp3')], input=t.getvalue(), check=True)
    i = subprocess.run([ff, '-i', str(sortie / f'{nom}.mp3'), '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print(nom, (sortie / f'{nom}.mp3').stat().st_size, [l.split('] ')[-1].strip() for l in i.splitlines() if 'mean_volume' in l or 'max_volume' in l or 'Duration' in l])
