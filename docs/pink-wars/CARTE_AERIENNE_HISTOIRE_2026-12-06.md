# Menu Histoire — carte aérienne

Demande du 6 décembre 2026 : le menu de sélection de mission du mode Histoire devient une carte aérienne que l'on balaie ;
un point par zone de niveau ; une carte par chapitre ; balayage gauche/droite = chapitre, haut/bas = zone. Réponses retenues :
un point = une zone qui démarre au point de contrôle de ses étapes ; image aérienne dessinée (pas de rendu 3D) ; tout est
libre, les états sont affichés ; la carte **remplace** la liste des chapitres.

## Ce que fait le menu

- **Cartes dans l'ordre** : Préquel, chapitres 01 à 20, Opération Brèche (22 cartes). Les cinq actes sont un fil d'Ariane en haut
  (toucher « III » = premier chapitre de l'acte III) ; une graduation de 20 repères colorés indique l'état de chaque chapitre.
- **Gestes** : glisser ← → change de chapitre, ↑ ↓ choisit la zone (on « monte » dans le chapitre) ; molette (Maj = chapitre),
  flèches du clavier, boutons ‹ › ▴ ▾, toucher un point pour le choisir, toucher le point choisi (ou Entrée) pour jouer.
  Le bouton ENSEMBLE revient à la vue complète du chapitre.
- **États** (couleurs des points) : terminé, checkpoint sauvegardé, non parcouru. Un chapitre terminé a tous ses points terminés ;
  pour les chapitres 9 à 20, le point de contrôle enregistré (étape) colore les zones déjà franchies, la zone en cours et les suivantes.
  Les chapitres 1 et 2 lisent l'étape de leur propre sauvegarde. À l'ouverture d'un chapitre, la zone du checkpoint est choisie.
- **Lancement** : choisir une zone ramène au lobby avec « JOUER LE CHAPITRE NN · DÉPART : ZONE ». La fiche de zone prévient quand le
  départ **remplace** le point de contrôle actuel du héros.

## Données et images

| Fichier | Rôle |
| --- | --- |
| `tools/build-story-map-data.mjs` | génère `dist/story-map-data.js` depuis les layouts de niveau (zones, salles, liaisons, étapes) ; `--check` via le test |
| `dist/story-map-data.js` | **généré**, ne pas modifier à la main : emprise, rectangles, tracés, points `{étape, zone, objectif, position}` |
| `tools/build-story-map-images.mjs` | rend `dist/art/story-map/chapter-NN.webp` (≈ 50–160 Kio chacune, ≈ 2 Mo en tout) ; sert `dist/` en local, pilote Chromium (WebGL logiciel) |
| `tools/story-map-paint.js` | module navigateur du rendu : sol 2D texturé + volumes 3D vus du dessus (three, build WebGL local) |
| `dist/story-map-model.js` | logique pure : cartes, états, caméra, interprétation des gestes (testée sous Node) |
| `dist/story-start.js` | écriture du point de contrôle de départ de zone |
| `dist/story-map.js`, `story-map.css` | interface SVG + images, remplace la section `#story-chapters` |

Les images sont des **rendus aériens** de la **géométrie de collision réelle** du niveau (bâtiments, murs, dalles, passerelles,
falaises, troncs), à la même emprise que les points : ils se posent exactement dessus au niveau du sol. Elles ne sont pas générées
par IA et ne sont pas des captures du moteur du jeu. Le rendu combine :

- un **sol peint** (bruit multi-échelle, taches, fissures, débris, joints de dalles, caillebotis des plateformes, bitume et axe
  pointillé des routes, ombres de contact au pied des murs), de teinte propre à l'ambiance : urbain, forêt (7), jardins (9),
  souterrain (2, 5), laboratoire (13 à 20) ;
- des **volumes 3D** vus du dessus avec une légère inclinaison (16°) : soleil bas et ombres portées, ciel froid, lumière d'appoint,
  toitures texturées avec acrotères et groupes techniques, façades à fenêtres (certaines éclairées), arbres en houppiers ;
- une brume légère, un étalonnage, un halo discret aux points de zone, une vignette et un grain fin.

Les points sont exacts **au niveau du sol** ; avec l'inclinaison, une plateforme haute de 10 m apparaît décalée d'environ 3 m vers le haut
de l'image (le point reste sur son sol, pas sur le toit). Les volumes sous le niveau 0 sont ignorés.

Chapitre 2 : seules les salles de l'enclave et de la tour sont dessinées (pas de géométrie de collision exploitable hors du jeu),
d'où un grand vide entre les deux ; chapitre 3 : obstacles ajoutés après l'ouverture des portes uniquement. Une image absente
retombe sur le plan vectoriel. Régénérer : `node tools/build-story-map-data.mjs` puis `NODE_PATH=$(npm root -g) node tools/build-story-map-images.mjs [chapitres]`
(≈ 1 min par chapitre sous rendu logiciel ; `TILT=0` donne une vue strictement verticale).

## Départ à une zone — ce qui est possible

- **Chapitres 9 à 20** : leur moteur reprend à l'étape inscrite dans le point de contrôle
  (`pink-wars-mNN-checkpoint-vK-<héros>` : `{version:1,stage,done:[ids des étapes passées]}`). La carte écrit ce point de contrôle au
  lancement puis ouvre le chapitre avec `resume=1` ; la première zone efface le point de contrôle (départ à zéro). Même étape : le
  point de contrôle réel est conservé. Vérifié dans le vrai jeu : chapitre 12, zone « Dôme de Résonance » → étape 8 « Résister à
  l'assaut majeur », 8 objectifs déjà validés, joueur dans la zone.
- **Chapitres 1 à 8** : **pas de départ par zone.** Ils n'ont pas de point de contrôle par étape (sauvegardes absentes ou propres à
  chaque moteur : camion du chapitre 3, ouvrants, séquences). La carte les montre et les décrit, mais « jouer » démarre au début.
  Les ajouter demande une reprise propre dans chaque moteur, à traiter chapitre par chapitre.
- **Opération Brèche** : schéma en trois lieux nommés par son descriptif (aucun plan existe) ; départ au début.
- **Préquel** : ouvre le dossier de Mara Voss, comme avant.

## Vérifications

- `tests/story-map.test.mjs` (11 tests) : données à jour, une image par chapitre au bon rapport largeur/hauteur, points dans l'emprise et
  ordonnés, départ de zone réservé aux chapitres 9 à 20, point de contrôle accepté par la règle de reprise de chacun des 12 chapitres,
  états des points, gestes, ordre de navigation, caméra, branchement du lobby. `tests/374-heritiers-du-silence.test.mjs` adapté.
- Navigateur (Chromium sans tête, 393 × 852 tactile et 1280 × 800) : balayages gauche/droite/haut, flèches, retour au lobby avec libellé,
  lancement vers `niveau12.html?…&resume=1` avec le point de contrôle écrit, aucune erreur de console.
- **Aucun essai sur iPhone 14 Pro, MacBook M2, Dell ni casque Quest.** Les captures sont faites sous rendu logiciel ; la sensation du
  balayage au doigt et la lisibilité des images en plein soleil restent à valider sur appareil.
