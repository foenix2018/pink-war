# Rapport de tests

Commande : `node --test tests/*.test.mjs` (Node 22, un seul lot à la fois : deux suites simultanées dépassent la mémoire). Les captures et mesures de navigateur utilisent Chromium + SwiftShader.

| Date | Point | Tests | Réussis | Échecs | Remarque |
|---|---|---|---|---|---|
| 2026-12-07 | Référence avant refonte (`016ae4e3`) | 3 053 | 2 948 | 105 | Échecs préexistants, liste non liée au prologue sauf « generated map data is current » (dérive des objectifs N19 / N20). |
| 2026-12-07 | Après incrément 1 du prologue | 3 057 | 2 953 | 104 | +4 tests (`prologue-world-wiring`), **0 nouvel échec**, 1 échec corrigé (carte de l'histoire régénérée). |

Les 104 échecs restants existaient avant la refonte (combat, armures, ennemis, M02, textures…) : ils ne sont pas traités par le chantier du prologue et sont conservés ici comme référence. Liste complète dans les journaux de la session (comparaison des noms avant / après : aucune différence sauf l'échec corrigé).

## Contrôles navigateur (prologue)
- Bureau 1440 × 900 et iPhone émulé 393 × 852 : lecteur prêt, scène 3D visible, navigation jusqu'à la dernière entrée, 0 erreur JavaScript, 0 requête échouée.
- Non fait : appareil physique, WebGPU natif, VR, lecture audio.
