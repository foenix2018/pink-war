# Niveau 11 | La Traversée, pilote de la modélisation finale

## Traduire le fond d’écran en espace jouable

Référence utilisée : fond officiel paysage N11, blob `b3cb3954`. La silhouette du barrage, la profondeur de la gorge et l’opposition entre ambre de service et magenta de signalisation doivent rester visibles à hauteur du joueur. Le fond n’est pas utilisé comme décor plaqué.

Le premier lot installe une galerie de maintenance basse à six travées, avec sept piles et culées ancrées, des longerons contreventés, des garde-corps et un platelage en acier. Elle est visible depuis la montée et la crête, mais ne constitue pas un raccourci accessible. Trois cabines hydrauliques évasées marquent la silhouette haute sans réduire les dégagements de la crête. Les trois retombées alimentent des traînées d’écume mobiles. Le ciel de Vesper est projeté sur le même dôme en WebGPU et WebGL : le ciel se rapproche de la ligne du barrage sans déplacer l’horizon.

## Méthode à reprendre pour les autres niveaux

1. Relever trois signes propres au fond du chapitre : une grande forme, une matière dominante et un contraste de lumière. Bloquer les volumes sans texture ; marcher dans le secteur et regarder en sens inverse.
2. Modeler ce que le joueur peut approcher avec de vraies épaisseurs, fixations et ouvertures. Garder les formes complexes pour les éléments marquants. Donner une fonction aux lumières ; placer pluie, eau, poussière ou usure là où leur présence a un sens.
3. Partager les matériaux, grouper les pièces répétées et simplifier la distance sans perdre la silhouette. Ne pas modifier les surfaces praticables, les interactions ou la progression pour obtenir un beau cadrage.
4. Capturer avant/après à caméra et qualité identiques ; contrôler la hauteur des rampes, les obstacles, les objectifs, la reprise et la lisibilité en déplacement. Faire mesurer la fluidité sur iPhone physique avant de promettre une fréquence d’images.

Ce lot porte sur la gorge et le barrage. L’approche rapprochée (limons, raccords des marches, matières humides et fenêtres) reste à pousser avant d’annoncer la passe de référence de tout le niveau comme terminée. Aucun déploiement Vercel ; branche dédiée sans déploiement automatique.

## Vérification de ce lot

67 tests ciblés couvrent notamment la géométrie, le ciel, les parcours et les consoles. La traversée de la crête et les dix interactions jusqu’à l’extraction ont été vérifiées en profil iPhone émulé, avec reprise à l’accès au barrage. Les mesures sur matériel physique restent à faire.
