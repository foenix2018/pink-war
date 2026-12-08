# Niveau 3 · Le Convoi des Absents · densité utile

Branche cumulative `handoff/m03-densite-20261208`, à partir du niveau 2 validé `f747254b3c400c719f929bc50329627ce784ec5c`. Pas de fusion de production ni de déploiement implicite.

| Secteur | État | Contrôle à conserver |
|---|---|---|
| Avenue des Secours et arrivée d’Inès | Premier lot modélisé | Départ, ambulance, échange avec Inès, coffret de l’annexe |
| Annexe médicale | Mobilier mural posé | Équipement de soins, dossier et kits de réanimation accessibles |
| Atelier technique | Outillage et stock posés | Établi, manifeste et vérin ; accès de maintenance |
| Dépôt et cour de rétention | Mobilier et appliques posés | Stock organisé, cellules et chemin jusqu’aux soignants |
| Relais A3, barrage et poste du viaduc | Trémie et postes refaits | Escalier, accès aux commandes et voie de l’ambulance |
| Usine de reconditionnement | Pupitre intégré | Chaîne et pupitre fonctionnels, circulation entre postes |
| Voie haute, échangeur et effondrement | Bretelle et treuil vérifiés | Trajet du convoi, treuil et séquence scénarisée |
| Gare de fret et train sanitaire | Prochain lot | Arrimage, train, refuge et registre ; parcours jusqu’à la fin |
| Revue du chapitre | En attente | Vérification du chapitre sur les deux trajets de campagne, métriques mobiles et captures en jeu |

## Lot 1 — Poste de préparation de l’avenue

Un abri fixe avec auvent en tôle, montants ancrés, banc et évacuation de pluie ; à côté, un chariot roulant chargé de mallettes et une réserve de bacs fermés. Placés sur la rive ouest pour que l’avenue et la sortie de l’ambulance restent dégagées. L’abri est ouvert devant et ses appuis sont distincts : pas de collider massif dans la zone ouverte. Le dialogue et les objectifs utilisent leurs emplacements d’origine.

Un seul GLB de 25 869 octets, 1 932 triangles et neuf maillages. Aucun nouvel éclairage dynamique ni texture réseau. Des représentations simples restent en place si le GLB est indisponible.

`blender -b -t 2 -P tools/build-m03-avenue-secours.py -- /tmp/m03-avenue-secours.blend`

Vérification en jeu sur profil iPhone émulé (Chromium/WebGL) : marche du départ jusqu’à l’ambulance, échange avec Inès, puis réarmement du coffret et passage à l’objectif du dossier. Les comparatifs utilisent les mêmes caméras. Sur la suite ciblée : 90 tests passent ; les quatre échecs (inventaire de la carte, deux contrôles de bretelle, séquence de destruction d’une machine) ont été reproduits sans ce lot. Les échecs de bretelle sont à reprendre avant la validation de l’échangeur.

## Lot 2 — Palette urbaine de Vesper

L’albédo chaud du tarmac de la carte visiteur est remplacé par le scan CC0 d’asphalte gris déjà présent dans le jeu, sur le sec comme sur le mouillé. Le béton et les métaux retrouvent une saturation basse ; les briques gardent leur teinte propre. Pas de changement sur le balisage, la végétation ni les sources narratives. Les façades hautes déclinent acier, vitrage fumé et bardages gris ; moins de bureaux allumés, lumière intérieure blanc chaud ou neutre, liserés architecturaux moins dominants. Brume gris ardoise et reflets du ciel couverts, sans bain rose sur les matériaux ; la faille et les enseignes conservent leurs accents.

Aucun nouvel actif à distribuer, aucun ajout de triangles ou de sources de lumière. Contrôle sur trois cadrages du moteur, à pied et en hauteur, et parcours d’Inès au coffret de l’annexe sur profil mobile émulé. Pas de mesure de FPS sur iPhone physique.

### Ambulance d’Inès

Le CMIA du convoi reprend la peinture vert olive camouflée et usée d’AEGIS. Les marquages jaune fluo et bleu de flotte sont remplacés par des bandes mates et une identification médicale lisible ; les gyrophares et les feux restent inchangés. L’épave conserve sa finition brûlée. Gabarit, nombre de triangles et animation de l’ambulance inchangés ; aucune texture à télécharger.

## Lot 3 — Intérieur de l’annexe médicale

Trois aménagements Blender adossés aux murs existants : rangement d’archives avec classeurs et tiroirs, réserve d’oxygène avec bouteilles sanglées et manomètres, lave-mains inox à cuve creusée et égouttoir. Les lits, l’armoire de mission et les ouvertures restent en place. Les nouveaux volumes de collision sont limités aux meubles, sans modification des objectifs ni des itinéraires d’entrée.

Un GLB de 45 821 octets, 3 632 triangles, neuf maillages ; affichage de secours conservé si le modèle ne répond pas. Aucun ajout de textures à télécharger ou de lumières dynamiques.

Source modifiable : `blender -b -t 2 -P tools/build-m03-annexe-equipements.py -- /tmp/m03-annexe-equipements.blend`.

## Lot 4 — Atelier de maintenance hydraulique

Un établi à étau avec outils suspendus et bacs, et un rayonnage de pièces de pompe, de vérins et de boîtes d’inventaire. Les deux ensembles sont adossés aux murs ; ni les allées entre établis ni les emplacements du manifeste et du vérin ne bougent. Le banc de test existant n’est pas doublé.

Le GLB groupé ajoute 2 504 triangles et six maillages pour 35 147 octets, sans carte ou lumière à charger ; il ne se charge qu’en approchant de l’aile est. La présentation de secours couvre les mêmes gabarits si le GLB manque.

Source modifiable : `blender -b -t 2 -P tools/build-m03-atelier-equipements.py -- /tmp/m03-atelier-equipements.blend`.

## Lot 5 — Dépôt et cour de rétention

Un établi de contrôle des colis remplace le quatrième empilement de l’entrée de l’entrepôt. Pieds ancrés, cassette à loquets, sangles et tapis antidérapant restent dans l’emprise existante. Les ouvertures sous la table sont considérées pour les tirs. Les deux modules reçoivent des appliques doubles et leurs câbles visibles ; pas de nouvelle lumière dynamique ni de changement du passage vers la porte.

Voir [le détail du kit et de sa reprise Blender](../m03-logistique-20261208.md). La branche reprend le correctif MacBook M2 publié. Secteur suivant : relais A3, barrage et poste du viaduc.

## Lot 6 — Escalier et relais A3, barrage, poste du viaduc

La dalle du palier recouvrait les derniers mètres de la volée : on montait, mais en redescendant on marchait au-dessus des marches avant de tomber sur elles. La dalle de jonction est reconstruite avec une vraie ouverture, des garde-corps et un raccord court. La géométrie visible, les surfaces de marche et les collisions utilisent la même ouverture.

Le relais reçoit un panneau de raccordement et le barrage des protections montées sur ses poteaux. Le coffret situé derrière la commande du viaduc est remplacé par une armoire Blender avec poignée, charnières, ouïes et câblage. Les interrupteurs et les emplacements du convoi restent en place. Le modèle de 19 346 octets, 1 260 triangles et trois maillages se charge seulement à proximité ; un modèle de secours occupe le même emplacement en cas d’échec.

Source modifiable : `blender -b -t 2 -P tools/build-m03-viaduc-equipement.py -- /tmp/N03-viaduc.blend`.

Prochain secteur : usine de reconditionnement.

## Lot 7 — Usine de reconditionnement

Le pupitre générique devient un poste de commande Blender : semelle ancrée, carénage incliné, trappe nervurée, poignée, évents et câbles sous la traverse. Le dispositif interactif de coupure de la chaîne est fixé sur sa face et non posé séparément dans l’allée. Le point d’interaction, la séquence de mission et les collisions de marche restent inchangés.

Le GLB compressé (15 280 octets, 1 004 triangles, trois maillages) n’est chargé qu’en approchant de l’usine. Le secours garde le corps et la face de commande ; pas de texture téléchargée, pas de lumière dynamique supplémentaire.

Source : `blender -b -t 2 -P tools/build-m03-usine-pupitre.py -- /tmp/N03-usine.blend`.

Prochain secteur : voie haute, échangeur et effondrement.

## Lot 8 — Voie haute et échangeur

La bretelle garde sa fermeture au pied et son tracé. Les rambardes suivent désormais le relief en collision, sans volume plein entre leurs tubes pour les tirs. Le dessus passe en asphalte gris ; platines, réflecteurs, bandes latérales et joints suivent la même pente. En bas, le balisage matérialise les deux bords du passage de l’ambulance. La commande du treuil est plaquée sur son coffret existant au lieu de le doubler ; aucun changement à la remorque, au câble ou à la scène d’effondrement.

Le sol reste distinct du tablier lorsqu’on passe dessous. Les essais désignent explicitement la dalle A3 remplacée au lot précédent et fournissent le matériau de balisage du portique ; ils contrôlent la surface réelle, les piliers et la trajectoire du convoi.

Prochain secteur : gare de fret et train sanitaire.
