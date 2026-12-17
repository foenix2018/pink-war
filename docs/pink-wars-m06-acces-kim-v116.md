# Niveau 6 · rampe et palier du pont roulant de Kim · V116

Passe Blender 4.3.2 sur le parcours existant. Les trois tronçons visuels isolent les deux demi-pentes et le palier horizontal. La fin de pente à z −12 atteint exactement y 6 ; le sol reste plat jusqu’à z −18. Les collisions, la largeur de 6 m, l’entrée du pont à x 88 et la position de Kim ne changent pas.

- Cassettes d’acier antidérapantes à joints décalés sur un fond porteur continu ; reliefs antidérapants, vis au ras, traverses de raccord et semelles en retrait.
- Garde-corps à montants et retour sur le fond du palier ; pas de lisse sur le débouché ouest vers Kim. Joues, plinthes, traverses sous le tablier, consoles et ancrages muraux. Aucun renfort ajouté sous le pied de rampe dans la voie basse.
- Deux luminaires protégés, diffuseurs en retrait et gaines à la paroi. Réemploi de deux sources hautes de la halle, sans changer le nombre de sources ou de lumières actives.
- Chargement avant scène, géométrie de secours conservée si le fichier manque. Matériaux métriques du jeu ; compact : 23 712 octets, 3 088 triangles, 23 primitives GLB ; standard : 58 561 octets, 7 680 triangles, 26 primitives GLB.
- Le classement des sources ne se répète pas quand l’œil ne bouge pas. Les fondus restent animés et le classement reprend au premier déplacement. 10 260 comparaisons évitées sur 60 mises à jour immobiles dans le test local ; ce n’est pas une mesure de FPS sur appareil.

Contrôle ciblé : 15 tests, dont gabarits des deux GLB, limites des trois tronçons, raccord des sols, coordonnées du point Kim et non-régression des zones voisines. Test dans le jeu Chromium WebGL : marche contrôlée de la voie basse au pont, trois disjoncteurs préparés par les outils QA, interaction avec Kim puis ouverture du passage vers le cœur. Le repli est vérifié avec un GLB compact mis en 404. Comparatif à caméras appariées, avant V115. Aucune publication.
