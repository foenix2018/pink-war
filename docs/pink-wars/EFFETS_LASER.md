# Effets laser : une signature par famille de tir

- La trace suit le projectile du moteur, jamais un rayon d'aide à la visée. Elle commence au canon et s'arrête sur le point d'impact réellement calculé. La lueur résiduelle s'éteint en moins d'un dixième de seconde. Un tir dévié repart à partir de la lame.
- Pulsations courtes pour les armes automatiques, trait allongé et claquement de décharge pour le THORN et le tir de précision de l'Écouteur, plasma concentré orange et plus lent pour les armes lourdes. Les deux modes du SE-04 restent distincts. La palette du joueur reste celle du personnage ; les tirs adverses utilisent le rouge et l'ambre.
- Les tirs adverses passent la même famille au son et au rendu. La simulation fait varier les vitesses de vol ; dégâts, santé, fréquence des salves, portée définie par les règles de rencontre et trajectoires du joueur ne sont pas recalibrés. Aucun coup fictif n'est ajouté au mix. L'occlusion et le volume par distance restent en place.
- Deux rendus instanciés pour toutes les traces et trois lumières locales déjà recyclées. Pas de nouvelle texture téléchargée, de passe de bloom, de lumière par projectile ou d'ombre dynamique supplémentaire. Le canon de bras conserve son propre effet ; la grenade du GROZA ne reçoit pas un long rayon laser.
- Recette ciblée : `node --test tests/{laser-discharge-vfx,339-quest-laser-floor,334-training-range,laser,enemy-weapon-sound,player-weapon-signatures,enemy-audio,arena-defense,m19bis-front-combat,late-room-and-arena-shots}.test.mjs`.

## Drones et tourelles
- Sonde aérienne : impulsion courte corail, bip électrique aigu. REC-04 : trait violet plus long et décharge plus aiguë et métallique. REC-02 allié : impulsion bleu cyan, note plus douce, y compris au contact.
- Sentinelle d'arène : dard rouge plus long, claquement mécanique. Bastion : impulsion ambre à corps large et grave ; les versions fixes affichent un seul rayon du moteur sur le segment réellement dégagé.
- Aucun changement des dégâts, cadences ou vitesses de simulation dans cette passe. Les avertissements ne déclenchent pas le son ni la trace du tir. Un obstacle entre le Bastion et le joueur annule l'impulsion.
- Au niveau 19, les sons de moteurs et les pas mécaniques suivent les machines réellement présentes et sont atténués derrière les murs. Le mix se coupe en pause.

## Registre par ennemi, commun à tous les modes
Les 16 signatures de tir sont liées au châssis et au mode réellement émis. Aucune arme n'est inventée pour un ennemi sans tir.
- REC-01 : pointe ambre et décharge fine ; SY-05 : impulsion magenta et balayage descendant ; PO-07 : trait court rouge avec claquement sec ; RPT-17 : trait très court orange pour sa variante armée.
- R-11 : plasma ambre et basse lourde ; BR-11 : projectile rouge-orange ramassé et fracas bref ; SE-03 et SE-04 : deux rendus et attaques sonores chacun (rafale et plasma).
- L'Écouteur, les drones, les tourelles et le Bastion gardent leurs signatures propres. Le Spectre conserve le corps à corps, avec pas et attaque légère distincts. La caméra REC-03 ne tire pas : elle émet une alerte aiguë reconnaissable.
- Les bruits de préparation suivent le début réel d'une attaque de mêlée, même si le joueur l'esquive. Les pas mécaniques s'accumulent à partir du mouvement réel, même sur les écrans à haut taux de rafraîchissement. Le laboratoire de compagnons joue également ces événements, avec distance et couverture.
- Campagne 1–20, arène, stand, jeu en réalité mixte et laboratoire de compagnons s'appuient sur les mêmes signatures. Le stand ne reçoit pas de nouveaux ennemis. Le silence narratif du niveau 20 reste en place. Aucun changement de dégâts, cadence ou vitesse de projectile dans cette passe.

## Passe d'impact sonore
- **Rafales** : claquement bref, laissant la place au tir suivant. **Rail** : grésillement qui monte à l'attaque, suivi d'un impact net. **Plasma lourd** : corps grave et résonance plus longue, avec des harmoniques dans les médiums pour les haut-parleurs mobiles. Les armes à impulsion et les drones restent distincts.
- Les couches d'attaque sont calculées une fois par famille et réutilisées. Chaque son part du vrai tir, conserve son pan, sa distance et son atténuation par les murs. Le garde-crête stéréo commun ne touche pas aux niveaux habituels et arrondit les pointes lors des tirs superposés.
- Comparaison dans Web Audio (mêmes tirs et distances, aucun gain ajouté à l'export) : hausse de l'énergie 180–5 200 Hz sur les six cas essayés ; pic mesuré à 0,92 sur le scénario de tirs croisés. Pas de changement de dégâts, de portée, de cadence, de volume global des options ou des alertes.
