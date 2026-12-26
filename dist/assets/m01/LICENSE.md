# Chapitre 1 — décor Blender : provenance et licences

Géométrie, lumière et reflets : production Pink Wars (scripts `tools/blender/m01`, Blender / Cycles).

Matières photographiées, toutes CC0 1.0, ramenées à une teinte neutre puis colorées par zone :

- ambientCG (https://ambientcg.com, CC0 1.0) : Bricks059, Bricks066, Bricks075A, Bricks090, Rust003, CorrugatedSteel009, PavingStones138, Planks021, Moss002, Fabric030 ; lierre composé à partir de LeafSet023. Les autres matières sont celles du chapitre 18 (`../m18/LICENSE.md`).
- Poly Haven (https://polyhaven.com, CC0 1.0) : ciel « Kloppenheim 07 (Pure Sky) », teinte reprise.

Panneaux et écrans (`img-*.webp`) : textures d'origine du chapitre 1, Pink Wars.
Épaves (`cc0/`) : voir `docs/pink-wars/M01_VOITURE_CC0_20261201.md`.

## Matières N1 photographiées importées depuis Hugging Face

Dataset : [Poly Haven 1K game materials](https://huggingface.co/datasets/hanshuo123i/polyhaven-textures-1k), révision `1e9f0c560ef92f1422dbaa3f2e8776f4903648f1`. Trois matériaux vérifiés auprès de l'auteur / éditeur des originaux :

| Rôle | Asset Poly Haven CC0 | Auteur(s) | Largeur photographiée |
| --- | --- | --- | --- |
| asphalte | [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel | 3 m |
| coffrage | [Concrete](https://polyhaven.com/a/concrete) | Rob Tuytel | 4 m |
| sol | [Brushed Concrete](https://polyhaven.com/a/brushed_concrete) | Dimitrios Savva (photo), Dario Barresi (traitement) | 2,5 m |

Les neuf cartes 1K (diffuse, normal OpenGL, roughness) sont issues des fichiers nommés dans `sources-hf.json`. [Licence officielle CC0 1.0 de Poly Haven](https://polyhaven.com/license) : utilisation, modification et redistribution permises, y compris commerciale. Aucun fichier de modèle n'a été exécuté, ni aucune géométrie modifiée.

Traitement : albédo ramené à la luminance moyenne .5 en lumière linéaire et teinte neutralisée pour conserver la patine et l'éclairage Blender existants ; normal map OpenGL et rugosité conservées (rugosité normalisée comme la chaîne actuelle). WebP 1024² sur bureau et 512² sur téléphone sans ASTC ; paquet ASTC 5×5 512² couleur + rugosité dans l'alpha, même nombre de mips qu'auparavant. Les textures remplacent les trois familles uniquement pour le dossier m01 ; assets et éclairage des autres chapitres inchangés.
