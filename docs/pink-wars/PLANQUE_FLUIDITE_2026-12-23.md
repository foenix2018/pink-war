# Planque fluide sur iPhone, chaises remises droites — 23 décembre 2026

Demande : « La planque est lourde et ça lag sur iPhone […] Dans la planque des chaises sont à l'envers. »

## Pourquoi la planque ramait

1. **Trop d'objets dessinés** : jusqu'à 1 045 envois à la carte graphique par image. Chaque pièce cuite était découpée en quarante à soixante matières, et ce que les murs cachaient partait quand même.
2. **Un gel à chaque seuil** : le nombre de lampes visibles changeait d'une pièce à l'autre (9, 11, 8). three.js inscrit ce nombre dans ses programmes : 25 à 29 programmes étaient recompilés en entrant dans la rue, autant en descendant dans la cour.

## Ce qui a changé (téléphone seulement, sauf les lampes)

- `dist/decor-fusion.js` : les photographies de matières d'un lieu sont empilées dans une seule texture ; chaque sommet porte le numéro de la sienne. Une pièce tient en cinq à dix dessins.
- `dist/decor-visible.js` et `dist/assets/planque/visible.bin.gz` (386 Ko) : ce que l'on peut voir depuis 3 953 endroits, calculé à l'avance par lancer de rayons, portes supposées ouvertes. Un objet caché quitte la caméra ; `visible` reste au jeu. En vue de plan et de drone, tout est dessiné.
- `dist/planque-coupe.js` : les 160 restes de l'ancien décor sont réunis en un objet par matière.
- `dist/light-budget.js` branché : 12 lampes ponctuelles et 2 projecteurs, toujours. Vaut pour tous les appareils.
- Écran de chargement : pièces et objets passent par la carte graphique avant la première image.
- Habitants cachés : leur pose attend ; au-delà de 9 m, une image sur deux. Particules des caissons nano : seulement si le caisson est visible.

**À refaire si un mur, une porte ou un gros meuble de la planque bouge** : `tools/mesure/visibilite-export.mjs`, `visibilite-planque.mjs`, puis `visibilite.py` (environ 70 s).

## Mesures (Chromium, iPhone 14 Pro émulé, rendu logiciel)

| Vue | Dessins avant → après | Temps processeur par image |
| --- | --- | --- |
| Salon | 339 → 127 | 12,1 → 9,3 ms |
| Aile est | 219 → 83 | 10,1 → 6,6 ms |
| Rue | 578 → 248 | 17,0 → 10,1 ms |
| Rue, côté ouest | 962 → 340 | 18,5 → 9,9 ms |
| Belvédère | 495 → 202 | 12,9 → 8,7 ms |
| Cour nord | 769 → 260 | 15,5 → 8,9 ms |
| Réfectoire | 417 → 119 | 12,9 → 8,1 ms |

Programmes compilés après le chargement, en visitant treize lieux : 104 → 3. Image : écart moyen de 0 à 0,5 sur 255 à temps égal. Mémoire graphique : 209 Mo après avoir tout visité. Chargement : environ 5 s de plus dans l'émulateur, c'est le prix des gels supprimés.

**Aucun iPhone physique : ces chiffres comptent du travail, ils ne prouvent pas une cadence.**

## Chaises

Toutes les assises ont été relevées de dessus, pièce par pièce. Quatorze avaient le dossier contre la table : les douze de la terrasse du réfectoire et les deux de la table de lecture. Elles sont retournées sur place (`TOURNE` dans `tools/blender/planque/doubles.py`), sans recuire la lumière. `tests/519` contrôle leur sens.
