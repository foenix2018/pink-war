# Reprise Blender de la planque

## Lot 1 : suites GHJU et LYLU, et portes de la planque

- Les deux suites reçoivent sept modèles Blender répartis sur seize emplacements existants : lits, chevets et lampes, douches, vasques et miroirs, sanitaires, deux formats de dressing. Les couettes et oreillers ont une forme rembourrée, les dressings des cintres et des vêtements, les receveurs une bonde et une vraie épaisseur.
- Les portes utilisent six pièces Blender partagées : vitrage chanfreiné, cadre profilé, joint, indicateurs, poignées et inserts. La sixième passe de rendu existante est conservée. La géométrie suit l’animation et les collisions existantes, y compris les panneaux qui se rétractent dans le linteau.
- Matériaux de la passe précédente réutilisés ; aucun nouveau matériau réseau ou éclairage. Les deux fichiers totalisent 155 702 octets compressés, référencés une fois, sans images. Les maillages sont fusionnés par matériau avant affichage. Si l’un des fichiers ne répond pas, la représentation précédente reste en place.
- À régénérer depuis la racine : `blender -b -t 2 -P tools/blender/aegis_suites.py`, puis `blender -b -t 2 -P tools/blender/aegis_portal.py`. Renseigner la taille décompressée dans les lecteurs si les fichiers changent.
- Contrôles : 37 tests, six caméras comparées dans la planque sur profil iPhone émulé, portes vérifiées de la fermeture à la réouverture et au retour fermé. Les collisions et positions sont inchangées.

## Lot suivant

Salon : séparer les assises et la table du lot Blender historique sans supprimer le livre ni déplacer la télé. Puis gym, atelier et vitrines ; ensuite clinique, commandement, réfectoire et mobilier des niveaux inférieurs. Ne pas supprimer le décor existant d’un secteur tant que le modèle de remplacement n’est pas chargé.

## Lot 2 : salon

Deux assises à coussins séparés et une table basse ouverte, avec traverses et tablette en noyer, remplacent les maillages historiques. L’empreinte des trois meubles, la télé murale et son interaction, le bureau d’archives, le tapis et le plateau à thé restent en place. Chaque maillage porte les matériaux de la passe précédente. Le fichier GLB compressé (48 421 octets, sans textures) est demandé en parallèle des autres kits ; le décor ancien ne peut être retiré qu’après validation des deux maillages Blender.

Régénération : `blender -b -t 2 -P tools/blender/aegis_salon.py`. Prochain secteur : gym, en gardant les positions et interactions des exercices.

## 3 — Gym : rameur, banc de mobilité et rangement

- Le châssis du rameur a été remplacé par un modèle Blender : carter ventilé, pieds raccordés au châssis, rails, cale-pieds et sangles. Les pièces animées (assise, poignée, câble de tirage) sont toujours pilotées par la séance existante.
- Le banc conserve son emplacement et reçoit un cadre tubulaire et une assise cousue. Le rangement ouvert se consulte depuis l'allée avec serviettes, gourdes et petits poids aux bonnes dimensions.
- Les cinq exercices, leurs stations et collisions, l'écran mural et les rangements voisins sont inchangés. Aucun éclairage ni texture supplémentaire. Un seul GLB compressé, substitution atomique avec ancien décor en secours.
- Comparatif dans la véritable planque, avec WebGL et profil mobile simulé. Démarrage du rameur et une répétition validés, avec position du siège et de la poignée inchangée à phase identique. Un fichier inaccessible ne bloque pas la planque. Les tests iPhone physique restent à faire.

## 4 — Atelier nano : cuve, terminaux et berceau

- Cuve à cerclages et pieds d’ancrage, poignée de service, graduations et raccord au flexible existant. Fluide et particules restent animés par le jeu.
- Deux écrans tactiles avec cadres rainurés et supports articulés en apparence. Les contenus dynamiques, les plans et les commandes ne changent pas.
- Berceau compact à deux appuis. Les six poses Blender sont fusionnées en quatre lots, sans texture ni éclairage ajouté. Pack compressé de 34 ko ; intégration de l'ancien décor si le pack ne répond pas.
- Vérification dans la planque mobile simulée : trois caméras comparées ; 513 à 501 appels de rendu sur la vue d'ensemble, 617 173 à 616 489 triangles. Cinq ouvertures de l'atelier sans erreur JavaScript, 45 tests ciblés. Appareils physiques non testés.
- Suite : stations des compagnons et rangement des tenues, puis espaces communs. Conserver la logique de déplacement de GAB-1 et CAR-14 et la stabilité au chargement des tenues.

## 5 — Entrée : raccords des bornes de recharge de Gaby et Cara

- Deux jeux de pièces miroir en Blender : berceaux de cartouche, collerettes, coudes, gaines souples avec embouts sertis, boîtiers et buses. Les supports d'origine, leurs emplacements et les volumes de collision sont conservés.
- Les deux fluides et voyants restent pilotés par l'état de charge du jeu. Vortex du sol, flottement et montée des anneaux inchangés ; aucune nouvelle lumière ou texture. Pack de moins de 78 ko, avec retour automatique à la géométrie d'origine si indisponible.
- Comparatifs en jeu sur trois vues appariées, WebGL en profil mobile simulé. Activation séparée des deux états de charge et navigation autour des bornes. 19 tests ciblés. Téléphone physique non vérifié.
- Suite : casiers et accessoires de la salle des tenues ; ne pas modifier le chargement, l'animation ou les menus des armures.

## 6 — Salle des tenues : casiers et réserve d’accessoires

- Mur de casiers assemblé dans Blender : montants, plinthes, rayonnages, charnières visibles, poignées et bacs supérieurs ouverts. Les deux gants reposent désormais sur des supports au lieu de flotter devant la tablette.
- Le casque, la cape, les protections et les kits d’entretien restent aux mêmes places. Les libellés, le terminal, les collisions et la logique des tenues sont inchangés.
- Un seul modèle de bac réutilisé cinq fois ; pack compressé de 48 ko. Le mobilier neuf partage les mêmes matériaux par lots, sans texture ni lumière ajoutée. Décor d’origine conservé si indisponible.
- Trois comparatifs depuis le moteur réel en profil mobile simulé ; accès à la réserve et contenu du menu vérifiés, y compris si le fichier ne répond pas. 26 tests ciblés incluent l’équipement, le retour en capsule et la stabilité mobile. iPhone physique non testé.
- Suite : clinique AEGIS et salle de commandement, sans déplacer leurs postes de jeu.

## 7 — Clinique AEGIS

- Trois lits Blender avec matelas, oreillers, rails et châssis à roulettes, deux paravents à tissu plissé et nouettes, armoire médicale à poignées et lavabo avec cuve creuse. Chaque objet conserve ses coordonnées, son orientation et son volume de collision.
- Les moniteurs, prises, pauses de soin et la signalétique restent en place. Quatre pièces sources réutilisées sur sept poses, groupées sur six matériaux sans nouvelle texture ni lumière ; pack de 88 ko. Ancien mobilier maintenu de façon atomique si le fichier est indisponible.
- Comparatifs en jeu en profil mobile simulé et ouverture du panneau de la clinique. 22 tests ciblés. Matériel physique non testé.
- Suite : salle de commandement, consoles et pupitres, en gardant la carte tactique et les trajets.

## 8 — Commandement et transmissions AEGIS

- Les huit postes assis utilisent deux modèles Blender répétés : bureau à cadre incliné avec écran caréné, passe-câble, clavier et souris ; fauteuil avec vérin, patins et dossier gainé. Les câbles nord rejoignent les prises à l’arrière des cinq bureaux. Les deux largeurs de bureau, l'orientation et l'emprise de chaque assise sont conservées.
- La carte tactique en relief, les écrans de situation muraux et les accès ne changent pas. Kit de 34 ko réutilisant les matériaux existants et l'ancien mobilier en secours ; aucune lumière ou texture ajoutée.
- Trois comparatifs depuis l'entrée du vrai jeu en profil mobile simulé ; accès au panneau de commandement validé. 18 tests ciblés. Téléphone physique non testé.
- Suite : cuisine et réfectoire, puis forum et circulations restantes. Priorité à la stabilité de la planque : limiter les nouveaux matériaux et ne pas attendre indéfiniment un pack de décor optionnel.

## 9 — Cuisine collective et réfectoire

- Les cinq meubles du comptoir ont été refaits dans Blender, avec portes ventilées, poignées et pieds. Les deux anciennes surfaces planes ont été remplacées par de vraies cuves encastrées avec bondes et robinets. Les plaques, la hotte, les plateaux, le menu et l'activité du personnel sont conservés.
- Les cinq tables reçoivent un plateau bois, des pieds métalliques raidis et des renforts ; les chaises, la vaisselle, les places assises et les passages ne bougent pas.
- Trois modèles réutilisés pour dix placements, 52 ko compressés, sans texture ni lumière ajoutée. Sur la vue de la cuisine en profil mobile simulé : +3 appels de rendu et environ +5 100 triangles. Profil physique non testé.
- Trois avant/après en jeu, positions libres, service de repas et transitions du menu vérifiés, y compris si le fichier ne répond pas. 17 tests ciblés.
- Suite : accueil du forum et mobilier commun restant ; maintenir le démarrage de la planque même si un pack optionnel tarde.

## 10 — Accueil et réserve du forum

- Banque d’accueil Blender à deux hauteurs : passage bas conservé, plateau bois, protections métalliques, plinthe dégagée et rangements côté personnel. Terminal, documents et opérateur gardent leurs emplacements.
- Réserve refaite avec montants, fiches, prises de main et couvertures pliées. Deux ensembles sans nouvelle texture ni lumière ; pack de 87 ko et mobilier d’origine en secours.
- Trois comparatifs en jeu sur profil mobile simulé. Les quatre destinations et les phases du bulletin ont été vérifiées ; 15 tests ciblés. Téléphone physique non testé.
- Suite : salles communes et circulations restantes. Ne pas déplacer les stations ; prévoir un délai borné sur les packs optionnels avant la fin de la passe.

## 11 — Salle de repos commune (étage inférieur)

- Deux canapés Blender : assises séparées, coutures visibles, accoudoirs rembourrés et châssis sur patins. Plateau chanfreiné, table basse à piétement tubulaire et tablette pour les objets. Télécommande, livres, tasses et tapis d’origine conservés.
- Les trois modèles posés restent dans les emprises de collision existantes. Télévision, journal de Vesper, point de repos et habitants inchangés. Deux sources Blender réutilisées, 55 ko compressés, réemploi des matériaux existants.
- Trois comparatifs appariés depuis la vraie planque en profil mobile simulé : environ 3 600 à 4 000 triangles de moins suivant l’angle, sans appels de rendu supplémentaires. Accès au repos et à la télévision vérifiés avec le pack et en secours HTTP 503. 17 tests ciblés. Téléphone physique non testé.
- Suite : bibliothèque et archives, puis vérification des passages et du démarrage avec des packs de décor lents.

## 12 — Bibliothèque et archives

- Six rayonnages Blender : montants, perçages matérialisés par points d’ancrage, traverses, bandeaux et supports sous les tablettes. Les livres, leur hauteur et l’éclairage d’origine sont conservés. Les faces de reliure sont intégrées au volume principal plutôt que dupliquées.
- Deux bureaux avec plateaux chanfreinés, châssis tubulaires, renforts, tiroirs et poignée. Les lampes, sièges, objets et terminal d’archives gardent leur place et leur fonction. Aucun changement de collision ou de navigation.
- Trois modèles réutilisés pour huit poses, 42 ko compressés. Sur les trois vues mobiles simulées : +512 triangles et +2 appels de rendu. Trois comparatifs appariés depuis la vraie planque en profil mobile simulé. Accès au terminal vérifié en version Blender et avec le mobilier de secours. 15 tests ciblés. Téléphone physique non testé.
- Suite : borner l’attente des packs décoratifs pour préserver l’entrée dans la planque sur connexion lente, puis reprendre les circulations restantes.

## 13 — Démarrage avec décor en secours

- L’attente des treize packs Blender et des cinq finitions est bornée à 4,5 secondes sur le profil mobile et 6,5 secondes sur le profil standard. Les transferts trop lents sont interrompus ; un modèle arrivé à la fin du délai ne remplace jamais le décor de secours. Les ressources essentielles ne sont pas concernées.
- Les packs disponibles restent utilisés même si d’autres ne répondent pas. Les collisions, stations, portes et tenues suivent les mêmes règles et le décor de secours ne change pas la progression. Ce lot ne modifie aucun modèle.
- Test dans la vraie planque en profil mobile simulé avec quatre packs et une texture bloqués : la version précédente reste sur le chargement après 25 secondes ; la nouvelle rend le refuge et permet d’ouvrir les archives. Sur réseau local normal, les treize packs et cinq finitions sont chargés. 26 tests ciblés. Téléphone physique non testé.
- Suite : refaire les escaliers et les garde-corps des deux circulations principales, sans modifier la hauteur des marches ni les collisions.

## 14 — Les deux escaliers principaux

- Volées de la cour et des services refaites dans Blender avec marches pliées à bords chanfreinés, bandes antidérapantes, limons, ancrages, montants et mains courantes avec retours. Un modèle à l’échelle réelle réutilisé deux fois et rendu séparément par volée ; pas de texture ou de lumière ajoutée.
- Les 27 marches par volée gardent la géométrie de passage existante. 162 points d’appui mesurés dans le maillage ; collisions, largeur et liaison aux paliers inchangées. Le décor précédent reste disponible si le pack ne répond pas.
- Trois comparatifs du moteur à caméras appariées, profil mobile simulé. Montée et descente des deux escaliers vérifiées sans saut, y compris avec le décor de secours. 16 tests ciblés. Téléphone physique non testé.
- Suite : paliers et passerelles, raccorder les garde-corps périphériques sans réduire le passage.

## 15 — Passerelles et paliers

- Neuf garde-corps horizontaux refaits dans Blender, dans la continuité des deux volées : traverses à profil carré adouci, pieds sur platines, goussets, finitions métalliques et profil d’habillage sous le bord. Deux modèles réutilisés pour neuf lignes et quatre-vingts montants ; pack de moins de 9 ko sans texture ajoutée.
- Emprises, hauteur des garde-corps, raccords aux deux escaliers et parcours de jeu inchangés. Assemblage par étage et retour à l’ancien rendu si le pack ne répond pas.
- Trois comparatifs appariés dans la planque, profil mobile simulé. Montées et descentes des deux escaliers reproduites sans saut, avec et sans le pack. 18 tests ciblés. Téléphone physique non testé.
- Suite : réserve et logistique du niveau inférieur, matériel de manutention et rangements identifiables, en conservant les zones de circulation.

## 16 — Quai technique et réserve

- Chariot électrique entièrement remodelé dans Blender : roues en appui sur la dalle, moyeux, plateau antidérapant, pare-chocs, timon et affichage. Borne de recharge revue avec ailettes, état de charge et câble continu, raccordé à l’arrière du chariot.
- Trois rayonnages ouverts avec montants perforés, traverses et contreventements. Même hauteur de tablettes, mêmes caisses et accessoires ; emprises, collisions, places et interaction « Réserves AEGIS » inchangées.
- Pack mutualisé de 81,5 ko sans texture ajoutée. Sur trois cadrages appariés dans le moteur, le profil iPhone émulé ajoute 7,0 à 7,5 k triangles et −1 à +2 appels de dessin. Pas de mesure de FPS sur téléphone physique.
- 14 tests ciblés, dont le trajet jusqu’aux réserves. Affichage du menu vérifié dans le jeu, avec et sans le pack (HTTP 503 simulé).
- Suite : vestiaire du niveau inférieur, préserver l’emprise des casiers et le dégagement des portes.

## 17 — Vestiaire des services

- Les trois piles de caisses identiques sont remplacées par de vrais vestiaires : portes ventilées en tôle, charnières, poignées, niches ouvertes et textiles pliés. Comptoir refait avec tiroirs côté préposé, panneau acier et tapis de préparation ; les accessoires existants restent sur le plateau.
- Réutilisation de deux modèles pour quatre meubles. Pack de 53 ko sans texture supplémentaire. Gabarits et collisions d’origine, dégagement du comptoir et chemin jusqu’au vestiaire contrôlés. Le vestiaire de l’appartement est inchangé.
- Trois comparatifs capturés dans le moteur sur profil iPhone émulé. Sur ces cadrages : environ 4,1 à 4,7 k triangles et 4 à 6 appels de dessin supplémentaires. Pas de mesure de FPS sur téléphone physique.
- 12 tests ciblés. Menu « Vestiaire et équipement » vérifié avec les modèles Blender et avec le décor de secours après un HTTP 503 simulé.
- Suite : consoles et habillages des sas de départ et de retour, sans modifier la logique ou le débattement des portes.

## 18 — Départ et retour

- Deux cadres de sas refaits dans Blender (jambages, platines, linteaux) sans modifier les vantaux, les seuils, les automatismes, ni le volume de passage. Aucune signalétique ajoutée.
- Pupitre du départ redessiné : boutons d’origine, afficheur dégagé, radio posée sur une tablette intégrée et panneau factice retiré. Le comptoir du stand conserve registre, casques et accessoires sur le plateau à la même altitude.
- Pack de 44 ko sans nouvelle texture. Quatre vues appariées dans le moteur, profil iPhone émulé : environ 1,4 à 2,9 k triangles et 1 à 5 appels de dessin supplémentaires ; aucun FPS sur téléphone physique mesuré.
- 17 tests ciblés. Point d’arrivée et menu du départ vérifiés dans la planque avec le pack, puis en mode de secours sur HTTP 503. Le chemin entre les services et l’appartement est testé sans déplacer les colliders.
- Suite : vérifier la façade côté cour de l’appartement et reprendre en priorité les éléments qui dépassent ou n’ont pas de fonction.

## 19 — Façade côté cour : entrée de l’appartement

- La double marquise et l’enseigne suspendue ont cédé la place à un auvent plié d’un seul tenant, avec montants, renforts et éclairage intégré. Il ne reste qu’une plaque « Appartement · GHJU / LYLU ». Commandement et clinique gardent leurs propres accès et signalétiques.
- La saillie est ramenée d’environ 1,36 m à 0,81 m. Le gabarit d’ouverture de 3,30 × 2,60 m est libre sur toute la saillie, contrôlé triangle par triangle. Vantaux, commandes, murs et volumes de collision conservés.
- Pack de 19 ko sans texture ajoutée. Sur trois cadrages appariés en jeu, profil iPhone émulé : 3 806 triangles et un appel de dessin en moins. Pas de mesure de FPS sur téléphone physique.
- 20 tests ciblés. Transition entre passerelle et appartement et menu de la rue vérifiés dans la vraie Planque, avec et sans le pack (HTTP 503 simulé).
- Suite : devantures latérales de la passerelle, notamment les habillages de ventilation autour de la clinique et du commandement, sans avancer sur la circulation.

## 20 — Façades côté cour : commandement et clinique

- Deux encadrements Blender conçus pour les usages du quartier : tôle pliée brun chaud au commandement, profil bleu plus lisse à la clinique. Les auvents en saillie sont remplacés par des enseignes intégrées d’une profondeur inférieure à 90 cm. Les deux accès publics restent séparés de l’appartement.
- Quatre grilles de ventilation à ailettes inclinées ont été relevées au-dessus des panneaux de la passerelle, où elles restent visibles et ne franchissent pas le gabarit de circulation.
- Pack mutualisé de 39 ko sans texture supplémentaire. Cinq comparatifs à caméras appariées, profil iPhone émulé. Volumes de passage contrôlés triangle par triangle ; trajet et deux menus vérifiés dans la vraie Planque, y compris si le pack renvoie HTTP 503. Pas de test sur téléphone physique.
- Suite : mobiliers de la salle de briefing, notamment les trois bancs et la table de présentation, sans toucher à la salle de commandement.

## 21 — Salle de briefing du Forum

- Les trois bancs ont maintenant des assises individuelles, des dossiers galbés et un piétement métallique ouvert. La table de présentation reçoit un plateau en bois et une carte en relief de Vesper, avec rivière, voies et îlots ; dossiers et gourde d’origine restent dans leurs emplacements.
- Deux modèles réutilisés, pack de 49 ko sans nouvelle texture. Les objets respectent leurs enveloppes d’origine ; l’appui sous la gourde et les dossiers est contrôlé au rayon.
- Trois vues appariées dans le moteur, profil iPhone émulé. 16 tests ciblés. Accès au menu « Forum AEGIS » vérifié avec et sans le pack (HTTP 503 simulé), sans toucher au commandement. Pas de test sur téléphone physique.
- Suite : jardinière de la cour et raccords de son irrigation, sans modifier l’arbre ni réduire la circulation.

## 22 — Jardinière et irrigation de la cour

- Le cerisier d’origine, ses racines et sa terre sont conservés. Le bac reçoit une assise sombre, une paroi minérale et une bordure métallique continue. La distribution d’eau est refaite dans Blender : boîtier, vanne, deux flexibles, brides et raccords de fin de ligne.
- Tous les nouveaux détails restent dans l’emprise existante. Les deux itinéraires de part et d’autre du bac et les collisions sont inchangés. Le décor et les tuyaux d’origine restent visibles si le pack facultatif échoue.
- Pack de 32 ko sans texture supplémentaire. Avant/après dans le moteur, profil iPhone émulé, et 16 tests ciblés. Téléphone physique non testé.
- Suite : contrôle transversal des trois étages de la planque, avec priorité aux accès encore gênés, aux chargements et aux éléments de décor parasites.

## 23 — Contrôle transversal des trois étages

- Branche de validation basée sur la jardinière et les 22 packs Blender de la passe. Deux démarrages neufs avec GHJU et LYLU dans le véritable jeu, sous Chromium avec profil iPhone 14 Pro simulé et WebGL logiciel. Les 22 packs ont répondu sur chacun des deux démarrages, première image et rendu des trois étages vérifiés, sans erreur JavaScript.
- Huit interactions ouvertes avec chaque personnage : atelier des robots, bibliothèque, briefing, comptoir du réfectoire, télévision, vestiaire, réserves et départ en mission. Nouveau démarrage avec LYLU et les 22 packs forcés en HTTP 503 : les huit interactions restent utilisables grâce aux anciens décors. Le menu vestiaire a été ouvert ; chargement d’une armure et mesure des FPS sur appareil réel hors de cette validation.
- 180 tests AEGIS, Refuge et Hideout passent. Un test ancien d’installations domestiques attendait toujours la révision 2 et ne montait pas l’appartement V3 ; il vérifie désormais les vraies limites de V3, ses huit faisceaux et la position de la liseuse de GHJU. Aucune modification du rendu ou de la physique au cours de ce contrôle.
- Passe Blender prête pour un essai sur appareil physique. Branche de livraison uniquement ; ni fusion sur main ni publication Vercel dans cette passe.
