# Décor du chapitre 8 « Les Ordres de JANUS » : chaîne Blender

Même principe que `tools/blender/m03` (voir son `README.md` pour la chaîne commune).

1. `inventaire.py` : relevé de l'ancien décor. `images_n8.py`, `pochoirs.py` : panneaux, écrans et inscriptions du complexe.
2. `conv.html` + `conv.mjs` : les modèles libres (Poly Haven, tevy.dev ; liste et licences dans `docs/pink-wars/M08_BLENDER_2026-12-30.md`) sont lus en mètres, puis `modeles.py` les allège dans Blender et ramène leurs couleurs aux matières du chapitre (`pose('modèle', …)`).
3. `zones/<nom>.py` : géométrie habillée avec `kit.py`, lumières (`lumieres`) et points d'observation (`observateurs`). `zones/n8.py` : voiles de béton, portiques, laboratoires, réseaux, caméras murales communs aux zones. `zones/portes.py` : vantaux mobiles.
4. `fais.sh <zone> <taille lightmap> <échantillons>` : cuisson Cycles (`zone.py`) puis emballage (`emballe.py`) dans le dossier `SORTIE`. `file.sh "zone S spp" …` enchaîne plusieurs zones. `essai.py`, `vue.sh` : aperçus. L'exposition d'une zone (`EXPO`) se règle sans recuire : relancer `emballe.py`.
5. `node tools/blender/m08/solides.mjs` : collisions tirées du décor visible → `dist/m08-solides.js`, avec le relevé des trous (« passages vers l'extérieur ») ; `… vérifie` compte les tirs arrêtés dans le vide. `BRUT=<dossier>` (sortie de `brut.py`) contrôle une géométrie avant de la cuire.
6. `verif.mjs` : ennemis, rondes, ravitaillement, reprises, caméras et tourelles hors des objets. `banc2.mjs` : vues du décor dans le moteur. `parcours8.mjs` : mission jouée sur la vraie page.
7. `tools/blender/commun/textures_iphone.py dist/assets/m08-janus` : textures ASTC du téléphone, après chaque emballage.

Python avec `bpy`, `numpy`, `scipy`, `opencv` et `Pillow` (variable `PY`). `src/`, `src-mod/`, `cuit/`, `brut/` et `vu/` sont régénérés et ne sont pas versionnés.
