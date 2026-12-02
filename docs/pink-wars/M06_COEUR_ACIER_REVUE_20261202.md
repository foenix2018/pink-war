# M06 : Le Cœur d’acier

## Intervention
- Sept espaces retravaillés : ballast et cheminement à l’arrivée, granulats dans le parc à ferraille, béton et briques réfractaires dans la halle, plaques de la cabine, sols et caniveaux de l’assemblage, passages de service autour du cœur et dalle du quai de chargement.
- Retrait du cercle peint, des anneaux lumineux fixes et du cercle d’adaptation au sol autour de N-08. Les avertissements fixes suivent les caniveaux. Quand N-08 apprend la position du joueur, sa colonne pulse et le HUD demande toujours de changer de position ; les dégâts et règles du combat ne changent pas.
- Le palier du pont roulant n’est plus dessiné deux fois. La rampe et le palier ont un seul support à chaque point du raccord, sans modifier la pente, les collisions ou les limites du chemin. Pas métalliques sur les passerelles, granulats au ballast et béton sur les dalles.
- Les matériaux locaux de Poly Haven et les briques Quaternius documentées dans le dépôt sont réemployés. Les modèles détaillés, les luminaires, fondeuses et décors du chantier sont préservés.

## Vérification et limites
- 17 tests ciblés réussis, avec le palier non doublonné, les deux rampes praticables, les disjoncteurs, le comportement du N-08 et l’évacuation.
- Dans le vrai jeu, profil iPhone émulé paysage WebGL : visée tactile, saut sans tir, pause, reprise après défaite et anciennes portes restaurées ; marche à 4,50 m dans la cabine et à 6 m sur le pont roulant ; trois disjoncteurs, journal du N-08 et départ AEGIS. Les outils de QA accélèrent les combats et les attentes.
- Salle du N-08 rendue sans erreur dans la scène d’art en WebGPU logiciel. Ce n’est pas une partie complète en WebGPU.
- Ne pas extrapoler les essais émulés à l’iPhone ou au Quest physique. Le contrôle de publication du site public reste requis.
