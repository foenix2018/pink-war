# SE-03 Sentinel : modèle Blender d'après la planche (17 décembre 2026)

Demande : « Reprends sentinelle dans le jeu et fais-le à la perfection avec Blender, fidèlement au modèle » (planche « SENTINELLE_S-03 »).

## Fidélité à la planche

| Planche | Modèle |
|---|---|
| Unité lourde de suppression, 4,40 m | Hauteur 4,40 m (antenne comprise) |
| 8 missiles : 2 pods × 4 tubes | Pods gauche / droit au-dessus des épaules, 2 × 2 tubes chacun (anneau rouge, ogive rouge) |
| 4 canons : 2 par bras | Bloc d'avant-bras, deux tubes par bras, bagues de bouche rouges |
| Pieds chenillés | Deux chenilles de 1,7 m, 26 patins chacune, barbotins et galets animés |
| Optique centrale bleue au repos, rouge en attaque | Œil central : bleu en patrouille, ambre en recherche, rouge engagé |
| Point faible : module dorsal / lance-missiles | Module dorsal à cœur orange lumineux, nœud `Dorsal` |
| Acier gris usé, lueurs rouges, « SE-03 » et emblème au plastron | Textures procédurales (usure, rouille, crasse), texte « SE-03 » et emblème PW/ORDRE en relief |

## Chaîne

- Générateur : `tools/blender/se03_sentinel.py` (Blender 5.3 en module Python) → `dist/assets/enemies/se03-sentinel.glb` (≈ 38 400 triangles, 2,7 Mo, 4 textures JPEG).
- Animations (pistes NLA) : `Idle` 4 s, `Move_Tracked` 1,6 s (chenilles en boucle), `Fire_Cannons` 1,25 s (recul des tubes), `Fire_Missiles` 1,8 s (pods inclinés), `Hit` 0,7 s, `Shutdown` 2,4 s (jambes en IK, pieds au sol).
- Rig rigide (pas de peau) : hanches, torse, tête, cuisses / tibias / pieds, épaules, avant-bras, tubes, pods.

## Intégration

- `sentinel-mk9.js` : API inchangée (`createSentinel` → `root`, `state`, `update`, `damage`, `muzzles`, `pods`), plus `preview` et `modelReady`. Le GLB est chargé une fois (`loadSE03`), cloné par Sentinel ; le modèle procédural reste affiché le temps du chargement, puis sert de repli si le fichier manque.
- Points de tir et éclats de bouche suivent les nœuds `Muzzle_*` / `Tube_*` du modèle ; les 52 patins sont un seul `InstancedMesh`.
- Choix d'animation : déplacement → `Move_Tracked`, tir → `Fire_Cannons` ou `Fire_Missiles` en alternance, impact → `Hit`, mort → `Shutdown`.
- `scene.js` précharge le modèle et transmet `hitAt`. Galerie : vue de face corrigée (`front:true`), aperçu qui enchaîne les six animations.

## En jeu : en complément du SE-04 (demande « Non, tu le mets en complément »)

Le SE-04 « Sentinel lourd V3 » n'est ni modifié ni retiré ; une SE-03 s'ajoute à côté de lui :

| Lieu | SE-04 (inchangé) | SE-03 ajoutée |
|---|---|---|
| Chapitre 6, coulée | (0 ; 56) | (−8 ; 60) |
| Chapitre 7, cour 3 | (62 ; −2) | (56 ; 6) |
| Chapitre 8 | rondes des tours | quai (36 ; 72) |
| Chapitre 10, esplanade | (10 ; 40) | (2 ; 48) |
| 19 bis, salle des sentinelles | `sentinelle` | `sentinelle-se03` (338,4 ; +5,4), 470 PV comme le SE-04 de la salle |
| Arène forteresse | — | une par vague à partir de la vague 3, à la place du premier PO-07 / SY-05 |

Emplacements contrôlés contre les collisions au sol de chaque niveau (rayon 1,8 m).

- `enemies.js` fabrique la SE-03 pour les chapitres (`form:'sentinel'`) à partir de `createSentinel`.
- `ligne9-mission.js` `configureUnit` : 1 200 PV, à distance, 1,5 m/s.
- `enemy-combat.js` : zones d'impact à la taille du modèle (optique à 3,86 m, torse, bras, jambes ; **module dorsal et deux pods = points faibles ×2,8**, optique ×3, membres ×0,65), point de vue à l'optique, tirs depuis les vraies bouches des canons (2 par bras) ou les tubes des pods.
- Avant, la Sentinelle de l'arène gardait les zones d'un robot de 2 m (tête à 1,88 m, tête ×5) : changement d'équilibre volontaire.

## Limites

- Rendu logiciel seulement (SwiftShader) ; aucun essai iPhone, Dell, Quest ni MacBook ; cadence non mesurée.
- Les chapitres n'ont pas été rejoués à la main : emplacements vérifiés par collisions, fabrique vérifiée dans une page de test, salle du 19 bis par simulation de tirs.
- Test : `tests/468-se03-sentinel.test.mjs`.
