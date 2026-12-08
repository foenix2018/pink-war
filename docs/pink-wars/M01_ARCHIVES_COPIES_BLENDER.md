# Niveau 1 · Local des copies des Archives

Référence avant : `0066100aabf0308bd13f38159861044b213c5b53`. Ce lot traite uniquement les trois baies de sauvegarde du local des copies, qui ne sont pas le terminal interactif VEILLE-4 situé dans la salle des registres.

- Une baie originale modélisée dans Blender, dans son volume d'origine (1,20 × 1,00 m, hauteur 2,20 m). Socle en retrait, tôle pliée, glissières, trois tiroirs ventilés à poignées, prises et jarretières raccordées. Voyants de veille sur batterie, sans faisceau ni néon ajouté.
- Au plafond, un tube froid monté dans le local remplace la source précédente et éclaire les faces de maintenance. Ombres de contact sous les trois socles, liées à l'option d'ombres existante, sans passe supplémentaire.
- Un seul GLB de 14 241 octets ; 968 triangles par baie, 2 904 au total. Les trois baies partagent quatre maillages instanciés. Les normales et la rugosité du métal existantes sont réutilisées sur les profils qui le permettent. Le fichier est demandé à l'approche à 15 m ; l'ancien décor reste visible si le chargement échoue.
- Pas de changement des collisions, de la porte, de l'emplacement du terminal, des événements de copie ou des sauvegardes.

## Reconstruction

`blender -b -t 2 -P tools/build-m01-archives-copies.py -- /tmp/archives-copies.blend`

Le fichier Blender garde les pièces séparées et nommées ; le script régénère l'export du jeu.

## Vérification

Les trois baies passent de 6 954 à 2 904 triangles (−58 %), de 42 à quatre maillages. Mesures des baies seules, pas un relevé de FPS. Une seule requête d'asset et une seule lumière active dans la vue de contrôle sur Chromium WebGL, profil iPhone émulé.

Le trajet de la galerie au local franchit la porte sans sauter. Après le journal du bivouac, VEILLE-4 démarre bien la copie, atteint l'étape de départ et peut être relu après celle-ci. Ombres vérifiées avec l'option désactivée. Aucun test sur iPhone physique pour ce lot.
