# Niveau 1 bis — préparation complète avant prise de contrôle

Base : `7158bc56af9d8bf6b9c4ced04c5819935ed1ca79`.

- La caserne et les sept scènes du parcours sont toutes installées avant la première image jouable. L'écran affiche leur progression et indique la finition des matériaux et véhicules. Les portes de mission restent animées, mais ne déclenchent plus de chargement du décor dans la boucle de jeu.
- Chargements des secteurs et véhicules en parallèle borné (deux créations à la fois sur le profil mobile). Les textures facultatives ont un délai borné et gardent leur apparence de repli si elles n'arrivent pas ; elles ne s'appliquent pas après le départ. Une scène du parcours manquante conserve l'écran de préparation, cite le secteur et propose de recharger, sans écrire la sauvegarde.
- Les zones voisines des six raccords sont gardées visibles quel que soit l'angle de vue. Les lointains restent écartés du rendu quand ils ne sont pas nécessaires ; aucun changement de la logique des missions.
- Suite artistique : grilles de prise d'air à lamelles et larmier métallique du relais A3, fixés au mur hors du seuil du pupitre. Trois lots au maximum, sans texture ou requête additionnelle.
- Vérification dans Chromium/WebGL avec profil iPhone émulé : secteur final retardé, première image seulement après sa libération, reprise au même point, aucune nouvelle requête GLB après déplacement, et échec forcé du chargement de la serre sans modification de la sauvegarde. Aucun test sur un iPhone physique.
