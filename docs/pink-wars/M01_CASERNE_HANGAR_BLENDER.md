# Niveau 1 · Caserne 07 · Équipement du hangar

Base de comparaison : `1ddc8a8`. Deux rangements sur leur emprise d'origine : porte-ARI (4,40 × 0,90 m) et rack à tuyaux (4,00 × 0,90 m). Collisions, passage de service, porte sectionnelle et progression inchangés.

- ARI : bouteilles aux fonds bombés, sabots, dosserets, bretelles, boucles, flexibles et manomètres. Tuyaux : enroulements tissés, sangles et raccords. Châssis ouverts, traverses de retenue et platines au sol. Le fichier Blender éditable est reproductible avec `tools/build-m01-hangar-gear.py`.
- Kit de 110 016 octets compressés, chargé une fois à l'approche. Six maillages, trois familles PBR par rack, couleurs par sommet. Le décor de secours reste intégralement visible si le modèle manque.
- 8 944 triangles pour les deux rangements, contre 16 996 en profil mobile et 61 276 en profil détaillé pour les versions procédurales. Pas de nouvelle texture téléchargée. Le niveau réutilise ses textures acier pour les détails élevés.
- Deux réglettes fixées au mur éclairent les faces des casiers avec les lumières déjà disponibles (deux ou trois suivant le profil). Pas de nouvelle lumière dynamique ni de nouvelle carte d'ombre. Les volumétriques du hangar s'éteignent en cas de panne et ne sont pas rendus depuis les autres pièces. Le jour entre progressivement à l'ouverture du portail.
- Ombres de contact resserrées aux platines et sous les tablettes, dans la carte de contact existante. Elles suivent l'option d'ombres du jeu. Les racks reçoivent les ombres mais ne créent pas de passe dynamique.

Recette : `node --test --test-concurrency=4 tests/m01-*.test.mjs tests/industrial-hardware.test.mjs`. 121 réussites, 1 échec d'exposition au crépuscule déjà présent sur la base (`0.99` au lieu de `1.08`).
