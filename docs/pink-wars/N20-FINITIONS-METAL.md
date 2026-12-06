# Chapitre 20 — finitions métalliques

Les vingt équipements Blender et la turbine utilisent le même atlas PBR de
512 × 512 pixels : albédo, relief fin et carte groupée de rugosité/métallicité.
Le métal nu, le métal peint, le caoutchouc et les éléments vitrés ont des
finitions distinctes. Les scans sources (Metal Plate et Rusty Painted Metal,
Poly Haven CC0, déjà présents dans le jeu) sont référencés dans
`dist/assets/ligne9/sources.json` et `dist/assets/cc0/sources.json`.

Aucune image n’est dupliquée dans les GLB : le jeu télécharge une seule fois
les trois images WebP, qui totalisent environ 40 Ko. Les équipements d’atelier
restent à un seul lot de rendu chacun, et se chargent par proximité. Les UV
et quelques pièces supplémentaires augmentent de 49 Ko la somme de leurs
GLB compressés. Les UV de la turbine ajoutent 17 Ko à son GLB.
Pas de modification de collision ni de signalétique.

La pompe reçoit une volute de fonderie asymétrique et des fixations de boîtier,
les armoires des retours de tôle pliés, et la console des joues serties.
Les fichiers Blender de production contiennent les cartes PBR empaquetées
pour un aperçu autonome ; les exports du jeu n’embarquent que la géométrie
et les UV.

## Régénération

```sh
python tools/build-m20-metal-atlas.py
blender -b -t 2 -P tools/build-m20-workshop.py -- /tmp/n20-atelier
blender -b -t 2 -P tools/build-m20-relay.py -- /tmp/n20-relais
```

Compresser les GLB d’atelier avec `gzip -n -9` ; conserver le GLB de turbine
sans compression dans le dépôt. Le matériau global, les textures de la halle,
les armes et le combat ne sont pas modifiés.
