# Pink Wars — explosions adaptatives

Base GitHub 091e43c9. Ouvrir `/enemy-destruction-lab.html` depuis le serveur du jeu. Sélectionner la source, tourner avec le doigt ou la souris et déclencher la destruction. Pour un robot, réinitialiser avant la tentative suivante. Le disque rose fixe est le socle du laboratoire.

## Intégration

La destruction lit le type du châssis et la moyenne géométrique des échelles appliquées à sa racine. Les élites gardent ainsi leur gabarit. Les machines inconnues utilisent une empreinte de 3,8 unités avant mise à l’échelle. Le profil de présentation est limité entre 0,5 et 10 unités. Les charges reprennent le rayon transmis par le jeu, actuellement 5,5 pour le SILEX et 7,5 pour l’impulsion. Ces valeurs ne modifient ni les dégâts ni les collisions.

Les flammes, la fumée, la poussière, les traînées et les éclats partagent trois lots instanciés par détonation. Les pièces de blindage, marques et lueurs des robots conservent leurs lots dédiés. La durée dépend du profil, sauf pour la poussière basse qui suit le rayon à temps égal. Les deux masques sont générés localement et conservés en mémoire CPU.

Le mix utilise deux couches par détonation avec une variation de vitesse, une atténuation par distance et un panoramique stéréo. Les retombées métalliques des robots ont leurs propres événements. Les chapitres reconstruits 1 et 2 utilisent le même profil que le reste du jeu. Un contexte dépourvu de décodage conserve les effets visuels sans synthèse de substitution. Provenance et empreintes des trois sources dans `dist/audio/blast/manifest.json`. Les métaux existants sont documentés dans `dist/audio/combat`.

## Recette

- Captures à pas fixe de 1/24 s dans le laboratoire du moteur, caméra identique par paire et résolution fixée à 768 × 432. Comparaison WebGL sur les modules de la base et de la branche. La vidéo utilise le mix Web Audio rendu séparément à 48 kHz, augmenté de 18 dB pour le visionnage. Les retombées sont aléatoires et peuvent différer du rendu.
- Chromium avec SwiftShader sous Linux, rendu WebGL et WebGPU. Profil tactile iPhone 14 Pro émulé, deux sources au déclenchement, aucune nouvelle source en mode muet, reprise après réactivation.
- Le test historique 385 attendait deux événements rupture, incompatibles avec la détonation unique du test 406. Le test 404 attendait le compteur simple du HUD antérieur aux deux modes. Les deux assertions suivent maintenant les contrats actifs.
- Les essais ne couvrent pas chaque mission en conditions réelles. Restent à valider le mix à l’écoute sur les appareils cibles, le confort en réalité virtuelle et les performances matérielles.

## Deuxième passe — refroidissement et fumée

Comparaison avec le commit 66170153, même laboratoire et mêmes réglages. La séquence des flammes utilise 32 images de 160 × 160 obtenues en intégrant la densité et la couleur à travers un volume turbulent. La source originale `art/explosion/bake.cpp` comprend les commandes de génération. Le jeu partage une seule texture locale `assets/fx/billow.webp` de 1 280 × 640 par instance du moteur Three.js, soit 3,125 Mio en RGBA8 sans mipmaps. Les masques procéduraux précédents servent de repli pendant le décodage ou si le fichier manque.

Chaque détonation avance indépendamment dans la séquence. Les flammes, la fumée et les débris ont des durées distinctes. Les particules suivent la caméra dans le monde, les projections chaudes s’allongent dans la direction de leur mouvement et leur luminosité décroît. Le reflet au sol est une approximation intégrée aux poussières. Le système ne calcule pas de simulation de fluides pendant le jeu et n'ajoute pas de lumière dynamique. Les trois lots sont réutilisés et libérés à la fermeture. Le son et les dégâts sont inchangés.

Le comparatif montre les captures du moteur WebGL à pas fixe, avec la sonde, la Brute, le SILEX et la charge à impulsion. Les essais WebGPU emploient Chromium et SwiftShader. Ils ne mesurent pas les performances des téléphones et ordinateurs cibles.

## Remplacement en jeu

Le module `activity-explosions.js` aiguille les événements du moteur vers le même rendu que la destruction des châssis. Il ne modifie aucune donnée de simulation. Le nom historique de l’export `createGrenadeExplosionV4` reste compatible avec les pages existantes.

- Un impact de zone transmet le rayon exact du projectile, y compris au stand après le délai de trajet. Le contact d’une grenade laisse la détonation à son événement dédié. En réalité mixte, le moteur émet uniquement le contact.
- Les impulsions de Gaby et Cara utilisent respectivement 3,2 et 3,8 unités. Les tourelles utilisent 3 unités. Les événements PRIME transportent leur propre rayon.
- Lors d’une chute, seul le châssis déclenche sa détonation à l’arrivée au sol. Dans les scènes à retrait immédiat, la destruction utilise directement la position du personnage. Cerbère et les unités du front du chapitre 19 conservent leur animation et leur modèle propres.
- Les impacts ordinaires et les marques sur les matériaux restent distincts. Suppression des anneaux de choc, des doubles flashes et des doublages synthétiques. Le budget des effets de contact passe de 308 à 296 instances et de quatre à trois lots. Le groupe des détonations d’activité est limité à deux explosions simultanées en profil réduit et quatre en profil normal, en plus du groupe dédié aux châssis.

### Vérifications du remplacement

Comparaison avant/après des modules de contact et d’explosion sur la scène du laboratoire avec la révision 4f011833. Images de 768 × 432 à 160 ms, caméra identique, rayons de 1,8 et 5 unités. Le cercle fixe du socle appartient au banc de rendu. Vérifications WebGL et WebGPU sous Chromium Linux avec SwiftShader et essai de l’audio en émulation tactile. Lancement de la page des compagnons en WebGL et sélection des deux protagonistes.

135 tests ciblés réussis. L’assertion du test 339 sur le contexte de jeu passé au laser reflète maintenant la signature déjà utilisée en réalité mixte et vérifie aussi le raccordement des explosions. Trois échecs hors périmètre reproduits sur la révision de départ restent ouverts dans les tests élargis. Ils concernent la largeur d’une enseigne, un ancien libellé du menu AT HOME et l’import de m01-recorded-audio.js par le test d’ambiance.

## Impacts laser sur les ennemis

Base de comparaison `fc243e3`. La branche `jeu/impact-laser-ennemi` ajoute une décharge courte au premier contact direct du projectile. Les boucliers, les coups de lame, les projectiles de zone et la détonation finale gardent leurs effets propres. Un tir renvoyé par la lame peut produire la décharge lorsqu'il atteint un ennemi.

- `projectile-contact.js` identifie les acteurs et les cibles de mission touchés. La normale visuelle suit le sens inverse de la vitesse. Le point vient du volume de collision effectivement traversé. La simulation des dégâts et le traitement des missions sont inchangés.
- `laser-fx.js` transmet la couleur du faisceau. L'éclat blanc s'éteint en 135 ms, la vapeur en 250 ms et les traînées en 380 ms au maximum. `combat-fx.js` conserve les petits fragments matériels. Le gabarit du châssis, la puissance et l'arme déterminent la taille. Chaque plomb du M–12 produit une gerbe réduite.
- `enemy-laser-burst.js` fabrique les quatre masques d'un atlas RGBA de 256 × 256 en mémoire. Un seul lot de géométrie dynamique avec test de profondeur regroupe les impacts. Le profil normal réserve 12 places et 19 jets par place. Le profil réduit, les écrans multitactiles et Quest en réservent 6 avec 10 jets par place. Les lumières existantes sont réutilisées. Aucune ressource externe ajoutée.
- Dans `/enemy-destruction-lab.html`, choisir un robot puis GHJU ou LYLU pour comparer les tirs. Le curseur règle les dégâts indépendamment. Le bouton de désactivation permet de comparer avec la destruction du robot. La page réutilise le son de tir et l'impact métallique du jeu.

### Validation

- `node --test tests/enemy-laser-impact.test.mjs` valide les neuf cas de tir, filtrage, effet sur les cibles de mission, simulation XR, changement de secteur, couleur, dimension et libération des ressources.
- Sur 110 tests ciblés, 103 réussites. Sept échecs reproduits sur la base de départ dans la progression des vagues XR, la cadence et l'audio des ennemis, ainsi que les collisions du mobilier des niveaux 14, 18 et 20.
- Comparatif WebGL en 960 × 540 par vue à 50 ms du contact. Caméra fixe identique par paire, pas de 1/60 s, tir simulé par ArenaGame et rendu du laboratoire sur REC-01 et BR-11 V4. Vidéo en vitesse réelle puis au quart de la vitesse, bande-son issue des modules Web Audio du jeu montée séparément.
- Chromium Linux avec SwiftShader en WebGL 2 et WebGPU. Les commandes du laboratoire ont été exercées en émulation tactile. Les essais ne couvrent pas chaque mission et ne mesurent pas la cadence sur matériel Apple ou Quest.

## Réaction du blindage en jeu

- Le rendu laser commun reçoit l'identifiant de la cible validée par la simulation. Il recherche la plaque visible sur un court segment autour du contact. Le tir déclenche aussitôt sa décharge. Quand la recherche visuelle doit être répartie sur plusieurs images, la trace de chaleur se pose dès que le maillage est prêt.
- Les maillages articulés utilisent les transformations du squelette à l'impact pour projeter les fissures. La trace réutilise le squelette du modèle pendant sa combustion. Elle s'éteint en trois secondes au plus et est libérée au retrait de la cible ou au changement de secteur. Limite de trois traces en profil compact et de six ailleurs.
- La direction du choc, la zone touchée et la masse du robot modulent le recul. La Brute réagit à l'épaule avec le pivot de son armature de siège. Le stand emploie le même impact pour ses plaques et leur animation de bascule.
- Couverture via le rendu commun de la campagne, du Creuset, de l'arène, du stand et de la VR à l'échelle de la pièce. Les cibles scénarisées et les tourelles sont reliées à leur modèle. Les boucliers et les munitions explosives gardent leur effet dédié.
- Le test `tests/armor-contact.test.mjs` déclenche un tir de l'arène. Il vérifie l'identifiant, la réaction, le filtre du bouclier, l'attache au modèle et la libération de la trace.
