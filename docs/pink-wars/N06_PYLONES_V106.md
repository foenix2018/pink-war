# Pink Wars · N06 · pylônes et câbles

Les six pylônes sont reconstruits en deux niveaux de détail Blender : treillis en trois dimensions, pieds et platines, entretoises, traverses et isolateurs. Ils conservent leurs implantations d’origine. Les 24 socles rejoignent le vrai terrain, indépendamment de la pente. Les 40 portées de câble partent exactement des attaches et leur courbe s’appuie sur les extrémités, pas sur les variations du sol. Le nombre d’échantillons dépend de l’écart maximal admissible à la courbe, sans recalcul à chaque image.

La ligne de secours reste disponible en cas d’échec de chargement. Pas de modification du parcours, ni de la version Web publiée. Export Blender : blender -b --factory-startup --threads 4 --python tools/blender/m06_horizon_pylons.py -- /tmp/horizon-pylons.glb ; gzip -n -9 -c /tmp/horizon-pylons.glb > dist/assets/m06/models/horizon-pylons.glb.gz.
