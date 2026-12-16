# Recherche : archives, plans pour NOX, armes et accessoires dans les niveaux

Demande : « Rajoute un travail de recherche dans les niveaux en quête d'éléments pour améliorer le lore, l'histoire, des plans pour améliorer NOX. Les armes, les accessoires. »

## Ce qui existe

**39 trouvailles**, définies dans `dist/research-finds.js` :

| Sorte | Nombre | Rôle |
|---|---|---|
| Archive | 26 | Au moins une par chapitre (1 à 20) ; deux aux chapitres 1 à 5 et 15. Les chapitres 9 à 14, qui n'avaient aucun document, en reçoivent une chacun. |
| Pièce de corps | 5 | Servos de jambes, gyroscope de bassin, noyau à refroidissement passif, régulateur haute tension, antennes longue portée. |
| Arme | 4 | Bras-canon VORTEX AR-7, carabine SILEX-40 VESPER, carabine THORN, bobine VOLTIS IEM. |
| Accessoire | 4 | Ceinture de chargeurs, bandoulière de chargeurs, semelles à griffes, plaque dorsale. |

Les plans pour NOX n'existent qu'à partir du chapitre 6 (personne ne le connaît avant). Les archives des chapitres 1 à 14 ne disent jamais la parenté des sphères ni « NOX » avant sa découverte (tests `455` et `456`).

## Comment ça se joue

1. **En niveau** : chaque trouvaille est une **tablette** posée près d'un point de reprise du parcours, avec le visuel des plans nano (« ARCHIVE · DOCUMENT À LIRE » ou « PLAN NOX · PIÈCE POUR NOX »). On la ramasse en s'en approchant, comme un plan nano. Une notification annonce « Rangé au dossier de recherche ». Rien n'est lu pendant le combat.
2. **Sauvegarde** : clé `pinkwar.research.v1`, **commune aux deux héros** (le monde est le même). Une trouvaille ne se ramasse qu'une fois ; elle ne revient pas. Pas de tablette en essai Créateur, ni sans stockage, ni hors campagne (arène, stand de tir).
3. **À la planque** : l'établi de NOX a deux nouvelles entrées, **« Dossier de recherche »** (lecture, précédent / suivant) et **« Équipement de NOX »**.
4. **Équipement** : un plan de corps s'ajoute aux autres ; une arme ou un accessoire **remplace** le précédent ; un second appui retire. Chaque plan demande une **étape de réparation** minimale (par exemple étape 5, jambe gauche, pour les servos) : tant que NOX n'est pas assez réparé, le plan reste rangé.
5. **Effet** : **le laboratoire de NOX est le seul endroit qui lit l'équipement** (saut, vitesse, délai de glissade, durée de recharge, armes portées en plus de celle de départ). Plafonds : saut +25 %, vitesse +12 %, glissade −40 %, recharge −35 %. L'arène, le stand de tir et la campagne ne le lisent pas.

## Où sont posées les tablettes

`tools/build-research-sites.mjs` lit les **vrais points de reprise** de chaque chapitre (`STAGES` / `START` des fichiers de plan) et en retient trois, décalés de 2,4 m ; il écrit `dist/research-sites.js` (ne pas modifier à la main). `placeNanoPlan` écarte ensuite les murs et les surplombs ; un point qui ne se pose pas est sauté, le suivant est essayé. Chapitre 5 (Ligne 9) : même chemin que les autres. **Chapitre 7 (forêt)** : moteur propre ; ses deux tablettes sont posées à la main dans la chambre du relais, à côté du plan spectral (`foret.js`).

## Limites

- **Emplacements non vérifiés à l'image** : j'ai testé la pose sur un terrain plat (les 19 chapitres reçoivent leurs tablettes) et sur les vrais points de reprise, mais je n'ai pas regardé chaque niveau pour confirmer que chaque tablette est bien visible et accessible. Les deux tablettes du chapitre 7 sont placées à 1 à 1,5 m du plan spectral, sans contrôle de la géométrie de la grotte. Rendu logiciel seulement.
- **Seul le laboratoire lit l'équipement.** Faire jouer les plans dans l'arène ou en campagne demande de décider quelles règles ils changent.
- **Armes et accessoires pour NOX seulement.** Je n'ai pas ajouté de pièces d'arme pour GHJU et LYLU : la demande disait « des plans pour améliorer NOX. Les armes, les accessoires », que j'ai lue comme des armes et accessoires de NOX. À corriger si tu voulais aussi ceux des héros.
- Les effets sont des **valeurs d'exercice**, pas un équilibrage validé en jeu.
- Aucun essai sur iPhone, Dell, Quest ni MacBook.

## Tests

`455-recherche-trouvailles` (10) : catalogue, canon, sauvegarde, équipement, emplacements, pose et ramassage dans `ArenaGame`, chapitres 1 à 20, planque, laboratoire. `388-nano-forge`, `449-nox-laboratoire`, `445`, `446`, `447`, `448`, `450` passent toujours.
