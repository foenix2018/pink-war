# Niveau 6 : poste de Varenne V112

Base validée : V111 locale, issue de la révision production V60
`8e0de154bd98510c0a434cedea198c8ad445510b`. Ni publication ni modification des
collisions, des points de sauvegarde ou de la progression.

## Passe intérieure

Trois baies arrière distinctes : suivi thermique, vannes et accès, journal de
poste. Socles et traverses, cassettes amovibles, ouïes et poignées, pupitres
inclinés, touches affleurantes, voyants, supports d’écrans vissés et chemin de
câbles commun. Les baies sont hors de l’axe d’arrivée de la rampe et n’utilisent
ni nouveau point de lumière ni cartes PBR supplémentaires. Le poste central
dispose d’une semelle boulonnée, d’un capot en relief et d’un écran en retrait
orienté vers l’approche du joueur. Son statut suit l’interaction existante
(verrouillé, disponible, Varenne libéré), sans nouvelle règle de mission.
Le même point d’interaction reste à x −23, z 48, à 4,5 m de hauteur (rayon 2,4 m).

Source : `tools/blender/m06_varenne_control.py`, Blender 4.3.2 → GLB gzip
(40 983 octets). Si l’asset ne se charge pas, le pupitre et les baies existants
restent visibles. Matériaux métalliques et listes de détails regroupés.

## Fluidité et contrôles

Le HUD encode les disponibilités dans un masque numérique au lieu de créer à
chaque image deux listes d’actions et deux copies de la progression. La liste
d’affichage ne se reconstruit qu’au changement d’état. Les données de mission
exposées aux autres vues, leur format et les interactions sont inchangés.
18 tests ciblés couvrent notamment les ancrages, l’empreinte des éléments,
la rampe, le cycle du statut et le parcours de mission.

La validation de cette cabine ne vaut pas revue complète du niveau. Aucun test
sur téléphone, tablette ou casque physique n’est revendiqué.
