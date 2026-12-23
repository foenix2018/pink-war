# Décor du chapitre 2 : chaîne Blender

Même principe que `tools/blender/m01`, avec des contrôles en plus.

1. `liste.js`, `export.js`, `export.py`, `maps.py`, `lmap.py` : l'ancien décor devient `src/` et `map/`. À lancer sur le chapitre tel qu'il était au commit `09c70f78`.
2. `ciel.py`, `pochoirs.py` : ciel de Vesper et inscriptions peintes. Les matières photographiées viennent de `assets/m01`.
3. `zones/<nom>.py` : géométrie habillée avec `kit.py`, lumières, points d'observation. `zones/commun.py` : règles de matières et mobilier partagé.
4. `fais.sh <zone> <taille lightmap> <échantillons>` : cuisson Cycles (`zone.py`) puis emballage (`emballe.py`) dans `dist/assets/m02`. `file.sh "zone S spp" …` enchaîne plusieurs zones.
5. Retouches sans recuire, déclarées en tête d'une zone et appliquées par `doubles.py` à l'emballage : `RETIRE` (supprime), `BOUGE` (déplace), `BORNE` (rogne), `TEINTE` (couleur), `OMBRE` (efface l'ombre d'un objet retouché). `AJOUT` pose un seuil ou un joint éclairé par la lumière cuite du sol voisin.
6. Contrôles : `flottants.py <zone>` (objets sans appui), `coque.py` (jours dans les murs), `doubles.mjs` (faces confondues entre zones), `intrus.py` (paroi d'une zone voisine visible devant un mur), `bfs.mjs` (accès du joueur à chaque interaction et aux abords des appareils ORDRE).
7. `node tools/blender/m02/solides.mjs` : collisions tirées du décor visible → `dist/m02-solides.js` ; `… vérifie` compte les tirs arrêtés dans le vide et les endroits où la caméra entrerait dans un objet.
8. `tools/blender/commun/textures_iphone.py dist/assets/m02` : textures ASTC du téléphone, après chaque emballage.

Python avec les modules `bpy`, `numpy`, `scipy`, `opencv` et `Pillow` (variable `PY`). `src/`, `map/`, `cuit/` et `vu/` sont régénérés et ne sont pas versionnés.
Tailles livrées : voir `docs/pink-wars/M02_BLENDER_2026-12-23.md`.
