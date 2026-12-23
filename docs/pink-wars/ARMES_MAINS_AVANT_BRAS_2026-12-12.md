# Armes à la taille des mains et avant-bras FPS selon la tenue — 12 décembre 2026

> Avant-bras remplacés le 23 décembre 2026 : voir [AVANT_BRAS_FPS_BLENDER_2026-12-23.md](AVANT_BRAS_FPS_BLENDER_2026-12-23.md).

Demande : « Sondes les armes, adapte leurs taille et forme aux mains du jeu, puis assure-toi qu'en fonction de la tenue
choisie les avant-bras visibles changent. »

## 1. Sonde des armes

Mesures dans le vrai assemblage du jeu (gants RLH V40, rendu logiciel) :

- Le poing du gant se referme sur une poignée de 3,6 × 4,7 cm (`GRIP` de `hands.js`).
- Les poignées des armes faisaient 6,6 à 10,5 cm de large et descendaient 6 à 12 cm sous la main : le gant était
  posé sur la poignée au lieu de la tenir.
- Les armes elles-mêmes étaient trop grandes pour les mains (pistolet de 40 cm, NEXUS de 93 cm, ARES de 1,16 m).

## 2. Taille et forme (`dist/weapons.js`)

- `WEAPON_FIT` : échelle par arme autour de la poignée (le point où se pose la paume) : VX-9 et DUO 0,60, NEXUS 0,62,
  ARES 0,88, THORN 0,68, NOVA 1 (déjà ajusté), sabre 0,72, M12 0,82, VORTEX 0,78, IEM 0,82, GROZA 0,74.
  Bouche, appui de la main gauche, viseur, chargeur, éclair de tir et émetteurs suivent la même échelle.
  `WEAPON_SOURCE_FRAME` garde les cotes d'origine des modèles (tests des modèles nus).
- `GRIP_SHAPE` / `gripReshape` : la poignée des armes modélisées (VX-9, NEXUS, THORN, VORTEX, GROZA) est resserrée
  en largeur et raccourcie pour finir à environ 5 cm sous la paume ; fondu de 6 mm aux bords, normales corrigées,
  géométrie clonée (le modèle partagé n'est pas modifié).
- Résultat : poignées de 3,7 à 4,5 cm de large ; longueurs VX-9 24 cm, NEXUS 57 cm, ARES 97 cm, THORN 75 cm,
  M12 82 cm, VORTEX 83 cm, IEM 1,01 m, GROZA 70 cm ; réticule centré pour toutes les armes.
- Ces armes sont aussi plus petites en vue extérieure (même modèle).

## 3. Avant-bras FPS selon la tenue (`dist/fps-outfit-arms.js`)

Constat : dans les niveaux, le fusil FPS (`model.createGun()`) ne recevait jamais la tenue : ses bras restaient en
tenue 1 quelle que soit la tenue portée.

- `level2-player.js` habille chaque fusil FPS (manchette longue) avec `dressFPSArms` et relie `model.setLevel` :
  chaque niveau appelle déjà `model.setLevel(game.hideoutArmorLevel)`, donc tous les niveaux de campagne suivent la tenue.
- Chaque gant porte les vraies protections d'avant-bras de la tenue, celles du personnage vu de l'extérieur :
  `cs1…cs5_forearm_R/L.pwm` (tenues 1 à 5), `uc_forearm_R/L.pwm` (tenue 6), mêmes matières (métal strié, carbone),
  liserés rose pâle pour GHJU (rose vif en tenue 6) et bleus pour LYLU.
- Pose : repère de l'avant-bras du personnage (os Mixamo au repos) → repère de la manchette FPS (poignet, axe du coude,
  dos de la main), échelle d'après le rayon mesuré de la manchette ; là où la manchette (plus large de côté qu'un vrai
  avant-bras) passerait à travers une pièce, cette partie est écartée de toute son épaisseur pour finir 3 mm au-dessus.
  Mise en place à la première image animée après un changement d'arme ou de tenue.
- Les protections propres au gant FPS (`brassard`, `blindage`, `manche_tactique`…) sont masquées tant que celles de la
  tenue sont là (`setVambrace` dans `rlh-gloves.js`, relayé par `hands.js`), et reviennent si le chargement échoue.
- Tenue 6 : le rebord de poignet (`uc_edge`) n'est pas posé en FPS : fait pour le poignet fin du personnage, il
  dépassait autour du gant. La tenue 6 vue de l'extérieur n'est pas modifiée.
- Pièces téléchargées seulement à la première mise de la tenue : les mêmes fichiers que la tenue vue de l'extérieur
  (30 à 100 Ko par tenue pour les deux avant-bras).
- Pages de débogage (`?debug`) : `window.__PW_SOLDIER` donne accès au personnage pour changer de tenue.

## Main gauche des armes à deux mains (12 décembre 2026, suite)

Demande : « La main avant gauche doit aussi reposer de manière conforme comme quand je prends un fusil d'assaut […]
La elle passe à travers. »

- Avant : la main libre reprenait le poing vertical de la main de tir, posé sur l'axe du canon : elle traversait le
  garde-main (jusqu'à 18 000 sommets du gant à l'intérieur de l'arme, 7,7 cm de profondeur sur le VORTEX ; ARES : main
  dans le vide sous l'arme).
- Maintenant : prise par-dessous, comme sur un fusil d'assaut : paume sous le garde-main, index vers la bouche, doigts
  refermés sur le flanc droit, pouce sur le flanc gauche (`SUPPORT_GRIP` et `supportGripQuaternion` dans `weapons.js`).
  Point de prise, rotation autour du canon et ouverture des doigts mesurés arme par arme sur les vrais modèles :
  la main touche l'arme sans la traverser (0 à 3 sommets à l'intérieur, au plus 4 mm sur le THORN).
- NOVA (poignée avant verticale) : poing fermé sur la poignée, décalé pour ne plus la traverser. VORTEX : main à plat
  sous l'arme (doigts plus ouverts, son garde-main est trop large pour être empoigné).
- M12 (pompe) : main refermée sur la pompe, qui suit son va-et-vient ; avant-bras orienté plus bas pour que le bout
  de la manche gauche ne rentre pas dans l'écran à la visée.
- `hands.js` : `setBaseQuaternion` garde cette orientation d'une image à l'autre (l'animation du gant écrasait la
  rotation à chaque image). La réalité virtuelle vise toujours `supportPoint`, qui suit le nouveau point de prise.
- Test `436-support-hand` : prise définie pour chaque arme à deux mains (pas pour les pistolets DUO), orientation
  conservée par l'animation, main posée sans traverser (manche courte et bras complet). Tests `338-grip-hold`
  adaptés au nouveau point de prise.

## Vérifications

- Tests `434-weapon-hand-fit` (largeur des poignées, cotes, bouche et viseur) et `435-fps-outfit-arms` (six
  avant-bras différents, pièces autour de la manchette, liserés, masquage des protections du gant, branchement des
  niveaux).
- Captures dans le niveau 17 (rendu logiciel) pour GHJU et LYLU, tenues 1 à 6.
- Rien n'a été essayé sur iPhone, Dell, Quest ou MacBook physiques.

## Limites

- Les pièces de la tenue suivent l'avant-bras, pas les plis du poignet : en flexion forte du poignet, le bord côté
  main peut s'écarter de quelques millimètres.
- Le viseur du GROZA était déjà caché derrière une pièce avant ce changement (non corrigé ici).
- Les bras FPS d'autres effets (`arc-fx`, grappin, bouclier projeté) gardent leur gant simple.
