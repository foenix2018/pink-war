# Décor du stand de tir : chaîne Blender

Même principe que `tools/blender/planque`, appliqué à la halle du stand : deux zones, `poste` (z 17,4 → 35,9) et `champ` (z −64 → 17,4), raccordées devant la ligne de feu.

**Direction artistique** : une ancienne halle industrielle tenue par des survivants et des soldats. Tôle, béton éclaté, sacs de sable, aluminium, toile kaki ; peu de lumière, en flaques.

1. `images_st.py` : cibles de papier, règles du stand, tableau des scores → `img/`. Les affiches communes viennent de `images.py`.
2. `cible.py` : cible d'acier (plaque, charnière, mât, pied) → `dist/assets/stand/cible.glb`. `contour.json` reprend `TARGET_OUTLINE` de `dist/shooting-range.js` : la plaque visible est celle que le jeu juge.
3. `zones/halle.py` : matières et pièces communes de la halle ; `zones/poste.py`, `zones/champ.py` : géométrie, lampes, points d'observation.
4. `fais.sh <zone> <taille lightmap> <échantillons>` : cuisson Cycles (`zone.py`) puis emballage (`emballe.py`) dans `dist/assets/stand`. Livré : `2048 24`. `essai.py <zone>` vérifie la géométrie seule.
5. `solides.py` : volumes de collision tirés des objets visibles → `dist/stand-solides.js`, à relancer après chaque cuisson.
6. `tools/blender/commun/textures_iphone.py dist/assets/stand` : textures ASTC du téléphone, après chaque emballage.
7. `jeu.mjs` : captures dans le vrai mode stand ; `obs.mjs` : liste des volumes. `tests/518-stand-decor.test.mjs` contrôle le tir, la circulation et la cible.

À garder libre : x −8,5 à 8,5 et y 0,35 à 2,3 devant la ligne de feu, jusqu'à la butte. Python avec `bpy`, `numpy`, `scipy`, `opencv` et `Pillow` (variable `PY`). `img/`, `cuit/` et `essais/` sont régénérés et ne sont pas versionnés.
