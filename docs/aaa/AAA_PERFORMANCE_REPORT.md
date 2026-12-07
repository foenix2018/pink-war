# Rapport de performance

Mesures en Chromium + SwiftShader (rendu logiciel) : elles comptent triangles, appels de dessin, mémoire et temps de chargement. **Elles ne sont pas des cadences matérielles.**

## Préquel / scène Vesper (état initial, 7 décembre 2026, 1280 × 720, WebGL2 logiciel)
- Lots d'architecture : 52 ; repères urbains : 2 648 triangles, 18 lots ; détails d'intérieur : 9 788 triangles, 25 appels ; 6 véhicules, 6 piétons, 2 écrans publics.
- Profil compact (téléphone / économie) : géométries réduites déjà prévues par `compact`.

## Préquel avec la scène 3D branchée (incrément 1, iPhone émulé 393 × 852, local)
Lecteur prêt 67 ms (sans 3D : 82 ms) ; scène visible ≈ 3 s ; requêtes 8 → 42 ; octets reçus 291 Ko → 2 916 Ko ; désactivable (`?prologue3d=0`, économie de données).
