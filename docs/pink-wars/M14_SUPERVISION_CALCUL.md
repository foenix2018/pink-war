# Chapitre 14 · Supervision et calcul

Références : [salle Frontier, Oak Ridge National Laboratory](https://www.ornl.gov/news/frontier-supercomputer-hits-new-highs-third-year-exascale/)
et [infrastructure de Frontier](https://www.ornl.gov/news/super-construction-super-scale-how-ornl-built-new-home-frontier).
Les rangées de machines et l'allée de maintenance structurent l'espace.
On distingue visuellement le calcul (modules fermés, grilles et
refroidissement) du local voisin de brassage (fibres et tiroirs ouverts).
Aucun logo, matériau, chiffre ou fichier de référence n'est copié.

Six baies encadrent l'allée. Au plafond, les collecteurs et leurs descentes
rejoignent deux échangeurs au fond. L'écran de diagnostic affiche les vrais
états d'isolement A/B/C, pas des métriques inventées. Il n'ajoute pas d'action.
Le profil compact conserve les six baies et les collecteurs, en réduisant
les détails des grilles et des flexibles.

Reconstruction : `blender -b -P tools/blender/m14_compute_room.py`,
et `blender -b -P tools/blender/m14_compute_room.py -- --compact`.
Tests : `node --test tests/m14-compute-room.test.mjs tests/m14-network-control.test.mjs tests/m14-revue.test.mjs`.
