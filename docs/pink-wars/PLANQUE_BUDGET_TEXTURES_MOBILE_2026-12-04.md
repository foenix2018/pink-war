# AEGIS : budget de textures des armures sur mobile

La version publique vérifiée sert déjà le transfert à modèle unique. Sur cette base, le navigateur de test n’a pas fermé l’onglet, mais l’Ultimate Carbon de LYLU référençait encore des cartes externes jusqu’à 1 332 px, dont deux jeux de textures carbone pour la visière et les plaques. Les volumes estimés à partir des dimensions ne constituent ni une mesure de la mémoire GPU totale ni la preuve d’un dépassement sur Safari.

La Planque mobile impose 512 px maximum sur le côté long des cartes de la tenue, 384 px en mode léger. Le décodeur traite les images l’une après l’autre ; les matériaux du casque et de l’armure partagent leurs sources, avec leur propre répétition UV. L’opacité de la cape, le relief, les liserés, la visière et les animations restent. Aucun changement de maillage, de progression ou de profil des autres niveaux. Les fichiers source restent les mêmes : ce lot réduit la taille utilisée dans le rendu, pas le poids réseau.

Validation : passage à la cabine, assemblage, équipement et retour de la tenue 6 de LYLU, en WebGL 2 sur profil iPhone émulé. Confirmation sur Safari physique après intégration.
