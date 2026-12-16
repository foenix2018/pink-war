# Niveau 1 · objets et matières sous le viaduc

Les quatre lampadaires ont leurs platines et boulons, trappes et optiques segmentées. Les six coffrets de signalisation ont un pied, un joint de capot, des charnières, des fentes, des verres en retrait et des câbles raccordés. Leurs emplacements, les passages et les éclairages dynamiques sont inchangés.

Le béton des piles et tabliers associe un grain continu au relief avec des nuances plus sombres au pied calculées selon la position en jeu. Le carénage du relais optique utilise un métal satiné au grain directionnel, distinct du béton. Les trois cartes par matière sont générées au chargement, sans recherche de texture réseau ; l’asphalte, le ciel et les vitrages environnants sont conservés.

Le GLB du carrefour passe de 744 460 à 852 712 octets et de 54 164 à 59 564 triangles pour tout le secteur. Trois groupes de rendu supplémentaires ; aucun nouveau collider. Reconstruction Blender : `blender -b -t 2 -P art/m01bis/build_viaduct.py -- /tmp/output`, puis gltfpack 1.0, options `-cc -ce ext -kn -km -ke -kv -vtf -vp 15 -vn 7 -si 0.96 -se 0.0005 -slb`.
