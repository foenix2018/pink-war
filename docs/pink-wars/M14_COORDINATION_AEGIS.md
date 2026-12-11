# Chapitre 14 · Poste de coordination AEGIS

Référence visuelle : [centre de coordination d’urgence de NASA Glenn, p. 4](https://www.nasa.gov/wp-content/uploads/2023/06/ps-03506-07-af-july-2022-508-sp.pdf#page=4).
La disposition autour d'un écran commun est adaptée à une cellule de quatre
places, distincte du local radio. Aucune photo ni marque n'est importée.

La table à carte, les dossiers, les chaises et le meuble documentaire sont
modélisés. Le mur de situation indique l'arrivée à la baie, l'envoi des
données et l'arrivée à l'héliport en suivant les vrais états de mission.
La carte de table est un schéma original du chapitre, non à l'échelle.
L'accès ouest, l'allée et les objectifs existants ne sont pas déplacés.

Reconstruction : `blender -b -P tools/blender/m14_transfer_briefing.py`.
Vérification : `node --test tests/m14-coordination.test.mjs tests/m14-revue.test.mjs`.
