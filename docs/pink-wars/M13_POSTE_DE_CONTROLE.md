# Chapitre 13 · Poste de contrôle ORDRE

Les deux tours encadrant l’infiltration deviennent des guérites aux socles chanfreinés, bardage d’acier, trappes techniques, conduites tenues contre les flancs et vitrages translucides. Le portique relie réellement les deux têtes de tour ; les luminaires sont logés sous la poutre, et les plaques existantes gardent leur support et leur orientation.

Les voyants visuels reposent sur les états de mission existants : rouge au contrôle, ambre après détournement de la surveillance, vert grisé après lecture des codes. Ils ne créent ni barrière, ni détection, ni nouvelle règle. Le passage au sol, les points d’interaction, les collisions et les sauvegardes sont inchangés.

Le lot Blender compte 2 620 triangles, cinq matériaux et 32 088 octets compressés ; il réutilise les matériaux du chapitre et n’ajoute pas de lumière dynamique. Le repli sans asset conserve les volumes et le portique. Les 75 tests ciblés réussissent. Comparaisons du moteur WebGL au même point de vue et profil compact vérifié ; pas de mesures sur appareil physique ni de déploiement.

Reconstruction : `blender -b -t 4 --python-exit-code 1 --python tools/blender/m13_checkpoint.py`.
