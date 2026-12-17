# V126 · Vanne du moulin et liaison vers l’aqueduc
Dans la ruine, le panneau flottant visuellement reçoit un mécanisme ancré
à la maçonnerie : platine, fonte nervurée, flexibles pilotes et conduites
scellées. Modélisation Blender de la vanne avec GPT-6.2-Sol, avant le passage
demandé à GPT-6.3-Astra. Le sélecteur d'origine reste à sa place et conserve
l'ordre des objectifs. Pas de modification des murs, des collisions, de
la transmission du moulin ni de l'arche de l'aqueduc.
Une branche d’environ 8 m, 12 pierres encastrées et des bords irréguliers
clarifient le passage par la brèche. Les deux lots de rendu de la liaison
restent deux lots, avec la surface et les pierres mises en lots existants.
Contrôle Astra 6.3 : virage final adouci pour supprimer les faces retournées.
Le calcul de distance préserve les positions mais remplace jusqu’à douze
normes par une racine. Mesure Node locale : 84,23 → 20,16 ms sur 50 000 appels,
médiane de neuf essais après préchauffage. 21 tests ciblés et parcours WebGL.
Source : tools/blender/m07_mill_valve.py. Contrôle du GLB et de la commande :
python3 tools/blender/verify_mill_valve.py dist/assets/m07/models/mill-valve*.glb.gz
