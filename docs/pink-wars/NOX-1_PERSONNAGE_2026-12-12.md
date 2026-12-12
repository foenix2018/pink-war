# NOX-1 : nouveau personnage mobile (12 décembre 2026)

Demande : intégrer NOX-1 (laboratoire `NOX-1_LAB_V7_Mouvements.html`), corriger ses mouvements, lui appliquer le HUD et les armes de Pink Wars, en faire « le personnage le plus mobile ».

## Activation
`?character=nox` (page d'accueil, entraînement, arène). **Pas encore dans le menu** : `CHARACTERS` n'a pas changé, `characterForId('nox')` renvoie GHJU sans l'option. Les niveaux de la campagne (`level2-player.js`) ne le connaissent pas encore.

## Mouvements (38 clips `nox_*` dans `assets/nox/nox-1.glb`)
- Source : captures Mixamo et Universal Animation Library de Quaternius (CC0), retargetées sur le squelette du robot par `tools/bake_nox_mocap.py` (FBX → GLB : `tools/blender/fbx2glb_mixamo.py`). Provenance : `assets/nox/nox-sources.json`.
- Marche, course, sprint, course ninja, marche arrière, pas de côté (marche et course), accroupi (huit directions), saut, double saut (salto), triple saut (saut ninja), chute, réception (légère, dure), roulade, glissade (entrée, boucle, sortie), escalade, choc, rechargement de pistolet, coup de poing.
- `dist/nox-soldier.js` choisit le clip d'après la vitesse réelle dans le repère du robot (avant / arrière / côté), enchaîne les sauts d'après `airJumps`, déclenche roulade ou réception à la chute et règle la vitesse de lecture sur la vitesse au sol. Le visage change d'expression (effort, grimace, sourire en tirant).
- Les deux mains sont placées sur l'arme par IK à deux os (`solveChain`) : le fusil est tenu à sa vraie poignée et à son garde-main, sans pose figée. Les gants humains des armes sont masqués : ce sont les mains du robot.

## Mobilité propre (`NOX_PROFILE.mobility`, lue par `game.js`)
Triple saut (`maxAirJumps: 2`), saut +8 % (`jumpMul`), jambes +28 % (`speedMul`), glissade rechargée en 45 % du temps (`slideCooldownMul`). `locomotion.js` et `game-logic.js` ne lisent ces champs que s'ils existent : **GHJU et LYLU sont inchangés** (un seul saut aérien).

## HUD, armes, vue à la première personne
Le HUD, les onze armes et leurs animations sont ceux du jeu. En vue à la première personne les avant-bras sont noirs à liserés verts (`NOX_PROFILE.armor`).

## Limites
- Rendu logiciel seulement ; aucun essai sur iPhone, Dell, Quest ou MacBook physiques, aucune cadence mesurée.
- **Droits** : les clips viennent de Mixamo (conditions Adobe) et de Quaternius (CC0) ; le modèle du robot est celui fourni par l'utilisateur.
- Le sprint, le triple saut et la glissade sont vérifiés par l'état de la machine à états en jeu (`__NOX_DEBUG.soldier.state`) et sur images fixes ; l'enchaînement visuel n'a pas été jugé en mouvement.
- L'escalade et la roulade jouent leur clip sur place (le déplacement reste celui de la physique du jeu).
- Face du robot : toujours l'expression « calme » à l'arrêt ; mains du robot sans doigts animés sur l'arme.
- Test : `tests/443-nox-1.test.mjs`.
