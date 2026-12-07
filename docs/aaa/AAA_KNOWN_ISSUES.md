# Défauts connus et limites

## Environnement de test (permanent)
- Aucun appareil physique testé (iPhone 14 Pro, MacBook M2, PC / tablette Windows, Quest 3) ; aucune cadence matérielle mesurée.
- Chemin WebGPU non exécutable ici (aucun adaptateur) : repli WebGL2 logiciel uniquement.
- Blender indisponible : pas de nouvelle modélisation / export / bake Blender ici.
- Historique git superficiel (73 commits) : pas d'archéologie complète.

## Constatés en Phase 00
1. *(Corrigé à l'incrément 1 du prologue)* **Scène 3D du préquel non branchée.** `dist/m00-vesper-renderer.js` (`initPrologueRenderer`) et ses modules `m00-vesper-*` sont testés (`tests/m00-vesper-*.test.mjs`) mais **aucune page ne les charge** : `prologue.html` / `story-prologue.js` n'affichent que du texte et des illustrations. La documentation (`M00_LE_JOUR_DE_LA_CHUTE_2026-12-03.md`) décrit pourtant une version 3D comme « point d'entrée » du préquel.
2. **Qualité de la scène 3D orpheline.** Rendue en harnais (captures `avant/3d-orphelin-*`), elle montre des immeubles en volumes simples, sol et façades peu détaillés : elle ne soutient pas la comparaison avec les illustrations du préquel et enfreint plusieurs interdits de la charte AAA.
3. Registre `campaign-architecture-review.json` : états `zone-audit-pending` et trois secteurs « visuel en attente » (N14 `pink`, N16 `access`, N20 `sector-7`).
4. Baseline de tests : voir `AAA_TEST_REPORT.md`.
5. Test déjà en échec avant la refonte : `tests/374-heritiers-du-silence.test.mjs` « Acte I and II follow the bible chapter by chapter ».
6. Le nom « CONVERGENCE » de la directive désigne le chapitre 14 ; le chapitre 20 s'appelle « La dernière veille » dans le dépôt.
