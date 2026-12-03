# M12 · La nuit d’ORDRE · revue du refuge

Les douze anneaux de mission ont été remplacés par des consoles physiques en retrait du chemin. Les positions des déclencheurs, les temporisations, l’ordre des affrontements et des sauvegardes n’ont pas été déplacés. Les panneaux en relief ont leur collision. Sous le dôme, quatre émetteurs montés sur embases remplacent les trois anneaux décoratifs ; leurs optiques et une source d’éclairage du plafond de lumières existant suivent l’état de la résonance. La nacelle conserve son H et l’aire est délimitée par des feux physiques plutôt qu’un anneau au sol.

Six familles de sols : asphalte à la brèche, carrelage antidérapant dans les zones civils/embarquement, béton usé aux abords et aux générateurs, acier au noyau et au relais, finition froide sous le dôme, dalle technique sur l’aire finale. Le raccord de la route et des passerelles est calculé dans les mêmes coordonnées métriques que les sols. Les textures locales utilisent leurs couples de couleur et de rugosité, et, au profil de détail, de relief. Les bruits de pas reprennent le matériau du sol porteur.

La touche Espace ne tire plus en même temps qu’elle déclenche le saut. Tests de structure et d’acoustique : les 38 segments de la route ont été parcourus dans le modèle de déplacement du jeu sans téléportation ni saut, et les 12 consoles restent accessibles par leur face avant. 19 contrôles ciblés réussis. Aucun résultat de performance iPhone physique n’est attesté.

## Contrôle de la maintenance et du parcours

Le poste de maintenance manquait dans la version de départ : la recherche de place ignorait le petit dégagement près des générateurs. Le nouveau local compact, à (-80,208 ; 4,2) et doté d’un établi, a une ouverture sur la circulation. Il ne déplace ni générateur ni point de mission. Les contrôles des quatre locaux M12 et des espaces M09–M13 passent.

Le vrai jeu, sous profil iPhone 14 Pro émulé en paysage, a passé le glissement à droite sans tir, le saut tactile et clavier, la reprise au secteur Brèche et les douze objectifs (y compris les renforts de brèche et d’assaut) jusqu’à la fin. Le test de scénario utilise les outils internes pour neutraliser les machines, pas une mesure d’équilibrage. Comparatif WebGL à cadres appariés : zone civile, noyau, dôme et extraction.

## Revue de clôture logicielle

Les grands aplats rectangulaires brillants sur le chemin sont remplacés par des flaques irrégulières, à plat, regroupées dans une seule géométrie. Le relais est l’angle de contrôle apparié. Les dix secteurs ont été revus dans le jeu WebGL, en complément des comparatifs du noyau, du dôme, du refuge et du nouveau poste de maintenance. Le décor réel a également été rendu en WebGPU logiciel, avec la résonance active, six familles de sol, seize cartes et aucune erreur de chargement ou JavaScript. Cette dernière preuve est un rendu du décor, pas un test FPS complet sur iPhone. Les contrôles physiques et la validation de production restent ouverts.

Vérification complémentaire : le vrai jeu a également terminé les douze étapes du scénario contrôlé en WebGPU logiciel, après gestion des renforts, sans erreur JavaScript.

Refonte structurelle suivante : [Triage et optique sous le Dôme de Résonance](M12_DOME_RESONANCE_RESTRUCTURATION_2026-12-03.md).
