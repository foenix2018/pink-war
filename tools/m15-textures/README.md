# M15 — textures de secours précalculées
Les deux profils reproduisent exactement les 15 maps de surface natives, à leur définition originale. Le fichier `dist/m15-surface-bake.js` charge les WebP sans perte et rétablit l'état final du générateur pseudo-aléatoire avant la création du reste du décor. La génération d'origine reste le repli atomique en cas d'échec de chargement.

Rebuild depuis le dépôt : `node tools/m15-textures/bake.cjs . m15-surface-work`, puis `python3 tools/m15-textures/pack.py m15-surface-work dist/assets/m15-surfaces` (Pillow avec support WebP sans perte). Les fichiers sont vérifiés en RGBA décodé avant acceptation. Si le générateur d'origine change, mettre également à jour la table des fichiers et les graines dans `m15-surface-bake.js` avec le manifeste produit.
