# JANUS · Semi-remorques du quai

Les deux emplacements d’origine utilisent un nouvel ensemble tracteur + semi-remorque modélisé dans Blender 4.3.2. L’avant est orienté vers −Z. Le modèle garde le gabarit jouable (moins de 3,2 m de large aux rétroviseurs, un peu moins de 18 m de long et 4,02 m de haut).

- Cabine carénée avec véritables baies vitrées, planche de bord, sièges, essuie-glaces, rétroviseurs, marchepieds et calandre.
- Tracteur à deux essieux dont le pont moteur est jumelé ; trois essieux de remorque, jantes à écrous, pneus profilés, garde-boue, sellette, réservoirs, longerons et béquilles repliées.
- Remorque à panneaux acier satiné, joints décalés, portes arrière à charnières et verrous, barre anti-encastrement, feux et catadioptres. Marquage « JANUS » discret ; l'ancienne ligne rose et son reflet émissif sont retirés.
- Les reflets de l'eau suivent les nouveaux feux, les contacts de roues sont alignés et les collisions d'origine restent en place.

Deux modèles instanciés par matériau : 21 978 triangles en standard et 15 666 en compact. Occlusion ambiante cuite sous Blender. Génération via `blender -b --python tools/blender/m08_freight_hd.py -- dossier-sortie`, ajouter `--compact` pour la variante compacte. Les contrôles incluent le gabarit, les points de contact des pneus, les optiques et les reflets. Aucun déploiement.
