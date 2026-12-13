# Niveau 1 · dernière vérification du parcours
- La flèche commune garde une distance positive jusqu'au véritable déclencheur du passage : certaines positions dans le cercle de visée étaient encore devant le seuil, notamment à la caserne et à l’annexe.
- La direction est recalculée quand l'objectif ou l'état d'une porte change. Elle garde le virage précédent tant que le point suivant se trouve derrière un obstacle.
- Le test de parcours chaîne les zones de la cour jusqu'à la commande de descente. Il utilise les collisions du joueur et les portes disponibles à chaque étape. Les vagues et la copie VEILLE-4 sont couvertes séparément. Ce test ne remplace ni une partie intégrale avec combats, ni une validation sur appareil physique.
- Aucun décor supplémentaire, changement de sauvegarde ou modification du niveau 2.
