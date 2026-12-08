# Niveau 1 · Hall des Archives végétales

Base : `e3b52b4`. Comptoir en noyer, pierre et laiton, avec socle en retrait, caissons fermés côté personnel et vide-poches. La lampe de lecture réutilise le parc de lumières du hall. La vitrine est sur un socle à tiroirs : cadre en laiton, herbier maintenu sur un plateau de feutre, cinq vitres en une seule passe sans réfraction. La géométrie des passages, les positions de collision et l'interaction du registre des visiteurs restent inchangées.

| Comparaison mobile simulée, caméras identiques | Avant | Après |
| --- | ---: | ---: |
| Comptoir et vitrine seuls, triangles | 2 212 | 790 |
| Comptoir et vitrine seuls, maillages | 23 | 6 |
| Vue du comptoir, appels de rendu | 334 | 323 |
| Vue du comptoir, triangles de la scène | 452 984 | 451 272 |
| Vue large, appels de rendu | 290 | 283 |

Le GLB compressé (11 650 octets) ne se charge qu'à l'approche. Le décor de secours reste disponible en cas d'erreur. La carte d'ombres de contact est partagée et garde la même option de désactivation. Profils mesurés dans le moteur WebGL de Chromium avec émulation iPhone 14 Pro, en 698 × 322 ; ces mesures ne sont pas un test de FPS sur appareil réel.

Le passage autour du comptoir est testé à pied, sans sauter. Le registre s'ouvre avant et après. Les trois tests dédiés passent ; recette complète 130/131, seul échec de l'exposition au crépuscule déjà présent dans la base.

Source éditable : `blender -b -t 2 -P tools/build-m01-archives-hall.py -- /tmp/Archives-N01-Hall.blend`.
