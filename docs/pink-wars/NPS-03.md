# Jetpack NPS-03

Le dossier dorsal reprend le `NPS-03_Pink_Wars_V6.html` fourni par Antony. La version jouable utilise la capsule pneumatique centrale, les cartouches de nanoparticules, les turbines et les tuyères du modèle fermé. Les pièces statiques partagent un maillage. Seuls les réacteurs, les jauges et les effets nécessaires sont animés. Le modèle prend l’accent rose de GHJU ou bleu de LYLU.

- **Tissu technique et tenue civile** : saut simple.
- **Céramique** : deuxième appui en l’air pour déclencher une brève impulsion pneumatique.
- **Titane, Carbonatium et Bastion** : maintenir le deuxième appui pour rester en l’air jusqu’à deux secondes. Les commandes de déplacement orientent les tuyères. Relâcher coupe la poussée et se poser permet de recommencer.
- **Ultimate Carbon** : mêmes commandes, jusqu’à trois secondes de poussée.

Les contrôles et les budgets de saut des modes d’entraînement restent gérés par le moteur partagé. Le comparatif du vestiaire est rendu dans le moteur avec les mêmes personnages, la même tenue Titane et la même caméra. Les vérifications couvrent le vestiaire en WebGL, le rendu des effets en WebGPU logiciel et le retour en tenue Titane dans la Planque sur iPhone émulé. Aucun appareil physique n’a été utilisé.

La fixation est à hauteur des omoplates sur le haut du torse. Le module suit la cuirasse en mouvement avec la tenue portée, y compris au retour d’une mission.
