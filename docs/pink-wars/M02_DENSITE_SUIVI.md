# Niveau 2 · Sous les Néons · suivi de densité utile

Référence de départ : `1ec85718bbceed188e0a9b817d89d35e1636eb6b`. Branche de travail : `handoff/m02-densite-20261208`. Aucun lot de cette branche n'est déclaré en production sans vérification et demande de publication.

| Secteur | État de cette passe | Point de contrôle |
| --- | --- | --- |
| Sas du monte-charge, couloir de service, dispensaire | Premier lot modélisé et testé | Cadre de seuil, réserve médicale, porte de 3 m et registre |
| Local radio | Prochain lot | Banc de batteries, chemin de câbles, accès à la commande et démarrage sur batterie ; conserver la radio et son équipement existants |
| Marché couvert et seuil de l'enclave | À revoir | Étals et fonctions civiles, sortie et espace de la manivelle libres |
| Rue commerçante | À revoir | Façades utiles et services de proximité, accès aux objectifs et aux couverts |
| Parvis et hall de transit | À revoir | Lanes de contrôle et signalétique attachée aux surfaces |
| Coffre de données | À revoir | Compléter les rangées selon le précédent du N01 ; préserver leur identité, le badge et le terminal |
| Quai et convoi | À revoir | Stock organisé en zones de chargement, leviers et passage jusqu'au choix final |
| Revue du chapitre | En attente | Progression sans blocage, captures en jeu et profil mobile, distinction émulation/appareil physique |

## Lot 1 : arrivée et dispensaire

Le kit coûte 20 394 octets compressés (1 472 triangles et cinq maillages). Montants à feuillure, guides et traverse autour de l'ouverture du monte-charge. L'animation de la porte reste celle du jeu. La réserve de soin hors des passages contient bacs de tri, compresses et flacons ; sa collision utilise l'emprise du meuble. Aucune lumière dynamique ni texture réseau supplémentaire. Les formes de secours restent visibles si le GLB est indisponible.

Reconstruction :

`blender -b -t 2 -P tools/build-m02-enclave-arrivee.py -- /tmp/m02-enclave-arrivee.blend`

Vérification : arrivée au monte-charge, parcours dans le couloir et entrée au dispensaire en marchant, puis lecture du registre qui déclenche l'objectif radio. Contrôle effectué dans Chromium/WebGL avec iPhone émulé, sans prétendre mesurer les FPS d'un iPhone physique.
