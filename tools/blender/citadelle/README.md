# Citadelle d'ORDRE (chapitre 19) — sources Blender

Neuf salles et un sas : `zones/<salle>.py` (géométrie, observateurs, lumières), cotes reprises des plans du jeu (`dist/m19bis-*-plan.js`).
`zones/citadelle.py` : éléments communs (baies, échelles, passerelles, bras robotisés, palette).

    SORTIE=…/dist/assets/m19-citadelle/ ./file.sh "forge 2048 48" "sas 1024 40" …     # visibilité, lumière cuite, paquet
    python tools/blender/commun/textures_iphone.py dist/assets/m19-citadelle            # textures du téléphone

- Kit commun (`commun.py`, `halle.py`, `roche.py`, `kit.py`, `cuisson.py`) : `tools/blender/ile`, `m03`, `planque`, `commun`.
- `UNIE=1` (dans `fais.sh`) : lampes « vives » et ordinaires réunies dans une seule carte. Ne pas l'enlever : le téléphone ne réunit les matières d'une salle que s'il n'y a qu'une carte (tests/537).
- Pièces mobiles : matière `nom@piece`. Leurs pivots sont écrits dans `cuit/<salle>-mob.json` et recopiés dans la constante `MOB` de `dist/m19-citadelle-decor.js` : **les deux vont ensemble**.
- Toute modification d'une cote (pupitre, cuve, herse) doit rester égale au plan du jeu : les collisions ne viennent pas du modèle.
- Teintes retouchées après cuisson (sans recuire) : `teintes.py`, lancé par `fais.sh` avant `emballe.py` (flaques, brique de la Forge et de l’usine, caillebotis).
- `GARDE` + `GROS` (seuil) : les falaises gardent toutes leurs faces (sinon elles paraissent déchiquetées) mais ne sont découpées que tous les 5 m ; sans `GROS`, la salle passe à 530 000 triangles.
