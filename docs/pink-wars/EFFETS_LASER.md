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
