# Forêt des Sources — ramification des hêtres et des sapins

Base publique : `dbfe244198cd43d20ae748b66b75d5195adcd77e`. Comparaison visuelle et triangles : le lot local « Moulin + Moellons » juste avant le changement d'arbres, avec la même caméra, la même heure et le même profil WebGL. Ce lot s'ajoute à ses sources et ne réinitialise pas le relief, l'eau, les matériaux et les moellons.

- Tronc et branches effilés en 3D, rameaux dont les feuilles et les aiguilles sont découpées à partir de deux petites cartes locales. Pas de boule opaque, de carte orientée vers la caméra ni de matériau transparent à trier.
- Les trois maillages par espèce gardent le même placement des branches principales. Les versions proches rajoutent des rameaux croisés, celles au loin réduisent les ramifications. Les 1 300 arbres jouables, leur répartition, les distances de niveau de détail et les colliders restent inchangés. Les arbres du versant échantillonnent désormais le triangle visible sous le tronc.
- Les maillages compressés ProcThreeTree précédents restent reproductibles pour la référence et les tests, mais ne sont plus importés par la scène. Les textures d'écorce et la feuille source du hêtre restent issues de ProcThreeTree (MIT, licence livrée). Le script local Python/Pillow génère les deux cartes de ramilles.
- Mode Performance, captures fixes au gué (deux sens) et à l'aqueduc : 280 368 → 262 878, 248 979 → 242 122 et 111 454 → 105 298 triangles sur l'ensemble de la scène, quatre appels de dessin additionnels par vue. Ces chiffres ne prédisent pas à eux seuls les FPS. Géométrie des arbres proches/intermédiaires : au moins 65 % de triangles en moins par arbre dans les profils testés. 62 tests ciblés, pas de mesure sur un iPhone ou une tablette réelle.
- Aucune mise en ligne.
