# Pink Wars : passe de fluidité par niveau

Base de production : `9088cea898d8d9cc35ced3af996d1e369849062d` (JANUS).
Lot local cumulatif : socle Mac, PC et iPhone dans les 20 chapitres et les modes du moteur de jeu, plus les optimisations de décor spécifiques aux niveaux 7 et 8. Pas de profilage exhaustif zone par zone hors N7/N8.

## Protocole reproductible

- Tester la vraie entrée de campagne. Garder la même résolution, le même côté de sauvegarde, le même point de vue et le même mode graphique avant/après.
- Relever les appels de dessin et les triangles soumis, sans assimiler ces compteurs à des FPS. Tester l’immobilité, la marche, un virage rapide, une transition de zone et une scène de combat.
- Distinguer une régression CPU (recherche de visibilité, objets dynamiques, compilation) d’une régression GPU (ombres, transparence, post-traitement, pixels, géométrie).
- Comparer les captures, les collisions et les objectifs. Ne pas gagner du temps en supprimant des décors validés, en réduisant la distance de vue ou en introduisant du clipping.
- Vérification matérielle encore requise sur iPhone 14 Pro, tablette Dell, MacBook M2 et Quest 3. Le rendu logiciel Chromium/WebGL utilisé ici ne mesure pas leurs FPS.

## Socle multiplateforme

- Auto, Équilibré et Ultra ajustent la définition de la scène en charge soutenue, sans modifier la taille du HUD ni couper des lumières ou ombres pour gagner des FPS. Les règles de départ et les choix d’ombre restent distincts de cette adaptation. Les modes Performance et Éco gardent leurs budgets spécifiques.
- Le seuil tient compte de la moyenne et de la fréquence des images lentes ; la remontée attend plusieurs fenêtres stables. Un onglet en arrière-plan, les réflexions hors écran, les vues stéréo, et les seconds appels dans la même image ne pilotent pas l’adaptation.
- Le moteur ne réalloue pas le canevas pour une demande de définition identique et ne redimensionne pas au milieu d’un rendu asynchrone. Les ombres de contact ne sont plus renvoyées à la carte graphique tant que leurs entités ne bougent pas ; sinon, seule la plage modifiée est transférée.
- La Galerie 3D et la visite autonome du 18 bis profitent aussi de la définition adaptative. Le terminal 3D de l’atelier conserve les repères et étiquettes en pixels CSS, avec un budget fixe pour son canevas secondaire. L’iPhone reste en WebGL 2 ; aucune modification du profil Quest.
- N3 : la reconstruction partage maintenant sa lumière directionnelle nocturne avec le gestionnaire d’ombres, corrigeant l’erreur bloquante à l’ouverture du secteur.

Dans un test de rendu WebGL exécuté avec une charge injectée de 50 ms/image, les trois profils Ultra ont réduit d’environ 43 % les pixels de scène au bout de 48 images, sans modifier la taille CSS. C’est une mesure de la réaction du moteur, pas une mesure de FPS, ni un gain de 43 % de performance. Safari sur iPhone et Mac, et les GPU de PC physiques, restent à mesurer.

## Changements localisés

**N8.** Les caisses et autres éléments opaques coûteux restent instanciés par matériau, mais les lots les plus étalés sont découpés avec une limite de groupes. Les baies d’archives cachées restent en mémoire, avec leurs collisions : elles cessent simplement d’être soumises au rendu lorsqu’aucun rayon ne peut passer par les accès, sauf à proximité pour conserver les ombres. Le profil de pluie est exact aux bords des toits et des ouvertures ; seules les gouttes réellement visibles sont transférées au moteur graphique. Le classement des sources locales est mis en cache et la transition entre sources est conservée.

**N7.** À caméra fixe, le monde garde la dernière liste de végétation visible au lieu de refaire le tri et les envois GPU à intervalle régulier. Les seuils de détail, les arbres et les distances ne changent pas. Le mouvement vertical, les virages, les déplacements rapides et les téléportations relancent le calcul. Les commandes et lecteurs ne sont redessinés qu’aux changements d’état.

## Mesures du lot

Chromium WebGL logiciel, profil bas, 840 × 550. Dix vues N8 au même angle ; trois vues N7 immobiles pendant 180 mises à jour simulées.

| N8 | Triangles avant | Triangles après | Appels avant | Appels après |
| --- | ---: | ---: | ---: | ---: |
| entree | 711 919 | 615 823 | 827 | 838 |
| quai | 434 073 | 407 409 | 236 | 237 |
| ateliers | 785 135 | 689 039 | 828 | 839 |
| centre | 792 275 | 648 131 | 456 | 461 |
| securite | 558 101 | 454 877 | 267 | 276 |
| archives | 587 215 | 580 087 | 234 | 237 |
| galerie | 606 227 | 606 227 | 454 | 459 |
| supervision | 441 001 | 437 437 | 199 | 203 |
| toit | 404 733 | 378 069 | 191 | 192 |
| sortie | 563 057 | 555 929 | 480 | 483 |

Triangles cumulés sur les vues : 5883736 → 5373028 (-8.7 %). Appels cumulés : 4172 → 4225. La galerie garde le même coût géométrique.

N7 : aucun recalcul de lot végétal à caméra fixe après le premier, tout en conservant exactement le nombre d’appels et de triangles dans les trois vues (lisière, moulin, centre). Les tests unitaires couvrent la marche, le virage, la téléportation et les changements d’état des dispositifs.

Validation de la première passe : 283 tests ciblés N7/N8 et de régression ; navigateur sans erreur de page sur les deux niveaux. Aucun résultat de FPS matériel, aucun déploiement.
