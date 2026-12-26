# Diagnostic à l’écran

`dist/pw-diag.js` est chargé en tête de toutes les pages de jeu (règle testée par `tests/diagnostic-ecran.test.mjs`).
Il s’ouvre seul si l’appareil coupe l’affichage 3D ou si l’image reste noire ; une pastille « Diagnostic » apparaît en cas d’erreur.
Ouverture manuelle : trois doigts maintenus, Ctrl+Maj+D ou `?diag=1`. Aucune donnée n’est envoyée.
