# M13 · Les vies sous contrôle · revue ouverte

## Lot sols et territoire

Cinq finitions pour les espaces : dalles utilisées à l’extérieur, carrelage clair dans le laboratoire et l’unité de transfert, béton patiné d’archives, revêtement antidérapant de stase et d’isolement, acier sous les machines et sur les passerelles. Les quatre annexes s’accordent avec leur activité. Les dalles sont regroupées par famille sans chevauchement ni suppression de la surface originale. Les coordonnées UV sont exprimées en mètres, y compris le long des quatre rampes. L’acoustique des pas suit le support réel à chaque hauteur.

Le massif de Vesper emploie désormais [Rocky Terrain, Amal Kumar / Poly Haven](https://polyhaven.com/a/rocky_terrain), [CC0](https://polyhaven.com/license). Les trois cartes correspondantes sont téléchargées localement, vérifiées contre leur empreinte source, puis redimensionnées en 512 px. Le motif d’origine représente 90 m de côté. La version compacte omet la carte de relief supplémentaire ; le modèle et les collisions ne changent pas.

Espace est réservé au saut sur ce niveau également. Les contrôles tactiles et la boucle de mission restent dans la revue à poursuivre. La géométrie des 22 objectifs existants et l’habitabilité des pièces doivent encore être revues sous l’angle du vrai jeu, au-delà des contrôles de plans.

Correction observée au lancement du niveau : la fenêtre de dialogue demandait des portraits de GHJU et LYLU dans le dossier réservé aux compagnons. Elle utilise les portraits bien présents dans le jeu ; le test vérifie les deux fichiers distribués.

## Revue de clôture logicielle

Les 22 consoles ont un socle réellement solide sur le côté du passage ; le point de mission et la sauvegarde restent à leurs coordonnées d’origine. La face de service permet l’action sans escalade ni collision. Le test visuel du jeu a contrôlé les onze zones (les quatre annexes comprises), les 108 parois opaques attendues et les 22 objectifs jusqu’à l’évacuation. Le profil iPhone émulé a exercé la rotation, le saut sans tir et la reprise aux archives.

Le test de marche a trouvé deux dégagements insuffisants pour le vrai rayon du joueur : au pied du portique d’infiltration et près de la console du noyau sur la route d’évacuation. Le guidage a été recentré sur la portion praticable, sans diminuer les colliders. Les 91 points du parcours passent avec le déplacement réel du moteur. Le massif a été comparé depuis la même caméra de contrôle en WebGPU logiciel. Pas de test sur iPhone/Quest physiques et pas de mise en production.

Refonte suivante : [BIO-LAB et unité de stase](M13_BIOLAB_STASE_2026-12-03.md).
