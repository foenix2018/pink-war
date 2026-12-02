# M03 : Le Convoi des Absents

## Intervention
- Douze secteurs ont leur traitement : sols sanitaires mats et raccords de l’annexe, béton d’atelier, dalle du dépôt, pistes de manutention patinées, granulats de la cour de rétention, enrobé des voies, pavés piétons et sol du quai. Les trappes, fentes et joints sont en géométrie légère et ne font pas office d’objectif.
- La rampe du train n’est plus un bloc décoratif posé devant le wagon. Une plaque articulée antidérapante relie le quai au seuil du train, avec charnière et attaches latérales. Deux vrais luminaires de travail sont fixés sur la caisse du wagon. La hauteur de marche provient de la même pente que sa géométrie ; le passage de l’ambulance et les limites du wagon restent inchangés.
- Les bruits de pas distinguent les granulats, le béton, l’enrobé et les pièces de métal. Les cartes des sols sont mutualisées par matériau et ramenées à 256 pixels sur le profil léger. Le profil WebGPU riche utilise les cartes de relief et de rugosité locales disponibles.
- Ressources réutilisées : scans documentés dans `dist/assets/cc0`, `cc0-m17` et `ligne9` (Poly Haven Asphalt 03, Concrete Floor, Gravel Embedded Concrete et Pavement 05). Les modèles plus complexes déjà intégrés au niveau, notamment l’atelier, le matériel roulant et la ligne de reconditionnement, sont conservés.

## Vérifications et limites
- 48 tests ciblés réussis, notamment l’escorte, les points de contrôle, le parcours d’accès au relais A3, la cohérence des collisions et le raccord de la rampe neuve.
- Vrai jeu sur profil iPhone 14 Pro paysage émulé : rotation tactile à droite, saut sans tir, pause/reprise et parcours jusqu’au départ du train. Le moteur de marche a porté le joueur à 5,06 m au relais A3 puis à 0,40 m sur la rampe, avec pas métalliques. L’écran de défaite relance bien le coffret d’alimentation à sa position et à 100 points de vie. Les outils de QA accélèrent les combats et attentes ; ce n’est pas une partie complète jouée à vitesse normale.
- Géométrie du quai et de la rampe rendue en WebGPU logiciel dans une scène isolée, avec ses textures et matériaux physiques, sans erreur de téléchargement ou de rendu. Cela ne mesure pas les performances sur un iPhone réel.
- Comparaison du vrai jeu en WebGL, même position et même orientation : annexe, atelier, dépôt et gare. La rampe reçoit les deux projecteurs et a été inspectée de près.
- Validation Safari et Quest physiques non réalisée. Le contrôle de publication campagne reste bloquant pour le site public.
