# Niveau 2 · Sous les Néons · suivi de densité utile

Référence de départ : `1ec85718bbceed188e0a9b817d89d35e1636eb6b`. Branche de travail : `handoff/m02-densite-20261208`. Aucun lot de cette branche n'est déclaré en production sans vérification et demande de publication.

| Secteur | État de cette passe | Point de contrôle |
| --- | --- | --- |
| Sas du monte-charge, couloir de service, dispensaire | Premier lot modélisé et testé | Cadre de seuil, réserve médicale, porte de 3 m et registre |
| Local radio | Modélisé et testé | Tableau de répartition, goulottes et réserve équipée ; accès et mise sous tension depuis le vrai banc de batteries |
| Marché couvert et seuil de l'enclave | Prochain lot | Étals et fonctions civiles, sortie et espace de la manivelle libres |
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

## Lot 2 : local radio

Le nouveau tableau est fixé à la paroi ouest. La liaison suit le dos du banc de batteries, monte dans sa goulotte et revient derrière le pupitre. Les pièces de rechange, connecteurs et bobines sont rangés près du mur sud. Le câble visible est un élément de décor ; le voyant, lui, suit l'alimentation réelle du jeu. Avant raccordement il reste éteint, y compris si le modèle arrive tardivement ; après raccordement il est vert, sans créer de nouvelle lampe. L'interaction et la narration du récepteur restent d'origine.

Le kit Blender tient dans un seul GLB de 24 657 octets (1 332 triangles, quatre maillages). Aucune texture réseau supplémentaire. Le seul nouveau volume solide est le meuble au mur ; ni le tableau ni le câblage ne réduisent le trajet jusqu'au disjoncteur. Le repli garde un tableau et une réserve lisibles si le GLB manque.

`blender -b -t 2 -P tools/build-m02-enclave-radio.py -- /tmp/m02-enclave-radio.blend`

Vérification en jeu : entrée depuis le couloir sans saut, voyant éteint avant le raccordement puis actif, et lecture de la radio qui avance bien vers les éclaireurs. Contrôle Chromium/WebGL sur profil iPhone émulé.
