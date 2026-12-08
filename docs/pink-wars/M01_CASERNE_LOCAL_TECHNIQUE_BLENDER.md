# Chapitre 01 · Caserne 07 · Local du groupe électrogène

Base : `7047d8ee6f1462812fcd908f5493c85e78dab75d`, premier lot Blender des portes de service. Cette passe est limitée au local technique du niveau 1.

- **Accès** : vantail, dormant, joints et seuil du kit Blender AEGIS. Les gonds s’ouvrent vers le local et non en travers du couloir. Le linteau solide correspond à la maçonnerie visible, au-dessus de la baie de 3 × 2,40 m, sans réduire la largeur traversable.
- **Cuve journalière** : pieds, bac de rétention, selles, fonds bombés, feuillards, évent, vidange et jauge en place dans le gabarit d’origine. Retire l’ancien accessoire de pression ajouté en doublon.
- **Tableau** : caissons avec plinthe, vantaux à feuillure, charnières, poignées, fenêtre d’instruments, disjoncteurs sous capot et presse-étoupes. Son voyant s’allume à la fin de la montée en charge existante, sans ajouter de lumière dynamique.
- **Fonctionnement préservé** : groupe et ventilateur, vanne de gazole, démarreur, sons, emprise des équipements et transmission de progression vers le hangar. La géométrie de secours reste disponible si l’export ne se charge pas. Le trafic de textures n’augmente pas : le kit de 50 640 octets (3 732 triangles) réutilise des cartes de relief/rugosité déjà chargées sur les profils qui les utilisent, avec réemploi du kit de porte.

## Vérification

`blender -b -t 2 -P tools/build-m01-technical-room.py -- /tmp/Caserne-07-Local-technique.blend`

`node --test --test-concurrency=4 tests/m01-*.test.mjs tests/industrial-hardware.test.mjs`

Le test historique d'exposition `0.99 !== 1.08` est déjà en échec sur la base de cette branche. Les tests de ce lot couvrent la géométrie, le repli, le voyant, le passage, l’ordre des commandes et le point de sauvegarde. Comparatifs avec le moteur du jeu et contrôle des commandes sur profil iPhone émulé (Chromium/WebGL, pas un appareil physique).

Secteur suivant : salle de veille et radio, porte vitrée, poste radio et table du journal. Les vestiaires restent le secteur suivant celui-là.
