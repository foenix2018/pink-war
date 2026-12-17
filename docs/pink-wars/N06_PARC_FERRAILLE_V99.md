# Pink Wars · N06 · extérieur du parc à ferraille

Seconde passe Blender 4.3.2 sur le décor statique existant. Trois silhouettes de débris mécaniques et reliefs asymétriques, tôles repliées ancrées dans les talus, cinq véhicules avec ouvertures de roue, vitres et intérieurs, presse avec renforts et conduites, façade de l'abri avec seuil, solin, évacuation et lumière au linteau.

Aucune modification de la mission, des collisions, du ramassage, ni de la grille. Les points lumineux des trois anciens mâts procéduraux sont portés par les mâts modélisés. Le mode bas réutilise deux matériaux et ne retire aucun détail géométrique. La sélection des lumières utilise des distances pondérées au carré sans racine carrée à chaque calcul. L'actif ne contient pas de nouvelle texture, les textures sont réutilisées côté jeu.

Lancer dans le checkout : `blender -b --factory-startup --threads 4 --python tools/blender/m06_scrap_yard.py -- /tmp/parc.glb`, puis `gzip -n -9 -c /tmp/parc.glb > dist/assets/m06/models/scrap-yard.glb.gz`. Le projet .blend est sauvegardé à côté du GLB avant l'export. Le GLB peut être importé comme géométrie dans un autre moteur, mais les matériaux détaillés, les lumières et la logique de mission restent dans le jeu web.
