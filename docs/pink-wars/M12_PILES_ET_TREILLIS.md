# Chapitre 12 · Ossature des passerelles

Les 26 poteaux de hauteur arbitraire ont été retirés. Cinq liaisons exposées totalisent 13 travées avec deux poutres principales, diagonales, entretoises, goussets et huit piles en béton chanfreiné. Les semelles des piles descendent sous le niveau du lac et leurs chapiteaux portent les traverses. Les poutres suivent les mêmes cotes et joints que le cheminement existant. Les tabliers, garde-corps, collisions, objectifs et balises restent inchangés.

Le modèle statique Blender contient 10 408 triangles, trois lots et un fichier compressé de 163 697 octets. Pas de nouvelle lumière ou texture. En cas d’échec de chargement, l’ossature simplifiée reste lisible et à la même place. Comparatifs au même cadrage dans le moteur WebGL au nord du refuge et à la descente vers l’embarquement ; profil compact testé. 156 tests ciblés réussis. Pas de mesure physique iPhone ou MacBook ni de publication.

Reconstruction : `blender -b -t 4 --python-exit-code 1 --python tools/blender/m12_bridge_supports.py`.
