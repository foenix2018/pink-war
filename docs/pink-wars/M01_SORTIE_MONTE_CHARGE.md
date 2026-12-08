# Niveau 1 · Sortie du monte-charge

Référence avant : `aff500a1fe50af53618615b95e57dc67204abc12`.

Le cadre fixe est remonté dans Blender : profilés en feuillure, guides de porte, bandes de vigilance, butées et linteau. Un coffret de maintenance ventilé est installé en retrait dans le sas. La porte d'origine reste animée par le jeu, avec sa commande et sa logique de fin de niveau inchangées.

L'ouverture (3,00 × 2,60 m) n'est pas rétrécie et le coffret est le seul nouveau collider du sas. Test d'ouverture par rayons sur toute la baie et position de la commande intacte. La lumière déjà présente s'allume avec la porte : aucun éclairage dynamique ajouté. Un seul GLB de 15 838 octets, 984 triangles et trois maillages. Un cadre de secours reste disponible en cas d'échec du chargement.

## Contrôle du chapitre

`tests/m01-parcours-complet.test.mjs` enchaîne les étapes canoniques depuis la cour de la Caserne 07 : journal, vestiaires, générateur et portail, puis coupure, archive, atelier, journal humain, sabotage, relais A3, arrivée aux Archives, bivouac, copie et monte-charge. Le test utilise de vraies transitions du moteur et simule la neutralisation des vagues pour vérifier la progression ; il ne valide pas l'équilibrage des combats ni les FPS sur iPhone physique.

## Reconstruction

`blender -b -t 2 -P tools/build-m01-archives-monte-charge.py -- /tmp/archives-monte-charge.blend`
