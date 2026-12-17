# Pink Wars · N06 · lisière de conifères

Trois silhouettes réalisées dans Blender : un épicéa étroit à branches décalées, un pin plus ouvert, et un conifère à couronne dissymétrique. Le tronc est profilé et émerge du sol. De petites aiguilles et brindilles procédurales éclaircissent le contour des rameaux au lieu d’en faire des triangles pleins. La texture est générée localement et intégrée au GLB. Les trois versions lointaines à six triangles reprennent les silhouettes en planches ajourées.

Les placements héritent du même tirage et sont ancrés à la hauteur du terrain. Les modèles proches sont réservés aux 26 arbres les plus proches du contour jouable en réglage bas (86 au maximum en standard). Neuf groupes d’instances statiques, sans animation ou reclassement par image. En cas d’échec de chargement, l’ancienne forêt reste disponible. Pas de changement de la mission, des collisions, de la voie de fret V101 ou de la version Web publiée.

Export : python tools/blender/generate_m06_conifer_maps.py ; blender -b --factory-startup --threads 4 --python tools/blender/m06_horizon_conifers.py -- /tmp/horizon-conifers.glb ; gzip -n -9 -c /tmp/horizon-conifers.glb > dist/assets/m06/models/horizon-conifers.glb.gz.
