# Montagne du refuge : 1 280 m sur 1 280 à visiter

Demande : « Modélise la montagne complément où est caché le refuge, avec un vrai environnement forêt montagne que je pourrai visiter en 4x4 et avion. Au moins 1km sur 1km. » puis « Le Shaheen j'aimerai qu'il soit plus rapide, les inclinaisons mieux marqué plus réaliste ».

## Ce qu'il y a
- Un massif d'un seul tenant autour du refuge (x −640…640, z −720…560), sans écran de chargement depuis le hangar : sommet enneigé, cols, forêt, lac et ponton, tour de guet, chalet, belvédère, pont et barrage d'ORDRE au sud, la ville à l'horizon.
- Plus de 4 km de pistes, ouvertes sur toute leur largeur et élargies dans les lacets. Panneaux aux carrefours.
- La falaise du refuge est pleine : les faces jamais vues du sol avaient été retirées à la cuisson, elles sont rendues, et la montagne se raccorde à sa crête.
- La vallée d'origine (`COEUR`, x −44…44, z −14…50) garde son décor et sa grille de conduite.

## Rivière, pont et chaînes de montagnes
Demande : « Crée une rivière qui sépare depuis le refuge vesper de la planque, finit de bien modéliser les chaînes de montagne du refuge ».

- **Rivière** : 120 m d'eau d'un bord à l'autre de la carte, puis jusqu'à l'horizon. Elle passe au pied des montagnes ; Vesper et sa plaine sont sur l'autre rive. Aucun gué : le 4×4 est arrêté par l'eau, le Shaheen passe au-dessus.
- **Pont de Vesper** (x 6, z 378 → 513) : poutres d'acier, chaussée, lampadaires. On le traverse en 4×4. Le barrage d'ORDRE ferme la rive de la ville.
- **Chaînes lointaines** : 6,4 km sur 6,4 de relief creusé par l'eau, raccordé sans marche au bord de la carte. Neige, forêt, champs, route de Vesper. On les voit, on n'y va pas : la zone visitable reste de 1 280 m.
- **Baie de la planque** et panorama de la terrasse : images tirées du même décor (`vues_planque.py`). Dans la baie, la plaine est raccourcie exprès : la vitre ne montre qu'une bande étroite autour de l'horizon.
- Ordre de fabrication : `relief`, `lumiere`, `lointain`, `lieux … pont`, `ciel_libre` si le ciel change, `emballer`, `telephone`. `riviere.py` donne l'axe et le pont à tous les autres.
- Téléphone : relief lointain deux fois moins fin, 2 600 arbres au loin au lieu de 7 000. Les images `poids`, `detail`, `sol-loin`, `poids-loin` sont en ASTC 8×8, format ajouté à `m18-rendu.js`.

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
