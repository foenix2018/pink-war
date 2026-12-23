# Décor du Creuset des Cendres : chaîne Blender

`dist/m01-creuset-plan.js` est la source unique du plan (salles, portes, hauteurs, coulées, pupitres, réserves) : le jeu et Blender lisent les mêmes cotes.

1. `node plan.mjs` : le plan du jeu devient `plan.json`.
2. `matieres.py`, `pochoirs.py` : matières ambientCG (CC0) depuis `tex/` (et `../m01/tex/`), marquages au pochoir et écrans de supervision → `dist/assets/creuset`. Lancer `pochoirs.py` avec `PYTHONHASHSEED=0` (usure reproductible).
3. `zones/<salle>.py` : géométrie, points d'observation, lumières. `zones/commun.py` : matières, portes, pupitres, roche, garde-corps, machines partagées. Une matière suivie de `vif` éclaire dans une seconde couche que le jeu fait varier (coulée coupée, réacteur éteint).
4. `sens.py <salle>` : part de la roche tournée vers l'intérieur (une paroi retournée est invisible en jeu).
5. `fais.sh <salle> <taille lightmap> <échantillons>` : cuisson Cycles (`zone.py`) puis emballage (`emballe.py`). `file.sh "salle S spp" …` enchaîne. `emballe.py <salle>` seul applique un changement d'exposition (`EXPO`, `VIF`) sans recuire.
6. `python3 generer.py` : collisions tirées du décor visible → `dist/m01-creuset-solides.js`.

Python avec les modules `bpy`, `numpy`, `scipy`, `opencv` et `Pillow` (variable `PY`). `cuit/`, `tex/`, `img/` et `plan.json` sont régénérés et ne sont pas versionnés.
