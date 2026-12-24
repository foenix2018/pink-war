# Fluidité : règle pour tout nouveau niveau

Demande du 24 décembre 2026 : chaque nouveau niveau comporte un système de fluidité et d'économie GPU,
en gardant au maximum le rendu graphique. Le test `tests/fluidite-niveaux.test.mjs` échoue pour toute
nouvelle page qui ne le respecte pas.

## Obligatoire

1. Créer le moteur avec `createLevelFluidity` (`dist/level-fluidity.js`), jamais `new WebGLRenderer`.
   Il apporte la résolution adaptative (`render-budget.js`) et coupe la vérification des shaders
   (`?shaders=verif` pour la rétablir en débogage).
2. Temps d'image : `tick(now, xr)` puis `slices(dt)` pour les déplacements. Pas de plafond court
   (`Math.min(.05, …)`) : sous 20 images par seconde le héros avancerait au ralenti.
3. `prewarm(salle, camera, scene)` pour chaque salle, renfort ou effet, avant sa première apparition.
4. HUD : `writeAttr`, `writeText`, `writeHidden` pour tout ce qui est rafraîchi à chaque image.
5. Ne pas calculer ce qui est invisible (objet masqué, salle fermée, effet éteint).

## À garder

Décor, matières, lumière cuite et ombres ne sont pas réduits par cette règle : seule la résolution
baisse, et seulement quand la cadence mesurée ne tient pas.

## Ce que la règle ne garantit pas

Une cadence sur un appareil donné : mesurer sur l'appareil visé. La liste des pages antérieures est
figée dans le test ; elles ne sont pas toutes conformes.
