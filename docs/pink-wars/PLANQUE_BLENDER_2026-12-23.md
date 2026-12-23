# La planque — refonte Blender du décor (23 décembre 2026)

Demande : les mêmes règles que les chapitres 18, 1 et 2 (ombres, lumière, textures, cohérence de l'environnement, modélisation dans Blender), sans toucher au scénario. Puis, en cours de route : « ça reste un refuge post apo », pas de bois dehors, une passerelle en alu ; « ça doit sentir la vie, mais surtout un refuge de survivant, soldats ».

Images : `PLANQUE_BLENDER_AVANT_APRES.jpg` (mêmes pièces, vrai jeu, rendu logiciel) et `PLANQUE_BLENDER_COUPE.jpg` (vue de plan).

## Ce qui change
- Dix-huit zones refaites dans Blender : appartement, suites et salle de sport, armes et atelier, commandement, clinique, dortoir, réfectoire, salle de repos, école / bureau / archives / atelier de survie, bibliothèque, rue des Passerelles, coursives et logements, terrasse et bar, cour et cerisier, armurerie et tenues, quai de départ, couloir technique et lac, grotte.
- **Dehors, plus de bois** : tabliers de tôle d'aluminium larmée et caillebotis modélisés, escaliers et garde-corps tubulaires, toitures et bardages de tôle ondulée rapiécée ; la bibliothèque porte au pochoir « ON RESTE ENSEMBLE ». Poste de garde en sacs de sable, filet de camouflage, bivouac autour d'un fût percé, couchages de l'équipe de garde sous bâche.
- **Dedans** : béton peint usé, planches de récupération, lampes de chantier, toile kaki. Les paysages encadrés cèdent la place au tour de garde, aux rations du jour, aux consignes d'alerte et à la carte des secteurs.
- **La vie** : cuisine et tables mises, linge qui sèche, cultures en bacs d'acier, tennis de table sur une porte blindée, école, mur des absents (silhouettes seulement, aucun visage) avec plaques et bougies.
- Lumière **cuite** par Cycles, peu lumineuse : lightmap pour les grandes surfaces, éclairage par sommet pour les détails, un panorama par zone pour les reflets.
- Les objets du jeu restent mobiles et inchangés : portes, ascenseurs, écrans d'atelier, tenues, NOX-1, GAB-1, CAR-14, compagnons, plan lumineux du briefing.

## Collisions et circulation
- `dist/planque-solides.js`, généré par `tools/blender/planque/solides.py` : volumes tirés des objets visibles.
- 36 des 37 postes d'interaction sont atteints à pied par GHJU et par LYLU, les mêmes qu'avant la refonte (`nav.mjs`).
- Les zones sont chargées pendant l'écran de chargement, mais seules celles que l'on peut voir sont dessinées (`dist/planque-decor.js`) : porte fermée, pièce non dessinée.

## Téléphone
La première visite complète sur iPhone émulé montait à 448 Mo de mémoire graphique et 1,67 million de triangles. Corrigé, en partie pour tous les décors Blender :
- affiches, écrans et photos en ASTC, une seule texture partagée entre les pièces (elles occupaient 230 Mo) ;
- sommets distants de moins de 5 mm réunis (`allege`, `resserre` dans `decor-compact.js`), un quart de mémoire en moins ;
- planque seulement : au-delà de 6 m puis de 18 m, chaque morceau passe à une liste de triangles sans chanfreins ni petites pièces (`eloigner`) ;
- Tony : les expressions ne sont gardées que sur le visage, et il n'est plus dessiné à travers les planchers ; tenue civile : 8 expressions utilisées gardées sur 34.

## Mesures et contrôles
| Contrôle | Résultat |
|---|---|
| Mémoire graphique, visite de toute la planque, iPhone 14 Pro émulé | 197 Mo au maximum (ancienne planque : 187), 157 Mo sans avoir rencontré Tony |
| Vue la plus lourde, même appareil | 758 000 triangles et 959 appels de dessin (ancienne : 847 000 et 925) |
| Premier affichage de l'appartement | 34 Mo (ancienne : 72) |
| Chapitre 2 / chapitre 1, à l'arrivée, même appareil | 182 → 120 Mo / 140 → 135 Mo |
| Décor sur ordinateur | 2,77 millions de triangles au total, au plus douze zones dessinées |
| Collisions | 1 286 volumes ; 36 postes atteints sur 37, comme avant |
| Tests de la planque (259 fichiers) | mêmes 41 échecs qu'avant la refonte, aucun nouveau |
| Tests des décors Blender communs (43 fichiers) | mêmes 2 échecs qu'avant, aucun nouveau |
| `tests/517-planque-decor.test.mjs` | 8 sur 8 |

Rendu logiciel seulement : aucune cadence mesurée, aucun essai sur iPhone, Mac, Dell ou casque réels, ni avec une vraie manette ; les sons n'ont pas été écoutés.

## Fichiers
- `dist/planque-decor.js` (zones, visibilité), `dist/planque-coupe.js` (retrait de l'ancien décor), `dist/planque-solides.js` (collisions), `dist/m18-rendu.js` (lecture des zones, partagé).
- `dist/assets/planque/` : `<zone>.bin.gz`, `<zone>-lm.webp`, `<zone>-env.webp`, et leurs versions ASTC pour téléphone.
- `tools/blender/planque/` : chaîne complète et contrôles, voir son `README.md`.
- `?decor=ancien` affiche l'ancien décor.
