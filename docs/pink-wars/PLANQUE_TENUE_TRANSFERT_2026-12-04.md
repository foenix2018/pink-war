# Planque AEGIS : stabilisation de l’équipement des tenues

Base cumulative : `f8c6328f5426392b344bdc9c420259c79f4c48bd`. La Planque publique contrôlée servait le chargeur à la demande ; il construisait encore un second modèle au moment d’équiper le joueur. Le profil mobile ou mode léger conserve maintenant un seul modèle de tenue : le cylindre remet son modèle existant au joueur, puis le récupère au retour. Le menu ne déclenche pas de rendu hors écran avec lecture GPU sur ce profil ; l’aperçu reste en 3D dans le cylindre. Le rendu d’aperçu interactif sur ordinateur reste en place.

Le cylindre conserve ses différentes phases, la porte et l’animation de fabrication. Changer de personnage dans la sélection ne lance pas un autre chargement simultané. Tant qu’un modèle est porté, il faut d’abord déposer cette tenue pour en prévisualiser une autre sur le profil mobile. Les étapes déjà débloquées et les sauvegardes restent prises en charge par le système existant.

La duplication a été constatée dans le moteur WebGL 2 sur profil iPhone émulé. Le plantage du navigateur signalé sur téléphone physique n’a pas été reproduit sur cet environnement ; l’hypothèse est un coût de rendu et de mémoire évitable, pas un diagnostic certain du crash de Safari.
