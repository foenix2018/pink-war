# Chapitre 13 · Vigies du poste surélevé

Quatre mâts ajourés de l’entrée et du poste surélevé sont remplacés par des fûts techniques carénés : socle sur platine, accès de maintenance, têtes vitrées à l’équipement visible et attaches. Ce sont des accessoires de décor du poste de contrôle, pas une nouvelle mécanique de détection. Ils gardent les emprises et hauteurs physiques existantes et ne bloquent pas le trajet ni les consoles.

Un modèle Blender de 712 triangles est instancié quatre fois dans cinq lots ; 8 525 octets compressés. Vitrage par alpha, aucune lumière dynamique ajoutée. Validation : 77 tests ciblés, captures WebGL à cadrage comparé et profil compact vérifié, pas de test sur appareil physique.

Reconstruction : `blender -b -t 4 --python-exit-code 1 --python tools/blender/m13_watch_post.py`.
