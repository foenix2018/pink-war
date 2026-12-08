# Niveau 3 · Le Convoi des Absents · densité utile

Branche cumulative `handoff/m03-densite-20261208`, à partir du niveau 2 validé `f747254b3c400c719f929bc50329627ce784ec5c`. Pas de fusion de production ni de déploiement implicite.

| Secteur | État | Contrôle à conserver |
|---|---|---|
| Avenue des Secours et arrivée d’Inès | Premier lot modélisé | Départ, ambulance, échange avec Inès, coffret de l’annexe |
| Annexe médicale | Prochain lot | Équipement de soins, dossier et kits de réanimation accessibles |
| Atelier technique | À revoir | Établi, manifeste et vérin ; accès de maintenance |
| Dépôt et cour de rétention | À revoir | Stock organisé, cellules et chemin jusqu’aux soignants |
| Relais A3, barrage et poste du viaduc | À revoir | Escalier, accès aux commandes et voie de l’ambulance |
| Usine de reconditionnement | À revoir | Chaîne et pupitre fonctionnels, circulation entre postes |
| Voie haute, échangeur et effondrement | À revoir | Trajet du convoi, treuil et séquence scénarisée |
| Gare de fret et train sanitaire | À revoir | Arrimage, train, refuge et registre ; parcours jusqu’à la fin |
| Revue du chapitre | En attente | Vérification du chapitre sur les deux trajets de campagne, métriques mobiles et captures en jeu |

## Lot 1 — Poste de préparation de l’avenue

Un abri fixe avec auvent en tôle, montants ancrés, banc et évacuation de pluie ; à côté, un chariot roulant chargé de mallettes et une réserve de bacs fermés. Placés sur la rive ouest pour que l’avenue et la sortie de l’ambulance restent dégagées. L’abri est ouvert devant et ses appuis sont distincts : pas de collider massif dans la zone ouverte. Le dialogue et les objectifs utilisent leurs emplacements d’origine.

Un seul GLB de 25 869 octets, 1 932 triangles et neuf maillages. Aucun nouvel éclairage dynamique ni texture réseau. Des représentations simples restent en place si le GLB est indisponible.

`blender -b -t 2 -P tools/build-m03-avenue-secours.py -- /tmp/m03-avenue-secours.blend`

Vérification en jeu sur profil iPhone émulé (Chromium/WebGL) : marche du départ jusqu’à l’ambulance, échange avec Inès, puis réarmement du coffret et passage à l’objectif du dossier. Les comparatifs utilisent les mêmes caméras. Sur la suite ciblée : 90 tests passent ; les quatre échecs (inventaire de la carte, deux contrôles de bretelle, séquence de destruction d’une machine) ont été reproduits sans ce lot. Les échecs de bretelle sont à reprendre avant la validation de l’échangeur.
