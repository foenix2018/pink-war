# La Traversée — limons de la montée civile

Première passe du chapitre 11, après la reprise de la Couronne HELIX.
Les trois limons apparents utilisent les relevés des rives des marches
et des garde-corps. Le décor Blender remplace les longerons et les
boîtiers de guidage procéduraux par des profilés ouverts, des contreventements
et des guides lumineux avec brides et connexions visibles. Aucun
nouvel éclairage dynamique ni chargement de texture : les matériaux
existants restent raccord avec le barrage et la palette de Vesper.

Cet élément est placé en rive, pas au milieu de l’escalier. Les marches,
caps de jonction, garde-corps, collisions, commandes, scénario et
checkpoints sont inchangés. Le modèle a six groupes de matériaux et
5 760 triangles (84 245 octets compressés). Si le fichier est indisponible,
le modèle natif précédent reste en place. Le chargement tardif ne peut
pas ressusciter une scène libérée.

Reproduction : Blender 4.3 et le script tools/blender/m11_climb.py.
28 tests ciblés couvrent le parcours, la crête et ses plaques, le relief,
les collisions de garde-corps, les matériaux et le modèle chargé.
Cette passe n’équivaut pas à une validation du chapitre entier ni à
une mesure d’images par seconde sur téléphone.
