# Coups de poing et de pied libres pour les humains (2026-12-18)

Demande : « Trouve coup de poing et coup de pied ailleurs en open source ». Mixamo exige un compte Adobe : rien n'en est téléchargé.

## Sources retenues (CC0, téléchargées sans compte payant)
- **Quaternius · Universal Animation Library [Standard]** : `Punch_Jab`, `Punch_Cross`.
- **KayKit · Character Animations 1.1 (Free)**, Kay Lousberg : `Melee_Unarmed_Attack_Kick`, `Melee_Unarmed_Attack_Punch_A`.
- Écartée : UAL2 (combos de mêlée), payante.

## Chaîne
`tools/blender/human_melee_clips.py <UAL1_Standard.glb> <Rig_Medium_CombatMelee.glb> <sortie.glb>` (Blender 5, module `bpy`) : même algorithme
que `human_roster.py` (rotation de chaque os dans le repère du monde, alignement du repos, bassin laissé en place), cible = squelette
`Bip01` lu dans `ordre_m1.glb`. KayKit n'ayant ni cou ni clavicule, ces os gardent leur pose de repos. Sortie :
`dist/assets/humans/human-melee.glb` (80 Ko, 4 clips, 23 pistes chacun), à côté de `human-clips.glb` (inchangé).

## Dans le jeu
- `loadHumanClips()` fusionne les deux fichiers ; si `human-melee.glb` manque, les 26 mouvements d'origine restent disponibles.
- `actor.strike(kind, windup)` (`human-actor.js`) : accélère ou ralentit le clip (0,8 à 1,8 ×) pour que l'extension maximale
  tombe à la fin de l'armement. `HUMAN_STRIKES` = instants d'impact mesurés (jab 0,23 s, croisé 0,30 s, pied 0,47 s, crochet 0,53 s).
- `trooper-enemy.js` : au début de `e.meleeIntent` (moteur d'arène), le soldat ORDRE frappe, les quatre coups en alternance.
- Crédits : section « Mouvements de combat » (`index.html`), tableau dans `assets/humans/SOURCES.md`.

## Vérifié
- `tests/484-humains-coups-libres.test.mjs` (5 pass) ; poses vérifiées à l'image sur un soldat ORDRE (garde, bras tendu, pied levé) ;
  dans un navigateur : `strike('kick', .4)` → pied au plus loin à 0,40 s, second coup refusé pendant le premier, refus après la mort.
- `campaign-human-knees` : un échec déjà présent avant ce changement (« stale module for level 1 »).

## Limites
- Ces coups ne sont joués que par les **soldats ORDRE de l'arène**. Le joueur est en vue à la première personne : il ne voit que la pose
  d'arme du bouton Charge (V482) ; ni jambe ni main libre n'y sont modélisées. Le héros vu de l'extérieur (planque) n'a pas de hook de mêlée.
- Aucun essai sur iPhone, Dell, Quest ou MacBook, ni avec une vraie manette. Rendu des poses en logiciel.
