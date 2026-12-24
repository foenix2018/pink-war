# Décor de la planque : chaîne Blender

Même principe que `tools/blender/m02`, appliqué au refuge AEGIS : dix-sept zones sur quatre niveaux.

**Direction artistique** : un refuge de survivants et de soldats. Passerelles, escaliers et garde-corps d'aluminium, tôle ondulée, béton usé, sacs de sable, bâches, malles, paquetages et consignes affichées. Pas de bois à l'extérieur. La vie se lit dans la cuisine, le linge, les cultures, les couchages et le mur des absents.

1. `liste.js`, `export.js`, `export_pq.py`, `maps.py`, `lmap.py` : l'ancien décor devient `src/` et `map/`, `plan.py` relève les volumes du jeu (`plan.json`), `postes.mjs` les postes d'interaction et les portes (`postes.json`).
2. `images.py`, `images2.py` : écrans, cartes, consignes, tour de garde, rations, mur des absents (dessinés ici, aucune photo de personne réelle). `fleur.py` : rameau du cerisier.
3. `zones/<nom>.py` : géométrie (`kit.py`), lumières, points d'observation. `zones/commun.py`, `mobilier.py`, `meubles.py` : règles de matières et mobilier. `zones/refuge.py` (extérieurs) et `zones/abri.py` (pièces) s'importent en dernier : ils remplacent bois, vases, tapis et guirlandes par le matériel de campagne ; `garnir` pose du barda le long des murs libres, loin des portes et des postes du jeu.
4. `fais.sh <zone> <taille lightmap> <échantillons>` : cuisson Cycles (`zone.py`) puis emballage (`emballe.py`) dans `dist/assets/planque`. `file.sh "zone S spp" …` enchaîne plusieurs zones.
5. Retouches sans recuire, déclarées en tête de zone et appliquées par `doubles.py` à l'emballage : `RETIRE`, `BOUGE`, `BORNE`, `TEINTE`, `OMBRE`, `AJOUT`. Changer `EXPO` ne demande qu'un nouvel emballage.
6. Contrôles : `essai.py <zone>` (géométrie seule), `flottants.py`, `coque.py`, `doubles.mjs`, `vides.py <zones>` (anciens volumes de collision dont l'objet a disparu), `nav.mjs` et `bloque.mjs` (les 37 postes restent accessibles), `jeu.mjs` (captures dans la vraie page).
7. `solides.py` : volumes de collision tirés des objets visibles → `dist/planque-solides.js`, à relancer après chaque cuisson.
8. `tools/blender/commun/textures_iphone.py dist/assets/planque` : textures ASTC du téléphone, après chaque emballage.

9. `nox_kit.py dist/assets/nox/atelier-nox.glb.gz` : mobilier du poste de NOX (table, portique, bras, cuve, alimentation, lampes, outils, écrans). Reporter la taille affichée (`glb`) dans `NOX_KIT.size` de `dist/hideout-nox-bench.js`. `zones/pieces.py` contient les objets d'atelier (mallettes, bacs, moteurs, étau, servante, armoire électrique).

Python avec les modules `bpy`, `numpy`, `scipy`, `opencv` et `Pillow` (variable `PY`). `src/`, `map/`, `img/`, `cuit/` et `essais/` sont régénérés et ne sont pas versionnés.
Tailles livrées : voir `docs/pink-wars/PLANQUE_BLENDER_2026-12-23.md`.
