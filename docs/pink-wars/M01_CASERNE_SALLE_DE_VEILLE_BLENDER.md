# Niveau 1 · Salle de veille de la Caserne 07

La régie comporte trois pupitres d’intervention en tôle pliée. Les pieds
inclinés laissent la place devant les sièges ; les goulottes et passages de
câbles sont visibles sous les plateaux. Les trois écrans gardent leurs vues
existantes et ne s’allument qu’avec le courant de la Caserne 07.

La tablette en hêtre reçoit une batterie distincte, un émetteur avec affichage
du canal 07, une antenne et un micro filaire. Un seul poste est visible avec
le kit Blender. L’affichage fonctionne faiblement sur batterie ; il devient
plus lumineux quand on rétablit le groupe. L’écoute du document radio ne
change pas, pas plus que la main courante ou la porte vitrée coulissante.

Les ancrages, les collisions et les éclairages du secteur sont inchangés.
Le GLB compressé est demandé une seule fois à l’approche du secteur.
Le mobilier et le poste d’origine restent accessibles comme secours si
l’asset ne peut pas être chargé.

## Reproduire et vérifier

```sh
blender -b -t 2 -P tools/build-m01-dispatch-room.py -- /tmp/Caserne-07-Salle-de-veille.blend
node --test --test-concurrency=4 tests/m01-*.test.mjs tests/industrial-hardware.test.mjs
```

Le GLB utilise des matériaux PBR et les scans d’émail/acier du chapitre
sur les profils qui le permettent. L’affichage change de matériau émissif,
sans ajouter de source dynamique.
