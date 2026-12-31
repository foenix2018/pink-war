# Montagne du refuge : 1 280 m sur 1 280 à visiter

Demande : « Modélise la montagne complément où est caché le refuge, avec un vrai environnement forêt montagne que je pourrai visiter en 4x4 et avion. Au moins 1km sur 1km. » puis « Le Shaheen j'aimerai qu'il soit plus rapide, les inclinaisons mieux marqué plus réaliste ».

## Ce qu'il y a
- Un massif d'un seul tenant autour du refuge (x −640…640, z −720…560), sans écran de chargement depuis le hangar : sommet enneigé, cols, forêt, lac et ponton, tour de guet, chalet, belvédère, barrage ORDRE au sud, la ville à l'horizon.
- Plus de 4 km de pistes, ouvertes sur toute leur largeur et élargies dans les lacets. Panneaux aux carrefours.
- La falaise du refuge est pleine : les faces jamais vues du sol avaient été retirées à la cuisson, elles sont rendues, et la montagne se raccorde à sa crête.
- La vallée d'origine (`COEUR`, x −44…44, z −14…50) garde son décor et sa grille de conduite.

## Shaheen
| | Avant | Maintenant |
|---|---|---|
| Vitesse au large | 126 km/h | 230 km/h |
| Montée | 11 m/s | 15 m/s |
| Élan, nez bas | 5° | 34° |
| Freinage, cabré | 5° | 26° |
| Virage | 5,5° | 47° |

- L'assiette suit l'accélération réellement subie. Près du sol, dans la forêt et dans le hangar, il reste lent (29 km/h) et presque à plat.
- Vue extérieure : la caméra recule et penche un peu. Vue cockpit : l'horizon bascule. Avec « réduire les mouvements », il reste à plat.
- Garde au sol mesurée sur le modèle (nacelles à 1,77 m) : une aile au-dessus d'un talus n'empêche plus de se poser. S'il ne peut pas se poser, le jeu dit pourquoi. Il faut des appuis à moins de 48 cm d'écart.

## Fichiers
- Fabrication : `tools/blender/montagne/` (`relief`, `falaise`, `crete`, `lumiere`, `arbres`, `lieux`, `emballer`, `coeur`, `telephone`). `falaise.py` se lance en premier. Après tout changement de relief ou de lumière, relancer `telephone.py sol poids`.
- Jeu : `montagne-terrain.js` (sol, arbres, rayons), `montagne-decor.js` (rendu), `t01-vallee-terrain.js`, `sortie-terrain.js`, `sortie-monde.js`, `shaheen-arcade.js`, `shaheen-feel.js`.
- Tests : `tests/montagne-refuge.test.mjs`, `tests/shaheen-feel.test.mjs`.

## Limites
- Vérifié en rendu logiciel et par simulation des commandes. Aucun essai sur iPhone, Mac, Dell, casque ou manette ; aucune cadence mesurée ; sons non écoutés.
- Au bord de la carte, on fait demi-tour.
