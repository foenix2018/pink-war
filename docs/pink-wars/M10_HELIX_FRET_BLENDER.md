# Chapitre 10 — Fret de l’héliport HELIX

Deuxième passe après les archives. À l’arrivée, les trois caisses de fret
génériques sont remplacées par des conteneurs scientifiques dessinés dans
Blender : angles renforcés, panneaux nervurés, prises en retrait, patins et
marquage sous le rebord. La navette et les autres caisses du jeu ne changent pas.

Les trois colliders historiques conservent leurs coordonnées, dimensions,
matière et étagement. La capsule reste libre sur l’accès par le sas.
Voss annonce l’héliport de service à l’ouverture ; le « quai est » reste
réservé à la fuite, après le confinement. Aucun changement de progression,
d’équipement, de sauvegarde ou de script de combat.

L’export du fret est indépendant (31 010 octets compressés, 2 352 triangles,
quatre groupes de matériaux existants, sans textures ni éclairage
supplémentaires). Cette séparation laisse bit à bit identique l’export
nord de HELIX, sans dégrader la précision des archives. Le fichier Blender
éditable contient les deux ensembles.

Validation : Blender 4.3.2, 55 tests ciblés réussis, et comparatif capturé
dans le chapitre réel, à position, orientation et réglages WebGL identiques.
Aucun test sur appareil physique. Ce lot n’est pas publié.

Contrôle de la suite en WebGL, depuis les salles et les extérieurs :
esplanade, hall, laboratoire, Couronne, passerelle, quai et annexe.
L’extension de l’arène couvrait une partie de l’emprise de dégagement
de la tour de fond à l’est ; celle-ci est replacée hors des surfaces
jouables. Ce changement de position ne modifie ni collision ni lumière.
