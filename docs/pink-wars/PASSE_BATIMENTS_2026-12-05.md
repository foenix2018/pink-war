# Pink Wars · refonte des bâtiments, niveaux 1 à 20

Cette branche part de la passe campagne du 5 décembre, sans déployer Vercel
ni écrire sur main. Ce journal distingue les bâtiments remodelés des
secteurs qui restent à traiter. Les décors ne sont pas déclarés finis
sur la seule base des tests géométriques.

## N01 · Les Secours de Vesper

- Grande serre : la toiture inexistante est remplacée par une voûte
  vitrée asymétrique en huit travées, avec tympans de fermeture, portiques,
  rives et trois panneaux de réparation opaques. Le bâti vertical existant
  et la porte du monte-charge restent en place.
- Remise de la caserne : trois toits à sheds et leurs pignons remplacent
  la dalle de couverture. Les poutres sous le plafond suivent les rives,
  hors de la hauteur des portes et de la circulation des véhicules.
- Archives : le portique en pierre protège l’entrée, au-dessus du
  linteau, sans poteau dans le passage ni changement aux deux lanterneaux.
- Aucun changement au plan, aux collisions, aux objectifs ou aux textures
  téléchargées. Le module réutilise les matériaux du chapitre et regroupe
  les pièces de charpente. Les nouvelles pièces ne créent pas de source
  lumineuse. Le test plafonne la géométrie ajoutée à 1 550 triangles.
- Restent hors de cette étape : le remodelage des autres volumes du
  quartier d’origine, notamment cliniques, tours secondaires et ateliers.
  Les avancées de plusieurs lots pourront figurer sous le même niveau.

## N02 · Les Bas-Niveaux

- Tour de transit : monolithe remplacé par trois masses en retrait et
  angles coupés, avec 70 baies creusées en mode léger, 100 au profil
  standard. Plaque réduite et attachée au bandeau entre étages.
- Marché couvert : deux toits asymétriques sur relevés maçonnés, sans
  recouvrir le vrai lanterneau. La signalétique redescend sur la façade.
- Les objectifs, seuils et dalles de collision existants restent en place.
  Deux assertions de commandes clavier/manette préexistantes échouent
  dans la suite générale N02 ; les fichiers qu'elles vérifient sont inchangés.

## N03 · Le Convoi des oubliés

- Dépôt logistique : auvent à pans pliés au-dessus du quai, avec une
  rive renforcée et des ancrages latéraux hors du gabarit du convoi.
- Usine de reconditionnement : portique à double crête et contreventements
  visibles, distinct du dépôt. Rien n'est ajouté au seuil sous les portes.
- Les parcours et collisions au sol ne changent pas. Neuf tests ciblés
  du décor, de l'immersion et des dégagements réussis.

## N04 · La Brèche Violette

- Hangar JANUS : quatre grandes verrières en relief remplacent les
  panneaux plats. Chaque profil comprend un versant vitré, un versant
  opaque, des tympans de fermeture et des rives continues.
- Les dalles et les versants suivent les quatre ouvertures et leurs
  pentes. La lacune entre le mur de la cour (8 m) et le toit (12 m)
  est fermée par un bardage, sans toucher à la porte du hangar.
- Vérification du passage au sas avec GHJU et LYLU, des pentes physiques
  et des profils existants de la zone. Captures du toit et de l’intrados.

## N05 · La Ligne noyée

- À Halles-Basses, auvent cintré en acier et en verre, accroché aux
  flancs réels de la descente. Le palier et son panneau restent libres.
- Salle des billets : voûte surbaissée carrelée, nervures rejointoyées
  et luminaires descendus sous la nouvelle courbe. L'escalier et
  la logique de submersion restent inchangés.
- 12 contrôles ciblés réussis. Comparatifs en jeu à quatre cadrages.

## N06 · Le Cœur d’acier

- La halle de coulée a un fronton en pointe au-dessus du portail.
  La chaîne lourde a un profil étagé plus bas à deux décrochements.
- Les surfaces pliées, contreventements et écrans d’aération sont
  intégrés à la façade. Aucun élément sous le gabarit du portail.
  Les fentes du toit et les accès de la fonderie restent inchangés.
- Comparatifs en jeu depuis la voie, le portail et une vue haute.

## N07 · Mémoires locales

- Trois profils différents sur les vraies toitures : couronnement
  asymétrique en béton pour le Centre de la Cascade, capot technique
  plié sur l’annexe des serveurs, petit toit à pente oblique pour la réserve.
- Les matériaux et les maillages sont regroupés dans les lots statiques
  du décor. Le sas, la porte et l’archive visitable ne changent pas.
- Trois cadrages contrôlés. Les tests de coque et de lecteur passent.
  La suite générale signale toujours son ancienne assertion de durée
  de marche, indépendante de la modélisation de toiture.

## N08 · Les ordres de JANUS

- Au siège industriel, deux volumes dissymétriques à pans coupés
  surmontent les ailes nord et sud. Les ouvertures techniques en retrait,
  les pilastres inclinés et les refroidisseurs restent lisibles.
- La plaque JANUS et les passages côté quai et ascenseur sont libres.
  Les fentes et toits des galeries jouables gardent leur plan.

## N09 · Les Jardins suspendus

- La tour du nœud de contrôle s’affine et penche au lieu de reprendre
  un parallélépipède. Transformation du maillage existant : enveloppe,
  enseigne et antennes s’alignent sur le même profil, sans ajout de faces.
- La base du bâtiment, les terrasses et la verrière des retrouvailles
  ne changent pas. Avant/après dans le moteur, à trois cadrages.

## N10 · La Couronne HELIX

- Deux ailes torsadées en céramique, à pointes dissymétriques, sont
  posées sur le hall de HELIX. Le dessous se referme sur le support.
- L’auvent bas, la plaque d’entrée, les portes et les escaliers
  restent accessibles comme avant. Le niveau et son ancien aperçu
  autonome n’emploient pas la même variante de toit.

## N11 · La Traversée

- Onze volumes reçoivent des toitures réellement profilées au lieu
  d’une dalle et d’équipements rectangulaires répétés : familles civile,
  HELIX et ORDRE, avec variantes de pente et de matières.
- Les fenêtres creusées sont conservées. L’annexe en bordure de
  l’escalier garde son rebord bas ; aucun élément au-dessus des marches.
  Les parcours et collisions dessinés au sol n’ont pas été modifiés.
- Captures contrôlées dans le quartier civil, au poste ORDRE et
  près de l’annexe, depuis les mêmes caméras.

## N12 · La Nuit d’ORDRE

- Le dôme de Résonance s’élève en ogive décalée, avec le même
  nombre de faces. Les arceaux, le vitrage et les suspentes suivent
  une seule surface ; les ancrages au sol restent à leurs coordonnées.
- Les accès et la séquence de Résonance gardent leur fonctionnement.
  Captures depuis la cour, au-dessus et à l’intérieur.

## N13 · Les vies sous contrôle

- Trois enveloppes distinctes sur le complexe suspendu : coque claire
  et asymétrique sur le laboratoire, volume étagé sur les archives,
  double crête sur la salle de stase.
- La modélisation se cale sur les bâtiments réels, hors de l’emprise
  des extracteurs. Les dalles intérieures, vitrines, portes et rampes
  restent en place. Quatre vues du moteur comparées.

## N14 · La Tour de convergence

- Le toit plat du noyau est remplacé par un anneau à six lobes
  et quatre bandes plissées. Le vide central reste ouvert et les
  points d’appui sur les piliers sont inchangés.
- La passerelle, les éclairages intérieurs, le rotor et les trois
  niveaux de la chambre continuent de fonctionner indépendamment.

## N15 · Les quatre enfants

- Le laboratoire de Gabrielle et Carla reçoit deux voûtes à nervures
  et des bandes de lumière bleu pâle, exactement au-dessus des capsules.
- Les passerelles latérales restent dégagées. Les teintes et états
  des capsules, les visages et la révélation ne sont pas modifiés.
- Captures dans le jeu à cadrages fixes, depuis le sol et la coursive.

## N16 · Ce qui reste de nous

- La Salle des mémoires est couverte par une voûte sur ses murs
  existants, avec douze panneaux vitrés. Le rocher couvre encore
  l’arrière et a été dégagé devant le vitrage.
- Les jambages et linteaux ferment les trous au-dessus des entrées
  sans réduire les passages. Sept profils de collision suivent les pans ;
  les archives et écrans narratifs restent à leur place.

## N17 · Le soulèvement des hommes

- Un toit courbe sur l’abri des civils, une silhouette inclinée au
  relais des insurgés et des pans en dents de scie à la gare de fret.
- Les dalles intérieures et accès restent inchangés. Les tests de
  l’assemblée et des deux postes publics passent toujours.

## Ajustement N14

- Profil compact de Convergence ramené à 36 secteurs, avec les mêmes
  six lobes : 2 412 triangles pour la chambre et cinq lots de matériaux.
  Les deux traversées et le plafond répondent aux tests géométriques.

## N18 · Complexe HELIX

Sept bâtiments avec des toitures en retrait de hauteurs distinctes
et vingt-quatre travées vitrées. Les équipements existants restent en place.

## N19 · Citadelle d’ORDRE

Huit volumes de toiture, des ailes à pans inclinés au-dessus des fondations
et une caméra de visite rehaussée. Le passage existant conserve son tracé.

## N20 · La Dernière Veille

Quatre enveloppes distinctes pour le relais et les galeries. Les volumes
du premier matin se détachent à l’horizon sans masquer les personnages.
Le sacrifice, le silence et la scène post-générique sont inchangés.

## Vérification et suite

83 tests ciblés réussis. Comparatifs réalisés dans le jeu, à cadrage
constant. Quatre nouveaux modules ont aussi été testés sur le moteur
WebGPU logiciel ; les performances sur appareils physiques restent à mesurer.

Cette première passe couvre les vingt chapitres, pas encore tous les édifices.
La revue des secteurs secondaires reprend à Vesper : façades, ouvertures
et volumes de quartier, puis inventaire des bâtiments restés génériques.
