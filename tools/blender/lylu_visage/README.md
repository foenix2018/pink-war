# Visage et cheveux de LYLU (V8) d'après la planche du 22 décembre 2026

À exécuter dans une copie de ce dossier (chemins relatifs à la racine du dépôt), Blender en module Python et un second environnement avec `mediapipe` :

1. `iso.py`, `se.py` : textures d'origine de la V7, repère de la tête parlante d'origine (`speech.glb` = `lylu-epilogue-speech.glb.gz` décompressé).
2. `ref-face.webp` → `ref-face.png` (portrait de la planche, 1260 × 1320), `det.py ref-face.png` : 468 repères du visage.
3. `s1.py` → `base.blend` : tête isolée, repassée en quadrilatères, subdivisée avec ses 34 expressions.
4. `fit.py base.blend fit1.blend 4 .6 1e-5` : rendu → repères → déformation symétrique, 4 passes.
5. `all.sh` : retouches de volume et atlas (`s2`), position par texel (`tex`), peau projetée et délumée (`paint`), mèches (`strands`, `hair`).
6. `pack.sh` : `lylu-civil-v8.glb` (animations recopiées de la V7) et `lylu-epilogue-speech-v2.glb.gz` (tête nue en 3P et épilogue).

Teinte de peau : variable `T` de `paint.py` (hâle méditerranéen, choix du créateur). Couleur des cheveux : `strands.py`.
