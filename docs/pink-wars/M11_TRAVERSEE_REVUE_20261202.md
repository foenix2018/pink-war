# M11 · La Traversée · revue ouverte le 2 décembre 2026

## Lot 1 — Consoles de mission

Les dix anneaux de mission horizontaux ont été retirés de la scène. Les zones de déclenchement, l’ordre des objectifs, les situations de combat, les temporisations et les coordonnées de sauvegarde sont conservés. Une console fonctionnelle sur l’accotement matérialise chacun des dix points. Le bouton contextuel du jeu conserve la même action et le même rayon.

- Sortie HELIX, civils et extraction : radios AEGIS avec antenne, haut-parleur et combiné.
- Surveillance, accès crête et défense : pupitres de données avec affichage, touches et plaque.
- Relais A, B et C : sectionneurs avec poignée et gaine vers le relais. Les indicateurs des relais existants sont conservés.
- Vannes : commande hydraulique avec volant à branches, distincte des actionneurs déjà animés.

Les pièces fixes sont regroupées par cellule et matériau dans le moteur, avec matériaux adaptés à la qualité basse. Le voyant change d’état avec la mission. Les boîtiers sont hors de l’axe principal et ont chacun leur volume solide ; les dix faces avant restent accessibles à pied dans les rayons originaux. Le marquage de l’hélisurface ne sert pas au déclenchement et reste en place.

## Vérification et suite

Les tests de structure, de collisions et d’acoustique ciblés M11 passent (18 tests). Les prises avant/après utilisent la scène jouable, WebGL basse qualité, à caméra identique. Le parcours WebGL contrôlé avec les outils de test du jeu valide les dix étapes, jusqu’à l’extraction. Ce lot n’est pas une clôture du niveau.

À revoir secteur par secteur : départ HELIX et première rampe, poste civil et secours, surveillance, accès au barrage, crête et déversoirs, contre-attaque, sortie et navette. Contrôler aussi les sauvegardes, le rendu des transitions avec les effets d’eau, les vues FPS et troisième personne, les contrôles tactiles et l’audio spatial. Sur appareils physiques, tester Safari iPhone et Quest/WebXR lorsque disponibles. Rien de ce lot n’est destiné à la production avant la revue.

## Lot 2 — Crépuscule WebGPU

Le parcours des dix consoles est aussi passé dans le jeu en WebGPU logiciel. Ce contrôle a révélé le ciel presque noir avec le fond équirectangulaire d’origine dans ce rendu. En WebGPU, le même panorama de Vesper est désormais porté par une sphère intérieure centrée sur la caméra, sans écriture de profondeur ni ombre. Le WebGL conserve son arrière-plan d’origine et la scène garde une couleur de secours si la texture ne charge pas. Comparatif WebGPU à caméra identique depuis (-86,6 ; 47 ; 2), sans erreur JavaScript. Le contrôle n’atteste pas les performances sur appareils physiques.

## Lot 3 — Sols et commandes

Les six espaces jouables et leurs liaisons ont maintenant un revêtement selon l’usage : dalle industrielle HELIX et surveillance, asphalte civil, béton patiné sur l’accès et la crête du barrage, acier antidérapant sur les passerelles, béton technique sur l’aire AEGIS. Les joints fins se placent aux reprises des dalles. Les UV de rampes suivent la longueur inclinée et se raccordent entre bandes, sans déplacer aucune collision. Les cartes de texture locales restent groupées par matériau et partagées entre dalles ; la qualité basse garde la couleur et la rugosité, sans normale supplémentaire. Les bruits de pas utilisent la matière qui porte effectivement le joueur.

Comparatifs de la scène jouable à caméra identique : zone civile (-67, 22), rampe (-79,2, 39,4), barrage (15, -41), aire AEGIS (105,2, -64,7), WebGL bas, 960 × 594. Huit textures uniques de sol chargées en qualité basse, sans échec. La barre Espace fait sauter sans tirer, comme au M10. Le profil iPhone 14 Pro émulé paysage a passé le glissement caméra à droite sans tir, le saut tactile et clavier sans consommation de munitions, la reprise au barrage et les dix objectifs jusqu’à l’extraction. Le canevas remplit le viewport émulé (852 × 393). 21 tests ciblés passent. Aucun essai physique Safari ou Quest.

Le même lot a passé un contrôle du rendu WebGPU logiciel au barrage : 12 cartes de sol chargées, aucune erreur JavaScript. Le comparatif WebGL reste la référence avant/après à qualité égale.

## Revue de clôture logicielle

Les luminaires sur mâts éclairent désormais la rue et les ouvrages : chaud dans le civil, neutre au barrage. Les onze sources réutilisent l’unique lumière locale existante (priorité à la source pertinente près de la caméra). Comparatif dans la zone civile à caméra identique, puis revue photographique des sept secteurs. Aucune erreur JavaScript, permutation FPS → troisième personne → FPS vérifiée dans le jeu. Le test de marche a traversé les vingt segments du parcours, par pas de simulation réels à 60 Hz sans téléportation ni saut. Les dix objectifs et la reprise de partie ont déjà été testés sur le profil mobile émulé. Pas de mesure de FPS sur appareil physique ni de certification de production.

## Passe suivante : l’ouvrage de crête

Voir [les cinq portiques de maintenance et leur franchissement](M11_BARRAGE_RUE_TECHNIQUE_2026-12-03.md).
