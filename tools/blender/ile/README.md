# Île d'ORDRE (chapitre 19) — sources Blender

`zones/ile_relief.py` : `hauteur(x, z)`, seule définition du relief. `ciel19.py` (panorama et éclairage), puis
`SORTIE=…/dist/assets/m19-ile/ ./file.sh "drone 512 24" "ile 256 14" "cote 1024 24"` (géométrie, lumière cuite, paquets).
**Si `ile_relief.py` ou `cote.py` change** : relancer `solides19.py` (hauteurs, zone praticable, collisions → `dist/ile-solides.js`, `rivage.webp`), puis `node --test tests/531-ile.test.mjs`.
`GARDE` / `TOUT` : faces que le tri de visibilité ne doit pas retirer (l'île se voit du ciel).
Kit commun (`commun.py`, `halle.py`, `rue_base.py`, `guerre.py`, `roche.py`, `vallee.py`) : `tools/blender/vallee`, `epilogue`, `planque`, `commun`.
Textures téléphone : `tools/blender/commun/textures_iphone.py dist/assets/m19-ile`.
