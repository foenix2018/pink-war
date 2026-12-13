# Nanos au sol

Les 20 entrées de campagne utilisent les mêmes cassettes, cartouches, modules, cellules et éclats noirs. Le nombre de pièces suit la valeur du butin, sans changement du barème de récupération pour les ennemis qui en donnaient déjà.

- Caserne (01) : les nanos ont le temps d’apparaître même après une élimination de près. Si le robot tombe contre un obstacle, le butin cherche le sol libre à proximité.
- Les Profondeurs (02) : affiche le même butin que les autres niveaux et continue de traiter le ramassage après la fin des combats.
- Les drones REC-04 et les unités du front de la Citadelle (19) passent par la même logique de chute que les autres ennemis.
- En combat standard, une courte fenêtre après le contact avec le sol empêche un ramassage avant que le butin ait été affiché. Les capacités, montants, collisions et formats de sauvegarde existants sont conservés.

## Butin garanti

Le sol affiche toujours la casse et les nanos. Le montant gagné est ajouté à la réserve dès la destruction, avant le calcul du point de chute. On peut avancer, perdre le combat, recharger ou voir des débris tomber hors de la zone sans perdre les nanos déjà sauvegardés. La récupération visuelle ne débite ni ne crédite à nouveau la réserve. Le checkpoint du niveau 1 et le profil partagent un identifiant par partie et par ennemi pour éviter de repayer les débris au rechargement. Les plans et objets de mission gardent leurs propres interactions.
