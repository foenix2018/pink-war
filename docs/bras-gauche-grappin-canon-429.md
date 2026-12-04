# Bras gauche : grappin + petit canon à énergie (aperçu 429, intégré au jeu en 430)

Demande : « Le personnage va pouvoir tirer des boules d'énergie électrique depuis le bras gauche. Le bras gauche peut faire
grappin et petit canon à énergie. Modélise ça. Montre-moi avant injection. »

**État : intégré au jeu (430).** Réponse de l'utilisateur à l'aperçu : « Oui tenue 6. Bouton HUD sur l'interface. Et en VR je
te laisse le choix. Les réglages je te laisse faire ce que tu penses le mieux. Non elle baisse le fusil et tire du bras gauche. »
La page d'aperçu reste non référencée : `apercu-bras-gauche.html` (`noindex`). Détail de l'intégration plus bas.

## Modèle (Blender) — `tools/blender/arm_module.py`

Une pièce rigide portée par l'os `LeftForeArm`, modélisée en pose de liaison sur l'armure réelle du jeu, au-dessus des lames
Ultimate Carbon de l'avant-bras gauche (même repère et même méthode que `ultimate_carbon.py`).

- **Semelle de montage** en carbone, deux colliers, liserés lumineux sur les bords.
- **Canon à énergie** (côté pouce) : bloc de condensateurs à ouïes, deux fioles de charge lumineuses dans leur cage,
  canon à quatre bobines de cuivre séparées par des anneaux lumineux, couronne de trois électrodes et lentille d'émission.
- **Grappin** (côté auriculaire) : treuil à tambour et câble enroulé, tube de lancement à liseré, galets de guidage, ancre
  à trois griffes repliée dans la bouche (matière `am_anchor`, masquée quand l'ancre part).
- **Émetteur du bouclier** (face avant) : reprend la fonction du projecteur de la tenue 2.

Sorties : `dist/assets/heroes/arm_module_L.pwm` (8 676 triangles, 9 matières) et `dist/arm-module-anchors.js` (bouches du
canon et du grappin, centre du bouclier, en pose de liaison). Relancer : `cd tools/blender && python arm_module.py`.

## Exécution

- `dist/hero-arm-module.js` : `attachArmModule(model, profile)` pose la pièce sous l'os, partage les matières Ultimate
  Carbon du héros (trame comprise), expose `aim('cannon'|'grapple')`, `setCharge(0..1)`, `setAnchor(rangée)`.
- `dist/energy-ball-fx.js` : `createArmCannonFX` — charge à la bouche (la boule grossit entre les électrodes), boule
  électrique (cœur blanc, plasma, deux coques d'arcs, 7 éclairs régénérés toutes les ~50 ms, anneaux, halos, traînée),
  ondes de tir, impact (éclair, trois ondes, gerbe d'arcs). Même langage que la brèche électrique validée : arcs en
  segments instanciés, matières non éclairées additives, **aucune lumière dynamique**, textures générées une fois, pools
  fixes (aucun objet créé pendant le tir). Rose pour GHJU, bleu pour LYLU.

## Page d'aperçu

`apercu-bras-gauche.html` : les deux héroïnes en tenue 6, bras gauche tendu vers une paroi à 9 m, avant-bras roulé pour
mettre le canon au-dessus, main ouverte paume vers le bas. Modes : tir électrique (charge 0,75 s, boule à 26 m/s, impact)
et grappin (ancre, câble, accroche, rembobinage). Vues : gros plan, module de dessus, vue d'ensemble, impact ; ralenti ×6.
Dans l'aperçu, le projecteur de la tenue 2 et le lanceur de la tenue 4 sont masqués sur cet avant-bras (le module les
remplace).

## Intégration en jeu (430)

### Déblocage et modèle

- **Tenue 6 (Ultimate Carbon)** : `suitCapabilities(6).arc` ; `applySuitLoadout` active `game.arcEnabled` à partir de la
  tenue 6, jamais dans la planque (une charge en cours est annulée en y entrant).
- `shadow-unit-game.js` charge le module à la première mise de la tenue 6 (`ensureArm`) et le pose sur l'os `LeftForeArm`
  avec les matières Ultimate Carbon du héros ; il suit la visibilité de la tenue 6. Sur cet avant-bras, le projecteur de la
  tenue 2 et le lanceur de la tenue 4 sont masqués à partir de la tenue 6 (`outfitMax` 5) : le module les remplace.

### Réglages retenus (`dist/arc-logic.js`, `ARC`)

| Réglage | Valeur | Raison |
| --- | --- | --- |
| Charge | 0,45 s | geste lisible sans ralentir le combat (0,75 s dans l'aperçu, ralenti pour la démonstration) |
| Vitesse, portée | 26 m/s, 36 m | la boule reste visible et esquivable, portée d'engagement des robots |
| Dégâts au contact | 120 | coup lourd ponctuel, réservé par le réarmement |
| Éclaboussure | 60 → 20 dans 2,6 m | utile contre un groupe, sans remplacer la grenade |
| Paralysie électrique | 1,6 s au contact, 0,9 s autour | même effet IEM que le canon à impulsion (gel, étincelles) |
| Réarmement | 4 s depuis le tir | arme d'appoint, pas une arme principale |
| Bruit | 16 m | les robots proches entendent le tir |

La boule est un projectile du moteur (`game.bullets`, arme `arc`) : elle touche robots, drones, tourelles, boucliers
projetés, murs et sol comme les tirs ordinaires. Elle part de la bouche du canon et converge vers le réticule (premier mur,
sol ou robot sur la ligne de l'œil, `arcAimPoint`). Le grappin et le canon partagent le même bras : l'un refuse l'autre.
Le bouclier projeté (même avant-bras) se replie au déclenchement. La mort annule la charge.

### Pose

- **Elle baisse le fusil** pendant la charge et 0,4 s après le tir (`arcLowersRifle`) : le fusil ne tire pas pendant ce
  temps. À la troisième personne, le rig abaisse le fusil dans la main droite (drapeau `arcArm`, `rlh-firefighter.js`) et
  `arc-fx.js` tend le bras gauche vers le point visé (même calcul que l'aperçu), avant-bras roulé canon au-dessus, main
  ouverte paume vers le bas. Le pistolet gauche du VX-9 DUO et la main d'appui sont masqués pendant le geste.
- **Première personne** : l'avant-bras gauche monte dans le champ en bas à gauche, main ouverte : même gant et même manche
  que le bras qui tient l'arme (matières de l'arme, niveau de tenue), module du héros posé dessus (géométries partagées).
  Le fusil plonge hors de la ligne de tir (composition de matrice, aucun niveau à modifier).

### Commandes

- **Bouton HUD** `#pw-arc` (au-dessus du grappin et du bouclier ; sur téléphone à l'horizontale, à gauche du grappin, la
  colonne de droite touchant le panneau de l'arme) : anneau de réarmement, badge ARC / ⚡ / secondes.
- **Clavier** : Y. **Souris** : clic molette sur la scène (défilement automatique annulé). **Manette** : croix directionnelle →.
- **Casque (choix retenu)** : bouton **ARC** au poignet gauche, à côté du grappin et du bouclier ; il **arme la gâchette
  gauche**. Une fois armée, la gâchette gauche tire la boule depuis la main gauche suivie, dans la direction où elle pointe
  (au lieu de la charge à impulsion ou du pistolet gauche). La main droite garde le fusil : en casque, le fusil n'est pas
  bloqué pendant le tir.

### Effets et sons

Charge à la bouche (la boule grossit entre les électrodes, fioles et lentille du module s'éclairent), boule calée sur le
projectile du moteur, éclatement au point d'impact résolu par le moteur, étincelles IEM sur la cible. Pas de traînée laser
derrière la boule. Sons générés en WebAudio (charge montante, décharge, claquement électrique). Aucune lumière dynamique,
pools fixes, aucun objet créé pendant le tir.

Fichiers : `arc-logic.js` (moteur), `arc-fx.js` (pose, visée, effet, sons ; branché par `armor-feedback.js` dans tous les
niveaux), `arc-controls.js` (bouton HUD, clavier, souris, manette), `xr-shield-button.js` / `vr.js` / `mission-xr.js` (casque).

Vérifications : tests `tests/430-arc-electrique.test.mjs` et `tests/429-left-arm-module-energy-ball.test.mjs` ; niveau 17 en
WebGL (SwiftShader) à la première et à la troisième personne. **Aucun essai sur iPhone, Dell ou Quest** ; le casque n'a pas
été testé physiquement.
