# N05 · Ligne noyée — équipement de maintenance P9 (lot 1)

Sept modèles externes sous licence CC0 uniquement. Sources originales officielles et empreintes MD5 vérifiées, sans téléchargement d’asset propriétaire, NC, ND ni licence inconnue. Découverte via Hugging Face [asset-index](https://huggingface.co/datasets/codepawl/asset-index) et catalogue Poly Haven. Licence officielle : https://polyhaven.com/en/license.

- Industrial Storage Cart — Jule Bielitz : https://polyhaven.com/a/industrial_storage_cart — CC0 1.0.
- Metal Tool Chest — Yann Kervran, John Hutcheson : https://polyhaven.com/a/metal_tool_chest — CC0 1.0.
- Metal Toolbox — Mateusz Sadek : https://polyhaven.com/a/metal_toolbox — CC0 1.0.
- Pipe Wrench — Will Evarts : https://polyhaven.com/a/pipe_wrench — CC0 1.0.
- Plastic Container — PierreB3D : https://polyhaven.com/a/plastic_container — CC0 1.0.
- Power Box 01 — Rico Cilliers, Yann Kervran : https://polyhaven.com/a/power_box_01 — CC0 1.0.
- Ratchet Wrench — John Hutcheson : https://polyhaven.com/a/ratchet_wrench — CC0 1.0.

Les fichiers originaux glTF + PBR et leurs empreintes sont documentés dans dist/assets/m05/obj/provenance.json. Sous Blender 4.3.2/Astra 6.2 : import des géométries réelles, échelle mètres, placement sur support réel, réduction LOD, six modèles dans atlas PBR 1024 avec bordure UV; chariot conservé séparément car UV répétées; conservation PBR AO/rough/metal/normal. Sept modèles sources, non des cubes imités. Nouveaux cadrans et banc mural décoratifs originaux Blender.

Seuls deux anciens empilements de caisses aux coordonnées (-66,46) et (-68,27), le mobilier mural P9 et les faces statiques du pupitre sont remplacés. Tous les volumes de collision existants, vannes interactives, pompes et aiguilles animées, HUD, progression, murs, sols, niveaux 1 et 2 restent inchangés. Chargement asynchrone du kit GLB local : si un groupe, modèle ou ancre manque, les objets d’origine restent visibles.

Tests : captures du moteur WebGL de l’entrée réelle Ligne 9 en mode créateur, mêmes caméras hauteur joueur et état secours; le test local comparatif utilise la base main réelle 9984b807… et la seule modification objets, branche isolée basée sur cumul b8cdcf45… avec patch photo/audio HF préservé. Profil compact 31 184 triangles sur 19 primitives; limites détaillé/compact à 1.36 mm. Mesures des vues :

| Vue | appels avant→après | triangles avant→après |
|---|---:|---:|
| pompes | 317→316 | 171622→176571 |
| cart | 506→504 | 261314→265680 |
| p9-console | 174→176 | 157910→162069 |
| manifold | 63→65 | 115786→122561 |
| local | 85→85 | 131044→131044 |
| secours | 326→326 | 188620→188620 |

Texture objects (moteur) 104→111; hors zone appels et triangles identiques. Chromium headless WebGL logiciel, pas mesure FPS sur iPhone, Mac M2 ou Quest réels. Aucun déploiement public.
