# Bras gauche : grappin + petit canon à énergie (aperçu 429, avant intégration)

Demande : « Le personnage va pouvoir tirer des boules d'énergie électrique depuis le bras gauche. Le bras gauche peut faire
grappin et petit canon à énergie. Modélise ça. Montre-moi avant injection. »

**État : aperçu seulement.** Rien n'est branché dans le jeu : aucun menu, niveau, contrôle ni tenue n'importe ces modules
(test 429). Page d'aperçu non référencée : `apercu-bras-gauche.html` (`noindex`).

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

## À décider avant intégration

- Tenue de déblocage (proposition : tenue 6 Ultimate Carbon ; le grappin reste disponible dès la tenue 4).
- Commande du tir électrique (touche, bouton tactile, gâchette VR), cadence, dégâts, effet sur drones et robots.
- Pose de tir en jeu (bras tendu, fusil tenu à une main) et vue à la première personne.

Vérifications : test `tests/429-left-arm-module-energy-ball.test.mjs` ; rendus SwiftShader (WebGL) et page en mode WebGPU
→ WebGL2 au format téléphone. Aucun essai sur iPhone, Dell ou Quest.
