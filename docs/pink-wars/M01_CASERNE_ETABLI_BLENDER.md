# Niveau 1 · Caserne 07 · Établi du hangar

Suite de `8f11f62`. Le poste d'entretien de la remise garde sa position (-86, 95,30), sa surface de travail à 0,95 m et son empreinte de collision de 4 × 1 m. La plaque, les outils suspendus et les gants existants restent en place. Le modèle présente un plateau de hêtre par lames, trois tiroirs à retours et poignées, un étau à mors séparés, un bac et une tablette basse. Les détails métalliques sont regroupés par matériau, sans nouvelle texture.

| Établi seul | Avant mobile | Avant détaillé | Blender |
| --- | ---: | ---: | ---: |
| Triangles | 1 332 | 4 828 | 1 304 |
| Maillages | 8 | 8 | 3 |

Le GLB compressé (17 758 octets) ne se charge qu'à l'approche. Le décor de secours reste disponible en cas d'erreur. La réglette garde son circuit de secours et utilise le parc de lumières existant ; ombres resserrées aux pieds à partir de la carte partagée, sans passe dynamique supplémentaire.

Source éditable : `blender -b -t 2 -P tools/build-m01-hangar-workbench.py -- /tmp/Caserne07-Etabli.blend`.
Recette ciblée : `node --test tests/m01-blender-workbench.test.mjs`.
