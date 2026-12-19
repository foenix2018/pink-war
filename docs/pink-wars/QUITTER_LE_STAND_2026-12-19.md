# Quitter le stand puis lancer un niveau : retour à l'accueil d'origine (19 décembre 2026)

## Symptôme
Après avoir quitté le stand de tir (hors refuge), lancer n'importe quel niveau relançait le stand.

## Cause
`entry.js` pilote l'accueil (mode Histoire, carte des chapitres, tous les chapitres 1 à 20).
Dès que `game.js` est chargé pour le stand, il reprend le bouton JOUER (`$('play-button').onclick = start`)
et les boutons de mode. `home()` gardait ce lobby de `game.js` avec `selectedMode='training'` :
JOUER relançait donc le stand, et la liste de modes de `game.js` ne connaît pas les chapitres 9 à 20
(un choix hors liste retombait sur le chapitre 1).

## Correction
`home()` (`dist/game.js`) : hors refuge, quitter le stand, l'arène, le laboratoire ou la brèche recharge
`index.html` (héros, rendu `webgl` et qualité conservés, aucun `mode` / `source` / `autostart`).
L'accueil d'origine reprend la main : mode Histoire par défaut, carte et tous les chapitres.
Le retour au refuge (`entrance=range`) est inchangé et passe avant.

## Vérifié
- Test `tests/489-quitter-stand-retour-accueil.test.mjs` (5 cas, lecture du code).
- `index.html?character=ghju` se charge sans erreur dans Chromium (rendu logiciel) et n'ouvre pas le stand.

## Non vérifié
Le stand lui-même ne démarre pas sous le rendu logiciel de ce banc : le parcours complet
« stand → quitter → niveau » n'a pas été rejoué à la main. Aucun essai sur iPhone, Dell, Quest, MacBook
ni à la manette.
