# Chapitre 14 · Accès du Contrôle réseau

Quatre portes coulissantes réencastrées dans les ouvertures de la salle à 44 m.
Les vantaux sont déjà ouverts et restent visibles dans leurs caissons. Les accès
principaux relient la rampe des Archives au sud et la passerelle de l'ascenseur à
l'est. L'ouest dessert le poste électrique extérieur ; le nord débouche sur la
coursive. Ni verrou ni interaction ne sont ajoutés.

Le même modèle Blender est instancié aux quatre ouvertures : cinq matériaux,
moteurs et conduits intégrés, arrêt mécanique, lecteurs latéraux. Les collisions
ne couvrent que les jambages et le linteau, et laissent 8,43 m de large entre les
jambages. La rampe, la passerelle, les objectifs et les sauvegardes sont inchangés. Le guidage
vers l’ascenseur se recentre sur la porte avant de rejoindre la passerelle.

Reconstruction : `blender -b -P tools/blender/m14_network_doors.py`.
Contrôle : `node --test tests/m14-network-doors.test.mjs tests/m14-revue.test.mjs`.
