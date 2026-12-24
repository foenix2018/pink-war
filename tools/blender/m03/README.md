# Décor du chapitre 3 : chaîne Blender

Même principe que `tools/blender/m02` (voir son `README.md` pour la chaîne commune).

1. `inventaire.py`, `prep.py` : relevé de l'ancien décor (`dist/assets/m03-reconstruction`) vers `src/`. `images_n3.py`, `pochoirs.py` : enseignes, affiches et inscriptions.
2. `zones/<nom>.py` : géométrie habillée avec `kit.py`, lumières et points d'observation. `zones/commun.py`, `mobilier.py`, `meubles.py`, `facades.py`, `guerre.py`, `marche.py` : règles de matières et mobilier partagés. `zones/n3.py` : débuts communs aux zones du chapitre.
3. `fais.sh <zone> <taille lightmap> <échantillons>` : cuisson Cycles (`zone.py`) puis emballage (`emballe.py`) dans `dist/assets/m03-nuit`. `file.sh "zone S spp" …` enchaîne plusieurs zones. `essai.py` et `apercu.py` : aperçus rapides.
4. Retouches sans recuire, déclarées en tête d'une zone et appliquées par `doubles.py` : `RETIRE`, `RETIRE_MATIERE`, `BOUGE`, `BORNE`, `TEINTE`.
5. Contrôles : `flottants.py` (objets sans appui), `dessus.py` (objets posés sur du vide), `decolle.py` (affiches et inscriptions sans mur derrière elles), `absents.mjs` (pièces du scénario manquantes), `convoi.mjs` (passage de l'ambulance), `vagues.mjs` et `place.mjs` (points d'apparition et emplacements libres).
6. `node tools/blender/m03/solides.mjs` : collisions tirées du décor visible → `dist/m03-solides.js` ; `… vérifie` compte les tirs arrêtés dans le vide.
7. `tools/blender/commun/textures_iphone.py dist/assets/m03-nuit` : textures ASTC du téléphone, après chaque emballage.

Python avec les modules `bpy`, `numpy`, `scipy`, `opencv` et `Pillow` (variable `PY`). `src/`, `cuit/` et `vu/` sont régénérés et ne sont pas versionnés.
