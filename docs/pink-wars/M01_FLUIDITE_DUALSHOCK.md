# Niveau 1 : fluidité Mac et DualShock 4

- Vesper : les gros maillages Blender opaques sont divisés en secteurs de rendu
  sur le profil allégé. Le moteur peut écarter les secteurs hors champ sans
  supprimer de triangles du jeu ni changer les matériaux ou la géométrie des
  collisions. Les petites pièces, matériaux transparents et néons ne sont pas
  fractionnés.
- Mac : plafond du tampon 3D à 560 000 pixels en Automatique / Économie /
  Équilibré et à 460 000 en Performance, dès le premier rendu. Interface,
  Haute qualité et profils VR restent inchangés.
- DualShock 4 : le menu pause utilise la même sélection normalisée que le jeu,
  y compris la disposition HID Sony macOS reconnue. Il attend un retour au
  neutre à l'ouverture, et la mission fait de même à la reprise. La croix
  directionnelle navigue dans la pause, Options/Rond reprennent la partie.
  Le journal peut être lu, parcouru et refermé à la manette.
- Aucun changement des objectifs, des sauvegardes, des ennemis, du tir ou des
  valeurs de gameplay. Validation matérielle sur MacBook M2 / DualShock 4 à
  distinguer du test automatisé en navigateur.

## Mac : même moteur que sur iPhone pour Vesper

Après un essai utilisateur, les ralentissements persistaient sur MacBook M2
alors que le niveau tournait de façon fluide sur iPhone. Sur iPhone, le
chapitre choisit WebGL 2 ; sur Mac, la présence de l'API permettait de démarrer
en WebGPU, même avec le préréglage Performance. Le chapitre 1 utilise
maintenant WebGL 2 par défaut sur Mac. Ce choix ne modifie pas les
préréglages graphiques et ne change rien aux autres chapitres ni à l'iPhone.
`renderer=webgpu` reste disponible pour un comparatif sur Mac compatible ;
`renderer=webgl` conserve sa priorité d'explicite repli.
