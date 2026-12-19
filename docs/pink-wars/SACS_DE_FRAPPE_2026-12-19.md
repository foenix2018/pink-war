# Sacs de frappe : stand de tir et salle de sport (19 décembre 2026)

Demande : « Dans le stand. Et dans la salle de sport rajoute un sac de frappe pour m'entraîner. »
Le stand n'a aucun ennemi : le bouton Charge (coup de crosse, de pied, de poing) n'y avait rien à frapper.

## Modèle commun — `dist/heavy-bag.js`
- Sac de frappe en cuir rouge sombre (profil tourné, bande rose, coutures, sangles), chaîne et émerillon.
- Deux montages : **portique** (deux poteaux, poutre, platines, jambes de force) pour le stand,
  **potence murale** (platine, bras, jambe de force) pour la salle de sport.
- `createBagSwing()` : pendule amorti (pas de 1/120 s), angle borné à 0,62 rad, donc le sac ne fait jamais le tour de la barre.

## Stand de tir
- `RANGE_BAG` (x 8,4 ; z 30) : côté est, à 4 m du mur latéral (le stand fait 25,5 m de large), hors de la travée de l'armurerie (x ±6). Anneau jaune au sol. Première version à x −12,6 : collée au mur, on ne pouvait pas tourner autour ; déplacée de l'autre côté sur demande.
- `ShootingRangeGame.meleeDummies` : le sac est un mannequin de mêlée (aucun ennemi créé).
  `armor-combat.js` (`meleeTarget`, `resolveMelee`) : le combo crosse → pied → poing l'atteint, compte les coups,
  déclenche l'événement `melee` (sons, retours) avec `dummy:true` ; pas d'étourdissement, pas de dégâts.
- La ligne de visée cible la surface du sac, et non son centre, pour ne pas être arrêtée par son propre collider.
- S'approcher **par l'avant ou l'arrière (axe z)** : les poteaux du portique bloquent les côtés. Les versions de cache de `shooting-range.js`, de son décor, de `scene.js`, de `game.js` et de `entry.js` ont été montées (`bag-2`) pour que l'ancien emplacement ne reste pas en cache.

## Salle de sport (planque)
- Poste « Sac de frappe » (`FITNESS_PROGRAMS.bag`, force : 15 répétitions d'un enchaînement gauche-droite),
  accroché au mur nord, dans le coin libre à gauche du rack à squat. Collision en disque pleine hauteur.
- Séance : `lylu-civil-motion.js` clip `fitnessBag` (garde de boxe, appuis décalés, deux frappes par répétition
  à la phase 0,22 et 0,62) ; `hideout-fitness-props.js` fait balancer le sac à chaque frappe.
- Le bonus de mêlée de la force (`fitnessBonuses`) s'applique comme aux autres postes de force.

## Vérifications
- Test `486-sac-de-frappe-stand-et-gym.test.mjs` (6) ; `planque-gym.test.mjs` mis à jour (6 postes, dont le sac).
- Captures en rendu logiciel : sac au repos, sac balancé, plan large de la potence.

## Limites
- Rien essayé sur iPhone, Dell, Quest ni MacBook, ni à la manette.
- Aucune indication à l'écran n'invite à frapper le sac du stand ; la salle de sport ne simule pas encore de dégâts mesurés.
- Matières et teintes du sac non calées sur appareil.
