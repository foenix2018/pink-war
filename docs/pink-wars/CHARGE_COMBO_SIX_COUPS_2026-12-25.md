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

## Combo fluide en corps entier (vue extérieure)

- Six mouvements différents, en corps entier : direct droit, direct gauche, coup de pied droit, poing gauche, crochet droit plongeant, coup de pied gauche. Aucun saut en l'air. Un appui = un coup, six au plus (règle inchangée).
- Sources : Quaternius Universal Animation Library 1 et 2, KayKit Character Animations (CC0). Conversion : `tools/build-hero-combo-motion.mjs` → `dist/hero-combo-motion-data.js` ; pose : `dist/hero-combo-pose.js` (fondu depuis la pose affichée, impact calé sur le moteur, pied le plus bas au sol). L'arme passe en bandoulière sur la poitrine, les deux pistolets sont masqués pendant l'enchaînement, poings fermés et gants recalés sur les mains.
- `meleeSeek` (`armor-combat.js`) : en vue extérieure, au sol, le héros bondit jusqu'à 4,2 m sur l'ennemi visé au stick, sinon sur le plus proche devant lui ; dans l'enchaînement, sur le plus proche tout autour. Même niveau et ligne dégagée obligatoires : ni mur, ni porte fermée. En première personne, rien ne déplace le joueur de côté.
- Le bonus de musculation s'applique aussi au plafond de dégâts par coup.

## Salle de sport

Le sac pend d'une bride sous la poutre, au milieu de la salle, au-dessus d'un tapis rond. Tapis de course dans l'angle nord-ouest, tapis de sol près des casiers, passage libre autour du sac et jusqu'à la cage à squat. Le sac n'existe que dans cette salle et au stand (`tests/534-combo-fluide-et-sac.test.mjs`).

## Combo plus souple et caméra qui suit l'ennemi (25 décembre, suite)

Demande : « que le personnage reste très rigide sur les enchaînements. Et si je commence à frapper un ennemi que la caméra suive l'ennemi ».

- `hero-combo-pose.js` réécrit. Chaque os garde sa vitesse d'un coup au suivant (inertie amortie) et suit avec un léger retard : hanches, buste, bras. Le buste s'arme puis se détend, le corps se penche dans l'élan, l'impact ralentit le geste au lieu de le figer, le bras revient en garde, les pieds restent posés et font de vrais pas (IK des jambes).
- Deux enchaînements de six coups alternent (`COMBO_CHAINS`) ; le second ajoute un revers balayé et un coup de marteau, tirés des mouvements d'épée CC0 de Quaternius (UAL 1 et 2), joués à poing nu.
- Mesure au banc : 15 images presque immobiles sur 139 auparavant, 0 maintenant.
- À la planque, le corps civil joue ce même combo (voir la suite ci-dessous).
- `melee-camera.js` : chaque coup désigne l'ennemi (`game.meleeFocus`) ; la vue tourne vers lui, 4,6 rad/s au plus, et le suit 0,9 s après le dernier coup (0,35 s s'il tombe). Un vrai geste de regard du joueur rend la main pendant 0,8 s. Jamais en VR ni pendant la chute libre. Même ligne dans tous les niveaux jouables, le stand et la planque.

Vérifié en rendu logiciel seulement ; aucun essai sur iPhone, Dell, casque ni manette réels.

### Partout : planque sur téléphone, séance au sac, première personne

Retour : « Applique ces mouvements partout, stand et planque compris. Dans la planque ce n'est pas appliqué ».

- Cause : sur téléphone, la planque ne charge pas la tenue tant qu'elle n'est pas enfilée ; le corps civil retombait sur l'ancien geste à trois coups. Il a maintenant son propre squelette léger (os seuls, `lylu-motion-rig.js`), préparé en entrant dans la salle de sport : ne pas refaire dépendre le combo civil de la tenue.
- La séance « Sac de frappe » déroule les six coups et les deux enchaînements (`sessionBlow`), le sac part aux trois impacts de chaque répétition.
- Première personne (niveaux, stand, planque) : le poing suit le bras du même combo (`comboArm`), gardé dans le champ ; la botte est la gauche ou la droite selon le coup. L'arme à la main, les coups 1 et 4 restent des coups de crosse.
- Vérifié avec un iPhone émulé (version allégée, sans tenue), en rendu logiciel ; aucun iPhone réel.

## Les soldats humains encaissent (25 décembre)

Demande : « Les ennemis humain ne réagissent pas à mes coups. »

- **Cause principale.** Les gardes humains en poste ne sont pas dans `game.enemies`. Le corps à corps ne les voyait donc pas : aucun coup ne les touchait. Chaque couche de gardes s'inscrit maintenant dans `game.meleeLayers` (`campaign-human-guards.js` et sa version nano, `m02-ordre-guards.js`, `niveau8.js`), et `armor-combat.js` les traite comme les autres cibles : élan, caméra, recul, dégâts plafonnés.
- **Soldats d'arène (`form: 'trooper'`).** Ils étaient touchés, mais un bouclier ou un geste en cours effaçait la réaction. Le coup est noté sur l'ennemi (`struck`) avant le calcul des dégâts.
- **Geste (`human-actor.js`, `struck`).** Buste et tête partent dans le sens du coup, deux mouvements alternent, le geste en cours est coupé. Le dernier coup d'une série de six met à terre un soldat encore debout.
- **Recul.** `campaign-guard-mind.js`, `shove` : mêmes contrôles de sol et de murs que sa marche.
- **Chapitre 8.** Ces gardes n'ont pas de points de vie (une balle suffit) : 66 points à mains nues seulement.
- **Chutes.** Les trois captures de mort enfonçaient le bassin de 50 cm sous le sol et les gardes copiaient la bascule de l'ancien squelette. Le corps est maintenant posé au sol (`auSol`), à mains nues comme par balle.

Test : `tests/536-humains-encaissent.test.mjs`.
