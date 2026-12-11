# Chapitre 14 · Préparation des échantillons

Référence visuelle : [salle des échantillons lunaires du centre spatial Johnson, p. 7](https://www.nasa.gov/wp-content/uploads/2019/04/02_allton_corrected_apollo.pdf#page=7).
L’enceinte vitrée et la séparation entre paillasse et rangement
servent de référence de composition, sans reproduction de l’équipement ni
de son mode opératoire. Les cassettes et instruments sont fictifs.

La préparation se fait debout côté nord ; les cassettes de réserve sont
rangées sur le meuble opposé. Les vitrages ont une couche transparente
distincte. L’ossature murale nord est relevée pour passer au-dessus de
l’enceinte ; les autres murs gardent leurs éléments à mi-hauteur.
L'écran reprend l'état de la lecture existante, sans ajouter de bouton.
Le siège n’est pas nécessaire ici, contrairement au poste d’analyse.

Reconstruction : `blender -b -P tools/blender/m14_sample_preparation.py`.
Tests : `node --test tests/m14-preparation-room.test.mjs tests/m14-wall-structure.test.mjs`.
