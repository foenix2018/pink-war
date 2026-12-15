# Mise à couvert 3P et fiabilisation du niveau 1

Le bouton rond est visible uniquement en 3P, lorsque le joueur peut s'appuyer sur un obstacle assez stable. Même bouton (ou G au clavier) pour entrer et sortir. Le joystick horizontal fait coulisser le personnage le long de la face, et un mouvement arrière franc le détache. La vue s'oriente légèrement le long du mur à l'entrée. Le corps reste tourné dos à la paroi au repos ; la visée peut ouvrir les épaules, les tirs continuent de respecter la géométrie. Le personnage s'accroupit derrière les obstacles bas. Passer en FPS, sauter, tomber, prendre une échelle, ou ouvrir un menu annule le couvert. Pas de changement de commande en FPS, XR ni dans la planque.

Le calcul utilise les volumes de collision existants dans les chapitres 3 à 20, ainsi que l'Arène et le Stand. Les chapitres 1 et 2 conservent leurs moteurs de déplacement et complètent au besoin les volumes balistiques avec les tests d'occupation de leur environnement.

N1 : les petites barrières de rue, les blocs Jersey, le grillage de service et la descente des Archives ont des volumes d'impact distincts de leur collision pour le déplacement. Les projectiles traversent le vide au-dessus, pas les barres ni un vrai mur. Les transferts GLB essentiels relancent une fois les erreurs réseau transitoires avant décodage. La partie ne s'ouvre toujours pas avec des secteurs manquants.

Vérification : entrées/sorties tactiles, déplacement latéral et disparition en FPS sur le niveau 6 dans Chromium WebGL. Au niveau 1, panne simulée du premier fichier GLB (503) : une nouvelle tentative réussit, puis tous les secteurs sont prêts avant de jouer. Le solveur de projectiles touche une sonde aérienne au-dessus du grillage avec les volumes corrigés. Pas de mesure sur iPhone physique.
