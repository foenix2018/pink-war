# Décors de l'épilogue : chaîne Blender

Même principe que `tools/blender/planque` et `tools/blender/stand`. Quatre zones, un seul quartier de Vesper cinq semaines après la chute d'ORDRE.

| Zone | Moment | Fichier |
|---|---|---|
| `rue` | avant l'aube, sans courant puis rallumée | `zones/rue.py` |
| `toit` | lever du soleil, les deux héros | `zones/toit.py` |
| `vesper` | la ville vue du toit | `zones/vesper.py` |
| `jour` | la même rue, huit heures quarante | `zones/jour.py` |

**Direction artistique** : le monde a connu la guerre. Rien n'est neuf : immeubles éventrés, étages condamnés, suie au-dessus des fenêtres, impacts de rafales, cratères rebouchés, viaduc coupé puis réparé par un pont Bailey, blindé d'ORDRE brûlé devenu jardinière, grues sur les tours. La vie a repris dedans.

1. `zones/rue_base.py` : la rue commune aux deux heures ; `zones/guerre.py` : tout ce que la guerre a laissé (`immeuble_ruine`, `squelette`, `bailey`, `blinde`, `rafales`, `suie`…).
2. `ciel_ep.py`, `ciel_aube.py`, `ciel_jour.py` : trois ciels calculés, en HDR pour la cuisson et en WebP pour le jeu. `images_ep.py`, `images_guerre.py` : affiches, portraits dessinés, fresque, écrans, suie.
3. `fais.sh <zone> <taille lightmap> <échantillons>` ; `file.sh "toit 2048 24" "vesper 2048 12" …` pour enchaîner. `essai.py <zone>` vérifie la géométrie seule.
4. Le soleil est cuit dans une seconde lightmap (`-lv`) ; sa direction est recopiée dans `SOLEILS` (`dist/epilogue-actes.js`) : changer l'une oblige à changer l'autre.
5. `tools/blender/commun/textures_iphone.py dist/assets/epilogue` après chaque emballage.
6. `enfants.json` : les trois avatars d'enfants, pour `human_roster.py`.
7. `film.mjs` : captures du film à un instant donné (page d'essai locale) ; `heurts.mjs` : habitants qui se croisent de trop près. `tests/522-epilogue-premier-matin.test.mjs` contrôle le découpage.

Un module de zone importé par `import *` transmet aussi `contexte()` (façades d'en face) : l'effacer (`del contexte`) quand la zone doit recevoir le soleil. Pièces mobiles (`matière@nom`) : `tram`, `ecran-attente`, `ecran-merci`, `navette0` à `navette3`, `metro`.
