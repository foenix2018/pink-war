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
