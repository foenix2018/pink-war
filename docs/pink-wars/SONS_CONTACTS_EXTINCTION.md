# Pink Wars : interrupteurs et extinction des robots

Base de comparaison : `38a03ff57caefd7a3f51dd0652165becd02c8ac3`. Le lot est cumulatif avec la passe Planque. Aucun changement de progression, de dégâts, d’armes ou de portes. Le silence narratif du niveau 20 garde son garde-fou.

## Interrupteurs
- Le clic provient du véritable appareil : un thermostat pour les petites commandes, deux contacts de disjoncteur pour la puissance. Les échantillons sont courts et amortis ; aucune résonance prolongée, aucun bip. Les vannes ne reprennent plus une mécanique de fusil.
- La position, le volume en fonction de la distance, le filtrage derrière un obstacle et la réverbération locale existante restent appliqués. La lecture est interrompue au besoin par le contrôleur d’ambiance.

## Robots
- Plus de bruit d’ordinateur ou de champ de force. À la coupure : un relais discret et un moteur qui ralentit. Le moteur léger du drone n’est pas celui d’une Brute.
- Un seul bruit de châssis au premier contact avec son plan d’atterrissage, avec un poids adapté au modèle. Ni les arcs visuels tardifs ni l’effet visuel final ne rejouent un coup de son. La chute visuelle d’une machine aérienne dure au moins le temps nécessaire pour atteindre ce plan.
- Enregistrement et traitements détaillés dans [le manifeste CC0](../../dist/audio/cc0-mechanical/manifest.json). Les impacts métalliques existants restent crédités dans `dist/audio/combat`. Les cinq nouveaux fichiers PCM mono de 24 kHz pèsent environ 63 Kio au total ; aucune synthèse sonore en cours de jeu.

## Validation
49 tests ciblés : routage, provenance et intégrité des fichiers, appels réels du moteur d’extinction, chute du drone, plafonnement des voix et coupure du son. Comparatif A/B rendu avec Web Audio et les déclencheurs du jeu : commande légère, interrupteur, disjoncteur, robot standard, Brute et drone, dans cet ordre. Le comparatif isole les sons, sans musique ni tirs. Pas d’écoute sur appareil physique.
