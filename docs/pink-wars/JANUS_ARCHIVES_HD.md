# Niveau 8 · passe HD des archives HELIX

- Passe construite au-dessus du lot local de fluidité dont la base de production est `9088cea898d8d9cc35ced3af996d1e369849062d`.
- Les circulations, portes, collisions, ciels et objectifs du niveau restent en place. Les matériaux et l’éclairage sont spécifiques aux archives.
- 4 chemins de câbles fixés au plafond rejoignent 12 réglettes. Les 12 baies gardent leur silhouette Blender ; les extrémités reçoivent des panneaux ventilés avec la texture procédurale d’une grille, un cadre métallique et des témoins magenta. La position des témoins et des réglettes pilote leurs reflets au sol.
- La diffusion froide vient des réglettes existantes, dans un seul maillage translucide plafonné à 48 triangles. En profil léger, le nombre de volumes baisse. Aucun deuxième rendu de scène ne s’ajoute à celui du quai.
- Les dalles modulaires, joints, trappes et passages ne sont pas reconstruits. Les basses lumières sont maintenues dans les allées, et la lumière froide souligne seulement le passage sous chaque lampe.
- Validation ciblée : 38 tests (archives, sources et reflets, éclairage, assemblage des lots, sol, vitrages et brume). Les comparatifs sont cadrés à l’identique dans le moteur, sans post-traitement des images. Pas de mesure de FPS sur appareil physique ni de déploiement.
