# Niveau 1 · Entrée de l’annexe et radio des Épars (V76)
 
La radio ne flotte plus dans l’embrasure lorsque les portes coulissent. Les 810 sommets des quatre pièces originales (caisson, grille, témoin et antenne) sont translatés ensemble vers le meuble existant à gauche. Le berceau est fixé par des platines avec passe-câble ; aucun nouveau mobilier au milieu du passage, aucun triangle ou lot de rendu n’est ajouté pour le déplacement de la radio elle-même. La logique d’écoute et sa zone d’interaction restent strictement à [27.65, -47.98].
 
Dix postes de finition : berceau, platines, alimentation, plaques du seuil, bandes de linoléum gris, plinthes, parements lavables, gaines/coffret, retours de plafond et balises latérales. Réemploi des textures déjà chargées, pas de lumière dynamique nouvelle.
 
L’optimisation porte aussi sur le préchargement du niveau : la séparation des matières métalliques à l’extérieur réutilise maintenant ses attributs de sommets originaux. Seul l’ordre des indices est spécifique aux groupes. Sur les fichiers GLB du vrai N1, 14 séparations économisent 3 960 080 octets de copies de sommets à la préparation des géométries, sans changement des lots, matériaux ou triangles existants. Cette valeur n’est pas un gain de mémoire vidéo permanente ni une mesure de FPS.
 
Correctif local, aucun déploiement.
