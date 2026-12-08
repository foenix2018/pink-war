# Chapitre 03 · intégration de la reconstruction Blender

**But** : remplacer le chapitre 3 dans le parcours de campagne, sans superposer la reconstruction à l’ancien décor. Cette branche ne bascule pas encore le jeu public. L’entrée `niveau3-reconstruction.html` charge uniquement les deux premiers secteurs avec le moteur du chapitre. Le reste de la campagne n’est pas raccordé à cette géographie. Ne pas publier l’entrée normale avant les deux parcours complets.

## Générer l’ouverture

1. Préparer l’ambulance CC0 comme indiqué dans le README d’art. Construire la scène via `build_avenue.py -- SORTIE --validate-only` sans `--rail` (sinon l’ambulance serait attachée au train).
2. `blender -b SORTIE/vesper-avenue.blend -P art/m03-reconstruction/export_opening.py -- GLB`
3. Placer `ouverture.json` dans `dist/assets/m03-reconstruction`. Compresser séparément les trois GLB (avenue, annexe et ambulance) avec `gltfpack -cc -kn -km -ke`, puis placer les sorties du même nom dans ce dossier. Le moteur utilise son décodeur Meshopt existant. Les trois GLB et le manifeste versionnés peuvent être régénérés par ces commandes.
4. Lancer le serveur local et visiter `niveau3-reconstruction.html?character=ghju` et `?character=lylu`. Les coordonnées de scène sont en mètres ; conversion Blender (x,y,z) vers Three (x,z,−y).

## Vérifier

- `node --test tests/m03-reconstruction-opening.test.mjs` : règles inchangées, réarmement et restauration, document, kit et déclenchement de l’embuscade pour les deux personnages.
- `node art/m03-reconstruction/check-opening-walk.mjs dist/assets/m03-reconstruction/ouverture.json` : déplacement du personnage dans le moteur physique, du trottoir au coffret, puis archives et kit, sans saut.
- Tester le rendu WebGPU et WebGL, le guidage, la lumière avant/après réarmement et les collisions en conditions réelles. Un test de logique seul ne valide pas les images, les performances ou un appareil réel.
- Prochain lot : exporter l’atelier et le dépôt, placer le manifeste et le vérin, puis raccorder les prisonniers, l’escorte, les chronos et le train sanitaire. Conserver un retour au chapitre précédent jusqu’à validation des deux parcours et de la transition au chapitre 4.
