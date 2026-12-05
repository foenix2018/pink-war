# AEGIS : seuils et salon de l’appartement V3

Base : `89f802fd16f68b5de9a54a93e5304323d930b20c`. Ce lot ne change ni les pièces ni les accès privés, le bureau d’archives, les postes de Gaby et Cara, les tenues ou l’entretien manuel.

- Le volume des nouvelles cloisons avait remplacé les collisions sans éliminer toutes les faces en acier du modèle Blender. En plus de ces cloisons basses, l’ancien panneau du gym et certains boîtiers de ventilation migraient vers les nouvelles portes avec leur pièce. Les fragments sont éliminés dans leur repère source, avant transformation. Les panneaux utiles restent sur leurs linteaux et les vrais vantaux restent actifs.
- Le salon n’a plus deux canapés opposés dont l’un dans l’axe de l’écran. Canapé sur piètement, trois assises et dossiers, surpiqûres, coussins et accoudoirs. Table indépendante en bois sur tréteaux métalliques, tapis avec bordure et accessoires existants posés dessus. La TV reste interactive ; le recycleur se fixe au mur au-dessus. Le modèle et les collisions utilisent les mêmes emplacements.
- 121 tests ciblés, dont un audit de 180 rayons sur les douze seuils V3 (source Blender, trois positions latérales et cinq hauteurs par ouverture) et des parcours avec le vrai joueur. Le test du salon vérifie les passages et l’accès à l’interaction. Les mesures d’images en navigateur ne remplacent pas un essai sur iPhone 14 Pro ou MacBook M2.
- Étape suivante : vérifier les objets et le dégagement du gym, puis les postes de la clinique et de la salle de commandement, sans toucher à l’entretien manuel.
