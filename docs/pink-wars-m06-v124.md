# V124 · chariot du palan aérien, halle de coulée

Première correction issue de l’audit des sept secteurs. Les deux blocs qui
servaient de chariot au-dessus de la poche sont remplacés par un assemblage
Blender (GPT-6.2-Sol) avec quatre roues et flasques, traverses, carter à
ailettes, rouleaux, fixations et un collet qui dégage l’accroche.

Les roues rejoignent les deux rails d’origine sans déplacer la charge.
Le pont, la poche, ses treize maillons, le balancement, le jeu et les
collisions ne sont pas modifiés. Le modèle d’origine reste disponible
si le GLB est absent. Le profil compact conserve les volumes fonctionnels
et les repères visuels.

Source : `tools/blender/m06_crane_trolley.py`. Contrôle local des deux GLB :
`python3 tools/blender/m06_verify_trolley.py dist/assets/m06/models/crane-trolley*.glb.gz`.
