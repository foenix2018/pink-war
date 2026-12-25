# Bouton charge : combo de six coups, partout (25 décembre 2026)

Remplace, pour l'enchaînement, `CHARGE_COMBO_MELEE_2026-12-18.md`.

- Un appui = un coup, dans l'ordre crosse, poing, pied, crosse, poing, pied : six au plus, puis une courte récupération. Les appuis faits pendant un coup sont gardés (deux au plus). Rien ne s'enchaîne sans appui. Jamais de grenade.
- Même combo au stand, sur le sac et contre les ennemis, avec le bouton, la touche et la manette (`game.melee` = `meleeCombo`). Les commandes propres à un niveau (console du chapitre 7) gardent la priorité.
- **Chaque impact fait reculer l'ennemi** : environ 0,45 à 0,65 m, 1,9 m au dernier coup de pied ; les machines lourdes reculent moins, les tourelles pas du tout. Le héros avance avec le coup et s'arrête à longueur de bras.
- Recul et avance sont des glissements de 0,2 s passés aux collisions de chaque niveau (`knockback`, `advancePlayer`). Les niveaux 1 et 2 ont leur propre marche et fournissent leur `advancePlayer`. En casque VR, le corps du joueur n'est jamais déplacé.
- Tests : `482-melee-combo-charge`, `486-sac-de-frappe-stand-et-gym`.

## Suite du même jour : on voit les coups et l'ennemi les encaisse

- **Ennemi effacé au premier coup** : un robot léger (60 PV) mourait d'une crosse (80 dégâts), et sur l'île du niveau 19 un mort était retiré de la scène sans chute. Un coup n'enlève plus qu'une part de la vie (`MELEE_SHARE` : crosse 28 %, poing 22 %, pied 30 % ; ×1,6 dans le dos), les gros gabarits gardent les dégâts habituels. L'île passe par `enemy-destruction-fx.js` ; un soldat humain (`userData.die`) s'effondre avec sa propre animation au lieu d'exploser.
- **Gestes invisibles** : en vue extérieure, seul le stand transmettait le coup au modèle. `updateMelee` publie `player.meleeBlow`, relu par `heroFlightFlags` : tous les niveaux. En vue FPS, `MELEE_POSE.apply` et le poing / la botte manquaient aux niveaux 1, 2, 19, 21 et au Creuset.
- **Salle de sport de la planque** : bouton « Frapper » (X, bouton de mêlée de la manette) à moins de 2,5 m du sac, à mains nues (`game.meleeBare`, deux poings puis le pied). La séance automatique reste sur F. Le sac n'existe qu'ici et au stand.
