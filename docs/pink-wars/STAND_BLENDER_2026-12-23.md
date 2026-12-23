# Stand de tir — refonte Blender du décor (23 décembre 2026)

Demande : « Passe au stand de tir », avec les mêmes règles que les chapitres 18, 1, 2 et la planque : ombres, lumière, textures, cohérence de l'environnement, modélisation dans Blender, peu de lumière, un refuge de survivants et de soldats.

Image : `STAND_BLENDER_AVANT_APRES.jpg` (mêmes points de vue, vrai jeu, rendu logiciel).

## Le lieu
Le stand reste une salle d'AEGIS, dans une ancienne halle industrielle (`AEGIS_STAND_SALLE_2026-12-03.md`), et reste indépendant de la campagne. Deux zones, raccordées à z = 17,4 m, devant la ligne de feu.

- **Les postes (`poste`)** : cinq voies derrière des sacs de sable et une tablette d'acier, boxes en tôle et grillage, pupitres tactiles, râtelier d'armes sur toute la largeur du mur du fond. Autour : établi de rechargement, brasero et sièges de fortune, lit de camp de l'équipe de garde, jerricans, palette de munitions, casiers, rations, cibles de papier trouées, règles du stand et tableau des scores.
- **Le champ (`champ`)** : dalle éclatée par les tirs, voies peintes et distances au sol, toiture en partie effondrée par où entre la nuit, lampes à cloche espacées, butte de terre retenue par des pneus et des sacs.
- **La cible** : silhouette d'acier modelée (plaque, charnière, mât, pied), au contour exact de celui que le jeu juge (`TARGET_OUTLINE`).

## Ce qui ne change pas
Les règles (`shooting-range.js`), les exercices, le choix d'arme au pupitre et au râtelier, la commande des cibles, le bilan de séance et la place du sac de frappe, dégagé du mur. Cibles, armes, écrans, commandes et sac restent des objets vivants, posés dans le nouveau décor.

## Lumière et ombres
- Lumière **cuite** par Cycles : une lightmap par zone, une seconde pour le brasero qui tremble, l'éclairage par sommet pour les petites pièces, un panorama par zone pour les reflets.
- Les lampes du jeu n'éclairent plus que ce qui bouge. Une seule lumière directionnelle dépose les ombres des personnages, des cibles et du sac sur le décor.

## Collisions et tirs
- `dist/stand-solides.js` est généré par `tools/blender/stand/solides.py` à partir des objets visibles.
- Les tirs passent entre les sacs et la tablette, et au-dessus du grillage des boxes ; ils ne s'arrêtent que sur de la matière.
- Depuis les cinq voies, debout ou accroupi, aucun volume ne gêne le tir vers les emplacements de cibles.
- Les panneaux de distance 10, 15 et 20 m ont été écartés vers les murs : accroupi dans une voie de bord, ils masquaient les cibles latérales extrêmes.

## Écran et HUD
- L'écran de séance, au-dessus du râtelier, est entièrement dégagé.
- Le bilan « Temps / Points » recouvrait le portrait du compagnon et la jauge de vie : il se place maintenant dessous, sur ordinateur comme sur téléphone (`range-armory.css`).

## Mesures et contrôles
| Contrôle | Résultat |
|---|---|
| Décor | 450 025 triangles, deux zones ; 336 anciens maillages retirés avant le premier affichage |
| Mémoire graphique au pas de tir, iPhone 14 Pro émulé | 50 Mo (ancien stand : 74) |
| Appels de dessin au maximum, même appareil | 323 (ancien stand : 534) |
| Triangles au maximum, même appareil | 571 000, passe d'ombre comprise (ancien stand : 366 000) |
| Collisions | 852 volumes tirés du décor visible, plus le sac de frappe |
| Circulation | pas de tir, râtelier, porte, brasero, établi et tour du sac atteints à pied |
| Vrai jeu | stand, exercice lancé, arène et laboratoire de NOX démarrent sans erreur de page |
| `tests/518-stand-decor.test.mjs` | 7 sur 7 |
| Autres tests touchés (145 fichiers) | mêmes échecs qu'avant la refonte, aucun nouveau ; `354-dual-pistols` épuise la mémoire et échoue aussi sur la version précédente |

Rendu logiciel seulement : aucune cadence mesurée, aucun essai sur iPhone, Mac, Dell ou casque réels, ni avec une vraie manette ; les sons n'ont pas été écoutés.

## Fichiers
- `dist/stand-decor.js` (chargement, retrait de l'ancien décor, reflets, brasero), `dist/stand-solides.js` (collisions), `dist/m18-rendu.js` (lecture des zones, partagé).
- `dist/assets/stand/` : `<zone>.bin.gz`, lightmaps, panoramas, affiches, `cible.glb`, et leurs versions ASTC pour téléphone.
- `tools/blender/stand/` : chaîne complète, voir son `README.md`.
- `?decor=ancien` affiche l'ancien stand, qui sert aussi de repli si un fichier manque. Avec `?renderer=webgpu`, l'ancien stand est conservé.
