# Bouton charge : combo de six coups, partout (25 décembre 2026)

Remplace, pour l'enchaînement, `CHARGE_COMBO_MELEE_2026-12-18.md`.

- Un appui = un coup, dans l'ordre crosse, poing, pied, crosse, poing, pied : six au plus, puis une courte récupération. Les appuis faits pendant un coup sont gardés (deux au plus). Rien ne s'enchaîne sans appui. Jamais de grenade.
- Même combo au stand, sur le sac et contre les ennemis, avec le bouton, la touche et la manette (`game.melee` = `meleeCombo`). Les commandes propres à un niveau (console du chapitre 7) gardent la priorité.
- **Chaque impact fait reculer l'ennemi** : environ 0,45 à 0,65 m, 1,9 m au dernier coup de pied ; les machines lourdes reculent moins, les tourelles pas du tout. Le héros avance avec le coup et s'arrête à longueur de bras.
- Recul et avance sont des glissements de 0,2 s passés aux collisions de chaque niveau (`knockback`, `advancePlayer`). Les niveaux 1 et 2 ont leur propre marche et fournissent leur `advancePlayer`. En casque VR, le corps du joueur n'est jamais déplacé.
- Tests : `482-melee-combo-charge`, `486-sac-de-frappe-stand-et-gym`.
