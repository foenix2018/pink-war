# Viseur : appui long en 3e personne = vue FPS (19 décembre 2026)

## Demande
« En 3p, appuie long sur le viseur = viseur en fps, re appuyer dessus me remet en posture normal, appuie bref fait ce que ça fait déjà. »

## Comportement (bouton de visée tactile)
- **Appui bref** : inchangé (bascule la visée).
- **Appui long (420 ms, `AIM_HOLD_MS`)** en 3e personne : passage en vue FPS avec la visée enclenchée, petite vibration.
- **Nouvel appui** dans ce mode : retour à la 3e personne, visée relâchée.
- La vue enregistrée dans les préférences reste la 3e personne : l'appui long ne change pas le réglage.

## Où
- `dist/level2-input.js` : minuterie, état `aimFps`, rappels `onAimView('enter' | 'exit')`.
- Niveaux tactiles (`couronne-helix`, `ligne9`, `niveau3` à `niveau20`, `m01bis-play`, `m02bis-play`) : branchent `onAimView` sur leur propre changement de vue.
- Arène / stand (`dist/game.js`, `#aim-button`) : même logique.

## Vérifié
Test `tests/488-viseur-appui-long-fps.test.mjs` (4 cas) ; logique jouée dans Chromium ; niveaux 1 bis, 3, 8, 12 et 19 se chargent sans erreur de module (seuls restent des avertissements `NodeMaterial` du rendu logiciel, sans rapport).

## Non vérifié
Aucun essai sur iPhone ni sur autre appareil tactile réel : le seuil de 420 ms est à valider au doigt. Les niveaux n'ont pas été rejoués en jeu.
