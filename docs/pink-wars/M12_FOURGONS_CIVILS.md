# Chapitre 12 · Fourgons du secteur civil
Deux décorations primitives de la zone civile ont été remplacées par une adaptation de l'[ambulance de Tevy](https://tevy.dev/models/ambulance), déjà intégrée au chapitre 3 sous [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Le modèle de mission d’Inès et ses fichiers restent inchangés. Le dérivé M12 est un fourgon en stationnement : peinture CAM usée, vitrages teintés sans transmission, feux inactifs, ombre de contact indépendante des ombres dynamiques. Un seul modèle de 7 200 triangles est instancié deux fois en six lots de matériaux ; 242 ko compressés environ. Pas de nouvelle lumière dynamique.

Les positions sont calées sur le sol du secteur civil ; la caisse, la cabine et le capot ont des volumes physiques distincts. Les collisions sont exclues si le modèle ne charge pas. La progression et les étapes scénarisées du refuge ne sont pas modifiées.

Reconstruction avec Blender 4.3.2 :
```sh
git show HEAD:dist/assets/m03-reconstruction/ambulance.glb > /tmp/tevy.glb
node tools/blender/m12_unpack_ambulance.mjs /tmp/tevy.glb /tmp/tevy-unpacked.glb
blender -b -t 4 --python-exit-code 1 --python tools/blender/m12_civil_vans.py -- /tmp/tevy-unpacked.glb dist/assets/m12/civil-vans.glb.gz
```

Validation : 151 tests ciblés, dont assise des roues, dégagement de la route, collisions et repli en l’absence du modèle. Captures comparables dans le moteur WebGL, deux positions, et chargement vérifié en profil compact ; pas de mesures sur appareil physique. Au cadrage ouest : 249 → 246 appels de rendu, 230 031 → 243 843 triangles ; au cadrage est : 214 → 215 appels, 329 578 → 343 614 triangles. Ce sont des comptages, pas des FPS.
