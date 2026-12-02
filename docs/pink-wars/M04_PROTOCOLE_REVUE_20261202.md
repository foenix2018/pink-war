# M04 : Le Protocole Interdit

- Neuf zones différenciées : dalle du quai avec bande antidérapante, sas d’inspection en revêtement mat, voie de maintenance du réacteur, aire de manutention du hangar, atelier serveur, relais est, galerie, anneau et socle du portique. Les joints et caniveaux sont intégrés aux sols avec des fentes visibles à ras du sol.
- Le sol du relais est ne se superpose plus à celui de l’atelier ; ni l’anneau à la base du portique. Chaque panneau du fond a une seule surface. L’ancien cercle peint autour de la colonne est remplacé par des caniveaux rectilignes et des avertissements situés sur leur bord.
- Les plans de sol suivent les données de collision existantes, sans nouvelle marche ni zone d’activation. Les bruits de pas distinguent les dalles, l’enrobé, la plaque d’accès et le métal de la passerelle. Les scans locaux de béton, enrobé et tôle sont réutilisés ; les modèles Blender du réacteur, des transformateurs et du hangar restent en place.
- Le menu pause affiche désormais le bon chapitre.
- 18 tests ciblés réussis, notamment l’absence de chevauchement, le parcours et les deux rampes praticables, les relais, les trois stabilisateurs, le Gardien et la console finale.
- Vrai jeu sur profil iPhone 14 Pro paysage émulé : visée tactile, saut sans tir, pause, reprise après défaite et archive finale. Les vraies collisions supportent la marche à 4,50 m sur la passerelle et à 6 m sur le portique. Les deux relais ouvrent la porte de maintenance ; les trois stabilisateurs font évoluer le coefficient du Gardien vers 0,40, 0,70 puis 1. Les outils de QA accélèrent les combats et les attentes.
- Relais est rendu en WebGPU logiciel dans la scène d’art du niveau, sans erreur JavaScript. Cela ne vaut pas une partie complète en WebGPU ni un essai d’iPhone.
- Neuf vues du vrai jeu contrôlées avant/après, garde du même angle et du même moteur WebGL ; le comparatif retient six vues.
- Contrôles sur iPhone et Quest physiques non réalisés. La validation requise pour le site public reste ouverte.
