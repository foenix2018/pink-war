# Niveau 1 : bloqué après le boss de la serre (18 décembre 2026)

## Retour
« Une fois que j'ai tué le boss à la fin du niveau 1 je suis bloqué, impossible d'avancer. »

## Cause
La serre n'est praticable (`canOccupy`, drapeau `greenhouse`) que si `greenhouseGate >= .97` ou si le boss est en cours (`bossLocked`).
Pendant le combat la porte se referme (`greenhouseGate` descend à 0). Boss vaincu, `bossLocked` retombe à faux, mais la porte ne se rouvrait
que si le joueur était à moins de 3,1 m d'elle (119,15 ; −41,51), alors qu'il est resté au fond de l'arène. Le drapeau devenait faux :
toute l'arène était un terrain interdit, le joueur ne pouvait plus bouger ni atteindre le pupitre du monte-charge (118,57 ; −18,96).
Reproduit par calcul : `canOccupy` renvoie faux sur quatre points de l'arène avec la porte fermée et le boss mort.

## Correction
- `m01bis-world.js` : `greenhouseWalkable` (porte ouverte, **ou** boss en cours, **ou** boss vaincu) et `greenhouseGateShouldOpen`
  (boss vaincu = la porte se rouvre seule ; jamais pendant le combat).
- `m01bis-play.js` : `space()` et la boucle de la porte utilisent ces deux règles ; version de cache du module monde `-boss-1`.
- Une sauvegarde déjà bloquée est débloquée au rechargement (`clearedFields` contient le boss).

## Vérifié
`tests/483-serre-apres-boss.test.mjs` (5) ; `m01bis-greenhouse*`, `m01bis-cerbere*`, `m01bis-campaign`, `481`.
Non rejoué de bout en bout dans le navigateur (combat contre le boss puis marche jusqu'au pupitre) : rendu logiciel, rien sur iPhone,
Dell, Quest ni MacBook.
