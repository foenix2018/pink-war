# Recherche : archives, plans pour NOX, armes et accessoires dans les niveaux

Demande : « Rajoute un travail de recherche dans les niveaux en quête d'éléments pour améliorer le lore, l'histoire, des plans pour améliorer NOX. Les armes, les accessoires. »

## Ce qui existe

**54 trouvailles**, définies dans `dist/research-finds.js` :

| Sorte | Nombre | Rôle |
|---|---|---|
| Archive | 32 | Au moins une par chapitre (1 à 20) ; deux aux chapitres 1 à 5 et 15. Les chapitres 9 à 14, qui n'avaient aucun document, en reçoivent une chacun. |
| Pièce de corps | 5 | Servos de jambes, gyroscope de bassin, noyau à refroidissement passif, régulateur haute tension, antennes longue portée. |
| Arme | 9 | NOX (4) : bras-canon VORTEX AR-7, carabine SILEX-40 VESPER, carabine THORN, bobine VOLTIS IEM. GHJU (2) : chargeur à ouverture rapide (ch. 4), sangle à trois points (ch. 12). LYLU (3) : ressort de percuteur (ch. 5), culasse allégée (ch. 8), culasse à verrou rapide (ch. 13). |
| Accessoire | 8 | NOX (4) : ceinture de chargeurs, bandoulière, semelles à griffes, plaque dorsale. GHJU (2) : genouillères de maintenance (ch. 5), gilet d'évacuation (ch. 14). LYLU (2) : semelles de sentier (ch. 7), harnais de réparateur (ch. 16). |

Les plans pour NOX n'existent qu'à partir du chapitre 6 (personne ne le connaît avant). Les plans de GHJU et de LYLU commencent au chapitre 4 et ne parlent jamais de NOX.

### Plans de GHJU et de LYLU

Un plan de héros **n'a rien à installer** : il est actif d'office, dès qu'il est retrouvé, pour le héros qu'il vise (champ `for`). Le monde est partagé : un plan trouvé en jouant l'autre héros est rangé et sert dès qu'on joue celui qu'il vise. Effets lus par le jeu normal (`nano-forge.js`, `applyHeroGear`) : vitesse et saut (`speedMul`, `jumpMul`), délai de glissade (`slideCooldownMul`), durée de recharge (`nanoWeapon`). Plafonds : recharge −25 %, glissade −25 %, vitesse +6 %, saut +10 %. Facteurs retirés avant d'être réappliqués (pas de cumul). Aucun effet en mode créateur ni hors campagne. La sphère commente à la lecture (`heroNote`), sous le nom **GAB-1** ou **CAR-14** seulement. Valeurs d'exercice, pas un équilibrage validé en jeu. Les archives des chapitres 1 à 14 ne disent jamais la parenté des sphères ni « NOX » avant sa découverte (tests `455` et `456`).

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

## Plans d'arme visibles sur l'arme (GHJU et LYLU)

Les cinq plans d'**arme** de héros changent aussi le modèle de l'arme (`dist/weapon-gear-models.js`, branché dans `setWeaponParts` de `weapons.js` via `game.weapon.gear`, fabriqué par `nanoWeapon`). Ils se voient en main, à l'établi, au dos et dans le stand ; les accessoires (genouillères, gilet, semelles, harnais) agissent sur le corps et n'ont pas de pièce d'arme.

| Plan | Héros | Pièce posée |
|---|---|---|
| Chargeur à gorge élargie | GHJU | Base de chargeur évasée sous le point le plus bas de l'arme, liseré rose, languette de tirage. |
| Sangle à trois points | GHJU | Brin avant et arrière à gauche, œillets chromés, boucle de réglage rose, surpiqûre claire. |
| Ressort de percuteur | LYLU | Bouchon de culasse à ressort apparent (cinq spires bleues), à l'arrière, côté droit. |
| Culasse allégée | LYLU | Plaque évidée à trois fenêtres, masse mobile bleue visible derrière, côté droit. |
| Culasse à verrou rapide | LYLU | Poignée d'armement à anneau et levier de verrouillage, repères bleus, côté droit. |

Les pièces sont **posées d'après la mesure réelle du modèle monté** (`probeWeaponModel` : boîte, point le plus bas, surface latérale), pas d'après un cadre théorique : un pistolet, une carabine et un fusil à pompe n'ont pas la même carcasse. Pistolets jumeaux : une pièce par pistolet (le gauche est en miroir). Corps à corps : aucune pièce. Aucune lumière dynamique, aucune ombre ajoutée ; le liseré est rose pour GHJU, bleu pour LYLU.

Visionneuse : `armes.html?weapon=3&character=ghju&gear=n04-chargeur-rapide,n12-sangle&angle=1.57&zoom=1.5` (`angle`, `elev`, `zoom` pour le point de vue). Test `tests/457-armes-plans-heros.test.mjs` (5 tests).

Limites : mesuré en rendu logiciel sur le pistolet VX-9, le NEXUS V9 et la THORN seulement (images) ; les autres armes passent le test de position, pas la vérification à l'œil. Le chargeur évasé suit le point le plus bas de l'arme, pas un vrai puits de chargeur : sur les armes dont le chargeur est loin de la poignée, il se pose sous la poignée.

## Des humains ont accepté de servir ORDRE (17 décembre 2026)

Décision de l'auteur, inscrite dans la bible (`BIBLE_NARRATIVE_V2_HERITIERS_DU_SILENCE.md`, section Directoire) : les soldats, gardes et agents humains du Directoire **se sont engagés de leur plein gré** : ni conscrits, ni manipulés, ni sous emprise. Six archives la portent : fiche d'engagement (ch. 3), lettre d'un garde (ch. 4), affiche de recrutement (ch. 8), enquête sur les motifs d'engagement (ch. 10, « engagés sous contrainte : 0 % »), registre de désengagement (ch. 14, 3 départs sur 2 140 : « la porte est ouverte, ils sont restés »), serment annoté (ch. 17). Trois échanges des chapitres 10, 11 et 14 (`story-depth.js`) font dire aux héros que tirer sur eux est un acte plus lourd, pas impossible. Un seul texte contredisait la règle (« Tous les agents du Directoire ne savent pas ce qu'ils servent », chapitre 2) : il devient « ont signé. Certains relisent enfin ce qu'ils ont signé ». L'agent du chapitre 2 à qui on a parlé d'« affectation de travail » est conservé : il a été trompé sur une mission, pas sur son engagement.
