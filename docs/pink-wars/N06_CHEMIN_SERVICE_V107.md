# Pink Wars · N06 · du parc à la grille

La bretelle du quai reprend le passage existant après la brèche. Elle contourne le camion, puis rejoint le seuil de la grille sans déplacement du pupitre ni des obstacles. Béton usé et réparations irrégulières, joints décalés, restes de peinture et caniveau affleurant renforcent la lecture du chemin sans nouvelle signalétique. Le tablier se raccorde aux dalles de la grille V97; aucune nouvelle collision ou interaction n’est ajoutée.

Deux tronçons Blender utilisent les matières déjà en mémoire. Ils sont regroupés par matière à l’installation; pas de texture supplémentaire ni de travail par image. Si l’actif ne se charge pas, retour transparent au décor du quai précédent.

Export : blender -b --factory-startup --threads 4 --python tools/blender/m06_service_link.py -- /tmp/service-link.glb ; gzip -n -9 -c /tmp/service-link.glb > dist/assets/m06/models/service-link.glb.gz.
