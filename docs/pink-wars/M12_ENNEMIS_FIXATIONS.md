# Chapitre 12 · Première passe des silhouettes ennemies
- Les PO-07 et SY-05 utilisent des axes d'épaule, de coude, de poignet et de cheville qui s'emboîtent dans leurs pièces parentes. Le PO-07 reçoit un véritable appui avant sous ses griffes. Les visières restent apparentes, sans rayonnement décollé du casque. Le correctif est activé dans le chapitre 12 seulement.
- Les points d'étincelles de ces deux silhouettes suivent leurs os animés plutôt que des positions fixes autour du corps.
- La sonde est introduite jusqu'à 3,2 m au-dessus du terrain, alors que l'ancien effet retranchait arbitrairement 2 m. Le sol de réception est maintenant échantillonné dans le relief réel du chapitre. Les fragments et châssis continuent leur chute en franchissant un bord ; ils ne brûlent pas sur un plan invisible au-dessus du vide. Aucun changement de comportement des ennemis, de dégâts ou d'étapes de mission.
- La géométrie ajoutée est intégrée aux lots skinnés déjà dessinés. Le contrôle utilise les modèles du moteur sur fond neutre avec des caméras identiques ; il ne valide pas les performances sur un téléphone physique.
- Reste à reprendre les silhouettes R-11 et BR-11, puis à vérifier les raccords du REC-01, du RPT-17 et de la sonde en mouvement réel dans l'assaut.

## Deuxième passe : R-11 et BR-11
- Le capteur du Rempart garde son ancienne position et son animation. Son collier est maintenant rattaché à un logement épaissi de la poitrine. Les anciennes cartes lumineuses séparées de la coque sont supprimées au profit des voyants encastrés. Les protections de tibia sont rapprochées de leurs axes pour ne plus traverser le sol en flexion.
- Les épaules, poignets et hanches du Briseur ont de vrais emboîtements ; semelles à crampons, protections de genou et de tibia redessinées. Les points bas des longs pieds sont pris en compte dans la pose de contact. Le test vérifie huit instants de patrouille et d'accroupissement et ne déplace ni le corps de collision, ni le squelette employé pour le comportement.
- En profils bas et haut, aucune passe de dessin supplémentaire. Réservé au chapitre 12. Aucun changement de tir, de visée ou de comportement.

## Dernière passe : Rampant, REC-01 et Sonde

- RPT-17 : six logements de hanches liés au châssis, chevilles sur leur axe et semelles en deux patins. Les trois appuis de chaque tripode restent visibles sur le tablier, sans ajouter de lot de rendu.
- REC-01 : la pose de course gardait parfois les deux semelles à plus de 10 cm du sol. Le profil du chapitre 12 limite ce soulèvement à 2,6 cm lorsque le robot est au sol. Ni la hauteur de simulation ni les poses réellement aériennes ne sont modifiées.
- S-19 : le lot décoratif des quatre disques est masqué pour laisser voir les vraies pales qui tournent dans le modèle Blender. Les turbines et leur coque sont conservées. Le modèle GLB de production a été chargé et contrôlé dans Chromium.
- Reprise réelle du point de contrôle « Assaut » dans Chromium/WebGL avec GHJU et LYLU : cinq ennemis se déploient pour chacun. Le test de parcours continu jusqu'à l'extraction utilise la simulation de déplacement et les collisions du jeu, avec les combats neutralisés pour isoler le parcours. Aucune mesure sur appareil physique.
