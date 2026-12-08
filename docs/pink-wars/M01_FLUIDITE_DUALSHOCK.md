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

## Mesure en jeu et seconde passe de fluidité

- Au repos, le chapitre ne calcule plus de trajectoire de tir fictive. Une
  pression et le relâchement d'un tir chargé conservent la visée ordinaire.
  Un seul échantillon de caméra et d'arme par mise à jour ; le squelette
  de troisième personne n'est plus animé en FPS.
- Les petites fournitures et consoles lointaines ainsi que les vantaux
  distants ne sont plus dessinés dans les préréglages Mac allégés. Aucune
  collision n'est modifiée ; les décors et interactions sont inchangés à
  proximité. Trente-six traînées en attente sont maintenant invisibles
  jusqu'à l'émission d'un projectile.
- En Automatique, le budget 3D Mac de Vesper passe de 560 000 à 360 000
  pixels. Ne change pas l'interface ni la résolution iPhone. Le mode Haute
  qualité conserve son plafond.
- Moteur réel WebGL en Chromium logiciel : 634 → 424 soumissions au
  départ (−33 %). Sur neuf caméras fixes, −12 % à −36 %. Trois séries
  de cent mises à jour immobiles, même lieu et armure chargée : médiane
  60 → 5,2 ms par pas de simulation et présentation, sans compter le
  rendu. Ce ne sont pas des FPS mesurés sur un MacBook M2.

## Commandes manette au chapitre 1

Le stick gauche dose la marche puis la course en avant et en arrière.
Un clic sur L3 en mouvement active le sprint jusqu'au prochain clic, au
retour du stick au centre ou à l'ouverture d'un menu. Croix réalise
l'interaction et valide/ferme la lecture ; R3 effectue le saut. Clavier,
tactile, VR et les autres chapitres gardent leur réglage. Le pas de
course analogique ne déclenche pas les règles sonores d'un sprint.

## Secteurs de décor et vitrages (seconde mesure)

Les groupes opaques denses de la Caserne et des Archives n'utilisent leurs
sous-secteurs que si la caméra peut en écarter suffisamment ; sinon, ils
gardent la soumission d'origine. Le vitrage léger du quartier reste visible
des deux côtés en un seul passage. Les profils Mac allégés bénéficient de
ces deux réglages ; le mode drone et le profil Haute qualité restent intacts.

Dans le moteur WebGL de test, neuf caméras comparables donnent de 0 à 10 %
de triangles en moins. La vue ouverte la plus chargée passe de 919 008 à
854 632 triangles (−7 %, 737 → 739 appels) ; une vue des Archives passe de
315 357 à 282 261 triangles (−10 %, 179 → 178 appels). Aucun objectif,
collider ni contrôle n'a changé. À vérifier sur le Mac physique.
