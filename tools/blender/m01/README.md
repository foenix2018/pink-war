# Décor du chapitre 1 : chaîne Blender

1. `liste1.js`, `export1.js`, `export1.py`, `maps.py`, `lmap.py` : la scène d'origine devient `src/` et `map/`. À lancer sur le chapitre tel qu'il était au commit `026c2454`, qui construisait encore l'ancien décor `m01bis-*` ; la page doit exposer sa scène dans `window.__S`.
2. `matieres.py`, `macro.py`, `lierre.py`, `ciel.py` : matières ambientCG et ciel Poly Haven (CC0) depuis `tex/` et `hdr/`.
3. `zones/<nom>.py` : reprise des volumes, habillage avec `kit.py`, lumières, points d'observation. `zones/commun.py` : règles de matières, soleil d'aube, lierre, herbes. `zones/ville.py` : Vesper autour du parcours. Une toile ouverte de l'original reçoit un dos (`ouvertes`), un volume fermé non.
4. `fais.sh <zone> <taille lightmap> <échantillons>` : cuisson Cycles (`zone.py`) puis emballage (`emballe.py`) dans `dist/assets/m01`. `file.sh "zone S spp" …` enchaîne plusieurs zones.
5. `node tools/blender/m01/solides.mjs` : collisions tirées du décor visible → `dist/m01-solides.js` ; `… vérifie` compte les endroits où la caméra entrerait dans un objet.

Python avec les modules `bpy`, `numpy`, `scipy`, `opencv` et `Pillow` (variable `PY`). `src/`, `map/`, `cuit/`, `tex/`, `hdr/` et `vu/` sont régénérés et ne sont pas versionnés.
Tailles livrées : voir `docs/pink-wars/M01_BLENDER_2026-12-22.md`.
