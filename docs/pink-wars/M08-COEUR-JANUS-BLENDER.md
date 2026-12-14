# Niveau 8 · cœur d’interconnexion
La colonne rose uniforme est remplacée par une machine de 14,8 m :
six montants à embase, six baies sur quatre rangées, brides, colliers,
gaines et modules sur rails. Les trois couronnes sont attachées aux
collecteurs. L’émission magenta pulse dans les segments du noyau et sur
les voyants ; elle ne recouvre plus la structure.

Le modèle tient dans le volume existant du nœud, sous le plafond. Les
armoires adjacentes, l’objectif de connexion, les collisions et les
passages ne changent pas. Une seule source de lumière dynamique sur
le cœur, comme avant. Le GLB n’ajoute aucune texture externe. En cas
d’échec de chargement, le modèle de repli conserve une silhouette de
machine et l’objectif reste jouable.

Reproduire avec Blender 4.3.2 :
`blender -b --threads 2 --python-exit-code 1 -P tools/pink-wars/build_m08_core.py -- /tmp/janus-core.glb`,
puis `gzip -n9c /tmp/janus-core.glb > dist/assets/m08/models/janus-interconnection.glb.gz`.
