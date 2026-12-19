# Coups de poing et de pied des héros, vues extérieure et à la première personne (2026-12-18)

Suite de [COUPS_LIBRES_HUMAINS_2026-12-18.md](COUPS_LIBRES_HUMAINS_2026-12-18.md) : demande « Les deux » = le héros vu de l'extérieur frappe, et la vue à la première
personne montre la botte et le poing libre.

## Ce que fait le jeu
- Le moteur (`armor-combat.js`) décide du coup (`game.meleeKind` = crosse, pied ou poing ; `game.meleeAt` ; **`game.meleeCount`**, ajouté, qui fait alterner les deux poings).
- **Vue extérieure** (tenues vues dans la planque, le stand, les cinématiques) : `game.js` passe `melee: {kind, t, variant}` au rig du héros (`meleeBlowFlight`) ;
  `rlh-firefighter.js` (`applyBlow`) applique par-dessus l'animation en cours les rotations d'os du coup :
  - **pied** : jambe droite (`RightUpLeg`, `RightLeg`, `RightFoot`) + colonne, tendue vers l'avant à l'impact (0,17 s) ;
  - **poing** : bras **gauche** (l'arme reste dans la main droite), main d'appui libérée pendant le coup (`punching` dans `supported()`), deux mouvements alternés ;
  - **crosse** : seule la torsion du buste, à 35 % (la prise à deux mains est conservée).
  Les rotations sont stockées en repère monde (`hero-melee-motion-data.js`) puis converties en local à l'exécution, ce qui les rend indépendantes de la locomotion et de la visée.
- **Première personne** : `melee-limb-fx.js`, branché dans `createArmorFeedback` (donc dans tous les niveaux, arène et stand compris), montre
  - le **poing** gauche fermé (gant et manche du jeu, mêmes matières que l'arme tenue) qui part de la garde vers le centre de la vue, calé sur la portée mesurée du clip ;
  - la **botte** (jambe et chaussure lissées, matières de la tenue) qui monte du bas de l'écran vers la droite, pointe en avant.
  Aucun coup à la crosse (le fusil bouge déjà). Muet en casque (WebXR), en troisième personne et quand le joueur est à terre. Aucune lumière ajoutée, rien créé en cours de partie.

## Sources et chaîne
Mouvements CC0 de Quaternius (UAL1 Standard : `Punch_Cross`) et KayKit (`Melee_Unarmed_Attack_Kick`, `Melee_Unarmed_Attack_Punch_A`), voir le document précédent.
`tools/build-hero-melee-paths.mjs` mesure les trajectoires d'extrémités (`hero-melee-data.js`) ; `tools/build-hero-melee-motion.mjs <UAL1_Standard.glb> <Rig_Medium_CombatMelee.glb>`
retargete les os (`hero-melee-motion-data.js`). `hero-melee-pose.js` (module pur) cale ces données sur la chronologie du moteur.

## Vérifié
- Test `tests/485-coups-heros-vue-exterieure-et-fps.test.mjs` (6 cas) : durées, quaternions unitaires, poids du coup, branchements, couche FPS (poing / botte seulement pendant le coup, muette en 3ᵉ personne et en casque).
- Captures du héros (tenue 6, côté) : jambe tendue à l'impact, bras gauche tendu pour les deux poings ; captures FPS sur une page d'essai temporaire (supprimée), matières de repli.
- `482`, `430`, `422` verts ; `feedback` (1 cas) et `363-armor` (3 cas) échouaient déjà sans ces changements.

## Limites
- Rendu logiciel seulement ; rien d'essayé sur iPhone, Dell, Quest, MacBook ni avec une vraie manette.
- Les matières de la page d'essai étaient les matières de repli (pas la teinte réelle du gant) ; la botte est une forme lissée, pas un modèle Blender.
- NOX (squelette à lui) n'a pas de coup libre ; l'arène avec `?renderer=webgl` sous SwiftShader ne s'initialise pas, donc pas de vérification de bout en bout dans un niveau.

## Un coup par appui (19 décembre 2026)
Retour : « Je veux pas un enchaînement automatique. Les coups s'enchaînent si j'appuie plusieurs fois. »
- `meleeCombo` (`armor-combat.js`) ne lance plus la chaîne crosse → pied → poing d'un seul appui : **un appui = un coup**.
- Le 1er appui donne la crosse. Un nouvel appui, une fois le coup récupéré (`next` : 0,56 s après la crosse, 0,52 s après le pied)
  et dans `MELEE_COMBO_WINDOW` (0,65 s), donne le coup suivant : pied, puis poing de la main libre. Le poing ferme le combo
  (reprise `MELEE_FINISH_RECOVERY`, 0,7 s). Appui trop tôt : ignoré. Appui trop tard : on repart de la crosse.
- Il faut une cible à portée à chaque appui (sinon un simple coup de crosse, comme avant). `game.meleeStage` porte l'étape du combo ;
  `game.meleeChain` n'existe plus. Le bouton Charge n'est plus grisé entre deux coups.
- La touche clavier X (coup de crosse seul) est inchangée.
- Tests : `482` (9), `486` (6), `484`, `485`, `481` passent ; `363-armor` (3) et `feedback` (1) échouaient déjà.
