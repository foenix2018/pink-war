# Niveau 2 · Sous les Néons · suivi de densité utile

Référence de départ : `1ec85718bbceed188e0a9b817d89d35e1636eb6b`. Branche de travail : `handoff/m02-densite-20261208`. Aucun lot de cette branche n'est déclaré en production sans vérification et demande de publication.

| Secteur | État de cette passe | Point de contrôle |
| --- | --- | --- |
| Sas du monte-charge, couloir de service, dispensaire | Premier lot modélisé et testé | Cadre de seuil, réserve médicale, porte de 3 m et registre |
| Local radio | Modélisé et testé | Tableau de répartition, goulottes et réserve équipée ; accès et mise sous tension depuis le vrai banc de batteries |
| Marché couvert et seuil de l'enclave | Modélisé et testé | Deux postes de distribution et réserve de seuil ; manivelle et accès libres |
| Figurants du marché couvert et du dispensaire | Corrigé | Neuf mannequins sans rôle supprimés ; le dispensaire est vide comme l’indiquent les dialogues |
| Rue commerçante | Trois devantures remodélisées | Pharmacie, atelier et dépôt ; trottoirs et parcours de mission conservés |
| Parvis et hall de transit | Remodélisé | Bornes, portiques et poste d’accueil ; trajet du badge conservé |
| Coffre de données | Remodélisé | 24 baies en quatre rangées ; passage du badge au terminal conservé |
| Quai et convoi | Remodélisé | Six rayonnages et un pont roulant ; commande et choix de fin conservés |
| Revue du chapitre | Validée en émulation | GHJU et LYLU du monte-charge aux deux choix ; iPhone physique à tester |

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

## Lot 3 : marché et seuil de l'enclave

Deux postes de distribution occupent la partie gauche du marché : réserves sous plateau, rations, gourde et jerrican à robinet. Au seuil, les coffres fermés à grenouillères sont surélevés sur patins pour garder les colis hors de l'humidité. Ce n'est pas un nouveau commerce : ces postes servent au ravitaillement des Épars et ne dupliquent pas l'école, la cuisine ou les lits.

Le même GLB de 29 355 octets dessert les trois emplacements et réemploie le maillage des deux tables. Pas de nouvelle texture ni lumière dynamique. Le modèle de secours reste disponible en cas d'échec. Emprises vérifiées par rapport à la manivelle, au passage de la grille, aux ravitaillements et aux points d'arrivée des adversaires.

`blender -b -t 2 -P tools/build-m02-marche-distribution.py -- /tmp/m02-marche-distribution.blend`

Les trois postes représentent 2 900 triangles en six maillages groupés. Sur le profil iPhone émulé, le passage du couloir à la manivelle a été effectué en contournant la couverture existante, sans sauter. La manœuvre de la grille s'est terminée et le personnage a franchi le seuil à pied. Cela ne mesure pas les FPS physiques.

## Lot 4 : figurants génériques de l’enclave

Retrait de neuf figurants décoratifs construits en sphères ou capsules : quatre assis et trois couchés dans le marché couvert, deux dans les lits du dispensaire. Ne pas les remplacer à ces emplacements : GAB-1 relève le silence de l’enclave et les deux parcours décrivent le dispensaire évacué. Inès et les dix-huit autres personnes sont signalées au poste de soins **dans la rue**, pas ici. Lits, mobilier, rationnement, personnages de l’histoire et rencontres inchangés. Aucun modèle, matériau ou effet supplémentaire.

## Lot 5 : mobilier du dispensaire évacué

Ajout d'un poste de lavage et de préparation : vasque creusée, robinet, tiroirs, plateau de compresses et flacons. Le mur technique possède prises obturées, bacs fermés et un coffret de soins. Le moniteur ne simule plus de constantes vitales sans patient ; les perfusions sont débranchées. Le chariot a été décalé contre le mur et sa collision suit le déplacement. Aucun figurant n'a été réintroduit.

Un seul GLB de 25 959 octets, 1 878 triangles et six maillages ; aucune texture réseau ni lumière supplémentaire. Modèle de secours si le chargement échoue. Le registre conserve son emplacement et le meuble reste en dehors de l'ouverture du dispensaire.

`blender -b -t 2 -P tools/build-m02-dispensaire-soins.py -- /tmp/m02-dispensaire-soins.blend`

## Lot 6 : capacité du dispensaire

Quatre lits de soins au lieu de deux, en quatre box jointifs sur l'aile ouest. Les trois rideaux mitoyens remplacent les six panneaux séparés : le pied de chaque lit s'ouvre sur le même passage. Lits vides, deux pieds de perfusion débranchés et accès au registre conservé depuis la porte d'origine. Les emprises solides correspondent au nouvel alignement. Aucun téléchargement supplémentaire : réemploi des matériaux et regroupement des maillages ; petites pièces simplifiées sur le profil mobile.

## Lot 7 : devantures de la rue commerçante

Trois locaux en rez-de-chaussée ne sont plus de simples pans de mur : pharmacie avec vitrines et rayonnages, atelier fermé par un rideau à lames sur rails, dépôt avec vantaux de livraison renforcés et lecteur hors tension. Les commerces restent fermés et n'ajoutent pas de faux accès. Les enseignes sont limitées au nom du lieu, non lumineuses et montées sur leur bandeau. Leurs volumes suivent la façade à moins de 30 cm, loin des escaliers et des quatre objectifs. Le chemin entre l'enclave et la rue n'est pas rétréci.

Un seul GLB de 48 734 octets, 3 572 triangles et neuf maillages ; déclenché à l'approche de la rue, sans texture réseau ni lumière dynamique. Le fonds de fermeture et le cadre restent en place si le GLB manque.

`blender -b -t 2 -P tools/build-m02-rue-devantures.py -- /tmp/m02-rue-devantures.blend`

## Lot 8 : parvis et contrôle du Directoire

Quatre bornes sur platines à l'extérieur encadrent l'ouverture de six mètres ; le chemin central reste libre. Dans le hall, le marquage peint sur la dalle conduit vers deux portiques dont les ouvertures optiques et l'animation d'origine sont conservées. Poste d'accueil en tôle pliée, caissons, trappes, zone de dépose et tablettes remodelés sur l'emprise du comptoir existant. Le badge reste sur la tablette basse, au même emplacement jouable ; le coffre et les rencontres ne sont pas modifiés.

Le kit Blender compressé est local au parvis, avec trois modèles, 2 076 triangles sources et huit maillages groupés. Les deux portiques et les quatre bornes réutilisent leurs géométries par instanciation. Aucun éclairage dynamique ni texture réseau supplémentaire. Les formes de secours gardent le poste lisible si le fichier ne répond pas.

`blender -b -t 2 -P tools/build-m02-tour-controle.py -- /tmp/m02-tour-controle.blend`

## Lot 9 : rangées du coffre de données

Les trois anciens blocs de serveurs laissent place à 24 baies séparées, réparties en quatre rangées. Serveurs de calcul à tiroirs extractibles, baies d'alimentation aux extrémités, doubles chemins de câbles au-dessus des rangées : bleu pour la réserve, rouge pour l'alimentation principale. Les trois allées de maintenance font au moins 2,69 m de large. Les emprises suivent chaque armoire ; caches, terminal, porte et points d'arrivée des adversaires conservent leurs positions.

Le GLB Blender partagé pèse 25 566 octets et ne charge qu'à l'approche du coffre. Géométries instanciées, six lots de modèles, pas de texture ou de lumière dynamique supplémentaire. La silhouette et les collisions des 24 baies subsistent si le GLB est indisponible.

`blender -b -t 2 -P tools/build-m02-coffre-baies.py -- /tmp/m02-coffre-baies.blend`

## Lot 10 : fret et manutention du quai

Les deux couvertures principales deviennent une cage de fret avec sa palette et des malles de transport bridées. Un transpalette reste stationné hors de la voie principale, sur une aire marquée au sol ; ses fourches et son timon ont des volumes d'impact propres. Le camion, le conteneur, le pupitre de sécurité, la porte du convoi et le choix final sont conservés.

Le GLB Blender partagé pèse 45 937 octets (3 448 triangles et neuf maillages). Chargement à l'entrée du quai, sans texture ou lumière dynamique supplémentaire. Les objets de secours subsistent en cas de problème de téléchargement.

`blender -b -t 2 -P tools/build-m02-quai-fret.py -- /tmp/m02-quai-fret.blend`

## Lot 11 : zones de stockage et pont roulant

Le quai ne se résume plus à trois objets isolés. Six rayonnages chargés occupent les rives du hall : cartons étiquetés, caisses de transport à grenouillères et bacs de fournitures. Un pont roulant au repos, sur deux voies réellement reprises par des consoles murales, couvre la zone de manutention. Le crochet est relevé au-dessus du camion ; aucune chaîne, palette ou étagère ne coupe l'allée centrale.

Le kit Blender est chargé uniquement à l'approche du quai (56 479 octets). Les rayonnages réutilisent leurs maillages par instanciation ; neuf maillages dans le kit. Aucun éclairage dynamique ni texture supplémentaire. Collision individuelle des rayonnages, commande et vagues inchangées.

`blender -b -t 2 -P tools/build-m02-quai-stock.py -- /tmp/m02-quai-stock.blend`

## Revue de bout en bout

Parcours automatisé dans le vrai moteur Chromium/WebGL sur profil iPhone émulé, sans téléportation dans les deux parcours : départ au monte-charge, registre, batterie, radio, grille, objectifs de rue, escalier est et passerelle à +12 m, descente ouest au sol, badge, module puis commande du convoi. Les déplacements et interactions ont été exercés par le moteur ; les combats ont été simulés en déclenchant puis en neutralisant les vagues pour isoler la progression. Ce contrôle ne mesure pas l'équilibrage des combats.

Les deux options finales ont été actionnées dans des sessions de test isolées. GHJU : libération des prisonniers (`escort`). LYLU : récupération des archives (`proof`). Chaque choix est enregistré par le jeu. Les neuf nouveaux fichiers de modèles répondent dans les deux parcours. Des accessoires externes préexistants n'ont pas répondu ; leurs modèles de secours ont permis de continuer normalement.

142 tests ciblés passent, dont les sauvegardes et reprises du niveau. Le test historique de la pluie vérifie désormais les bornes du volume utilisé par le moteur, au lieu de l'ancienne formule retirée. Pas de mesure de FPS sur iPhone physique ni de déploiement Vercel dans cette passe.
