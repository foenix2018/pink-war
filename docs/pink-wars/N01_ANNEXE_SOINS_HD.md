# Niveau 1 · admission et zone de soins de l’annexe 05

- Mallette de tri sur le comptoir : coque à nervures, joint de fermeture, pivots, fermoirs et quatre appuis. Le registre de garde n’a pas bougé.
- Trois lits : vrais galets avec fourches et moyeux, freins, mécanisme du sommier visible, matelas segmentés, rails et linge plié. Trois chariots : plateaux bordés, tiroir, poignée et roues.
- Luminaires d’examen : corps métallique, lentilles individuelles en retrait et poignée centrale. Lumières du jeu inchangées. Le tissu des rideaux conserve ses plis et ses couleurs, son damier a été remplacé par un grain léger.
- GLB Blender compacté : 467 168 octets, 31 664 triangles ; auparavant 330 480 octets et 20 924 triangles. Les deux matériaux ajoutés sont regroupés en lots de géométrie. Aucune nouvelle texture à télécharger. Géométrie, portes et collisions du couloir conservées ; les nouvelles pièces restent sur leurs équipements.

Régénération : `blender -b -t 2 -P art/m01bis/build_medical_annex.py -- /tmp/output` puis gltfpack 1.0, options `-cc -ce ext -kn -km -ke -kv -vtf -vp 15 -vn 7 -si 0.96 -se 0.0005 -slb`.
