# Niveau 5 — Lot 2 : équipements techniques et poste de secours

## Périmètre
Suite du lot 1 (commit 54211271447fb3897916ec092c72073c017eb95a), aucune modification des niveaux 1–2, du layout, des collisions, du HUD ni des règles de mission. Modélisation originale Astra 6.2 + Blender 4.3.2, accessoires authentiques CC0 importés et textures PBR originales conservées.
- 3 vannes, mêmes coordonnées et même pivot animés : fonte, bride boulonnée, volant 5 rayons, fixations murales, témoin et gaine ancrée. Le label original est déplacé devant la conduite pour rester lisible.
- 2 armoires électriques, portes/joints, poignées, grilles de ventilation, charnières, plaques et témoins; commande tableau d’origine maintenue.
- Coffret mural de répartition, boîtiers et gaines.
- 2 brancards tubulaires avec traverses et patins, tissus bombés, table de secours avec radio, flacons, pansements, vrai boîtier médical et ruban; armoire de premiers secours.
- Remplacement atomique : si une ancre ou un fichier manque, le décor précédent reste. 34 éléments d’origine masqués, aucun collider ajouté ou supprimé.

## Licences
Sources externes uniquement CC0-1.0, licence officielle https://polyhaven.com/en/license . Medical Box, Ulan Cabanilla (https://polyhaven.com/a/medical_box) et Medical Tape, Miroslav Turura (https://polyhaven.com/a/medical_tape). Dix fichiers MD5 contrôlés côté source. Les modèles et PBR authentiques sont conservés dans le fichier maître; source détaillée dans n05-equipment-lot2-provenance.json. Les autres modèles sont des créations originales purement décoratives pour le jeu.

## Performance
Kit détaillé 29 450 triangles uniques; compact 18 161 triangles uniques, 23 primitives; trois instances des corps/volants partagent les mêmes ressources. Écart maximum des bornes du GLB compact 0,118 millimètre. Mesures du moteur WebGL logiciel Chromium, même caméra, même éclairage, profil low, résolution 1120×625, base lot 1 locale de test (source visuelle de production + les deux lots objets; branche cumulative HF conservée sur GitHub) :

| Cadrage | Appels avant → après | Triangles visibles avant → après | Écart |
|---|---:|---:|---:|
| local-relay | 705 → 696 | 248520 → 253936 | +2.18% |
| local | 85 → 79 | 131044 → 126988 | -3.10% |
| local2 | 134 → 132 | 159188 → 160531 | +0.84% |
| secours-cot | 213 → 208 | 175984 → 177246 | +0.72% |
| secours-table | 538 → 538 | 222600 → 226224 | +1.63% |
| secours | 326 → 312 | 188620 → 195956 | +3.89% |
| valve1 | 807 → 791 | 302728 → 312361 | +3.18% |
| valve2 | 60 → 58 | 118868 → 121165 | +1.93% |
| valve3 | 813 → 797 | 305980 → 315613 | +3.15% |

Geometries WebGL 881 → 855; textures 109 → 115. Aucune affirmation de FPS iPhone/M2/Quest sans essai physique. Aucun benchmark de GPU matériel.

## Validation réelle
Chargement normal (pas mode créateur), mouvement W et pause testé, HUD campagne visible avec santé 100, bouclier 0 et chargeur 8. QA accélérée via les hooks existants (téléport et attente accélérée, invulnérabilité pour isoler les interactions; pas un walkthrough de combat) : tableau secours ouvre service, registre lu, relais O/E ouvrent rideau, pompe A démarre et vide le tunnel après 60s simulées, entrée P9, 3/3 vannes fonctionnent et transition vers étape pompes. HUD visible durant les 13 états de test, aucune pageerror.
Animation visuelle réelle : 3 pivots originaux partent de 0, chacun atteint -5,02654824574367 radians après cinq updates de 0,1s et retourne à 0 via markDone(false). Aucun changement moteur de cette animation. Testeur de rendu basé sur les mêmes caméras pour les images comparatives.
