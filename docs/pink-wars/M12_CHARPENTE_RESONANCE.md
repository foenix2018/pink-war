# Chapitre 12 · Charpente du dôme de Résonance

Le grillage uniforme a été remplacé par une charpente à huit arcs principaux, avec trois anneaux de contreventement et une couronne fermée. Les jambes sur platines sont écartées des accès sud et est. Des luminaires opalins sont logés sous les anneaux, sans nouvelle lumière dynamique. Le même placement paramétré alimente les piliers visuels et les obstacles; le scénario, les autres balises et le dispositif de Résonance ne changent pas.

Source Blender reproductible, en mètres, et export runtime :
```sh
blender -b -t 4 --python-exit-code 1 --python tools/blender/m12_dome_frame.py
```
Définir `PW_BLEND_DIR` pour enregistrer aussi la scène éditable. Le dôme est constitué de quatre lots de matériaux avec rendu compact et normal identique; le vitrage constitue un lot supplémentaire. Modèle : 7 776 triangles, 126 490 octets comprimés. En cas d’export manquant, une charpente statique simplifiée conserve les points porteurs dans un seul lot.

Les tests couvrent les accès, l’assise, la correspondance entre le modèle et les collisions, le rendu de secours et la logique de mission. La vérification visuelle sur WebGL local ne vaut pas mesure de fréquence d’images sur appareil.
