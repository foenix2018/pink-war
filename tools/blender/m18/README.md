# Décor du chapitre 18 : chaîne Blender

1. `export-scene.html` (à copier dans `dist/`), `atelier.mjs` puis `sortie.py` : la scène d'origine (`buildM18Bis`) devient `src/`.
2. `matieres.py`, `rameau.py`, `ciel.py` + `ciel2.py` : matières ambientCG, feuillage et ciel Poly Haven (CC0) depuis `tex/` et `hdr/`.
3. `zones/<nom>.py` : reprise des volumes existants, habillage avec `kit.py`, lumières, points d'observation.
4. `fais.sh <zone> <taille lightmap> <échantillons>` : cuisson Cycles (`zone.py`) puis emballage (`emballe.py`) dans `dist/assets/m18`. `file.sh "zone S spp" …` enchaîne plusieurs zones.

Python avec les modules `bpy`, `numpy`, `scipy`, `opencv` et `Pillow` (variable `PY`). `src/`, `cuit/`, `tex/`, `hdr/` et `vu/` sont régénérés et ne sont pas versionnés.
Tailles livrées : voir `docs/pink-wars/M18_BLENDER_2026-12-22.md`.
