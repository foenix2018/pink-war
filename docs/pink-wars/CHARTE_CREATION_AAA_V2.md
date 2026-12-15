# Pink Wars — Charte générale de création AAA V2.0

29 novembre 2026

Cette charte s’applique aux 20 niveaux, à la planque AEGIS, aux personnages, aux véhicules, aux équipements et aux futures extensions. Elle fixe les exigences pour les prochains travaux. Les illustrations de référence servent à la direction artistique. Les validations s’appuient sur le jeu réel et sur les mesures disponibles.

## 1. Inspirations et direction artistique

| Référence | Qualités recherchées |
| --- | --- |
| Cyberpunk 2077 | Architecture futuriste, néons physiques, densité urbaine, interfaces et équipements technologiques |
| Halo | Armures, armes, installations futuristes, intelligence artificielle et équipements militaires |
| Titanfall 2 | Robotique, mécanique industrielle, architecture technique et dynamisme des combats |
| Metro Exodus | Univers post-apocalyptique, atmosphère, installations abandonnées et vieillissement des matériaux |
| The Last of Us Part II | Réalisme, végétation, mobilier, narration environnementale et bâtiments abandonnés |

S’inspirer de ces références en créant des ressources originales et en conservant l’identité de Pink Wars.

## 2. Qualité graphique générale

- Viser une finition AAA sur mobile, avec une identité visuelle propre à chaque niveau.
- Relier les décors à l’histoire et aux événements vécus. Donner aux lieux de la profondeur, de la densité et une ambiance reconnaissable. Éviter les décors fades, vides ou répétitifs.
- Respecter l’échelle des bâtiments, véhicules, personnages et objets.
- Vérifier la crédibilité du décor en FPS, en TPS et en vue aérienne. Retirer tout élément provisoire visible avant livraison.
- Toute vraie fenêtre doit laisser voir derrière le verre et refléter son environnement selon l’angle : ouverture réelle dans la géométrie, vitrage physique non opaque, reflets adaptés à la lumière du lieu. Ne pas simuler une fenêtre par une plaque colorée devant un mur plein. Les baies sont contrôlées de face et de biais dans le moteur ; les collisions des vitrages sont conservées.

## 3. Formes primaires et objets finis

- Construire des objets fonctionnels, détaillés et identifiables. Remodeler chaque objet selon son apparence et son usage réels.
- Éliminer les cubes ou cylindres génériques utilisés pour représenter un objet ou une machine entière, les bâtiments faits de blocs bruts et les véhicules réduits à des volumes rectangulaires.
- Réserver les primitives aux collisions invisibles et aux composants constitutifs d’un objet détaillé.

## 4. Équipements physiques d’activation

Chaque action de mission doit correspondre à un objet visible et interactif. Les cercles au sol de toute couleur sont proscrits comme substituts à ces équipements.

La proximité est nécessaire au moment d’actionner un interrupteur, un terminal ou une autre commande physique. Une fois lancé, le cycle se poursuit même si le joueur quitte la zone ou change d’étage. Les délais, renforts et autres conditions de mission continuent de s’appliquer.

| Action | Équipement |
| --- | --- |
| Activation | Interrupteur physique |
| Validation | Console ou pupitre |
| Ouverture | Lecteur de badge |
| Alimentation | Disjoncteur |
| Communication | Radio ou émetteur |
| Récupération de données | Ordinateur ou terminal |
| Régulation | Vanne mécanique |
| Synchronisation | Machine de résonance |
| Récupération d’arme | Armurerie |
| Recharge | Station de recharge |
| Extraction | Balise ou équipement d’évacuation |

## 5. Modélisation 3D

- Utiliser Blender pour les modèles complexes et WebGPU pour le rendu, les animations et les éléments procéduraux.
- Créer de véritables maillages et modéliser les arrondis, chanfreins, articulations et détails mécaniques.
- Optimiser la topologie, réutiliser les ressources adaptées et exporter en GLB ou glTF lorsque pertinent.
- Modéliser les différentes faces, y compris celles peu visibles pendant le jeu.

## 6. Bibliothèques de ressources

- Utiliser Poly Haven pour les textures PBR, les HDRI et les modèles 3D.
- Utiliser 3DAssets.dev pour le mobilier, les accessoires, les équipements et les objets environnementaux.
- Vérifier la compatibilité, l’optimisation et l’autorisation d’utilisation de chaque ressource externe.

## 7. Matériaux et textures PBR

- Utiliser, lorsque pertinent, une couleur de base, une carte de normales, la rugosité, la métallicité, l’occlusion ambiante, le relief et l’émission.
- Adapter l’usure, la corrosion, la poussière, l’humidité et les traces de choc ou de vieillissement à l’environnement et à l’usage de chaque surface.

## 8. Architecture des bâtiments

- Structurer les façades et modéliser les fenêtres, encadrements, portes et poignées.
- Aménager des intérieurs crédibles avec du mobilier adapté, des plafonds, de la ventilation et des chemins de câbles.
- Rendre les escaliers, ascenseurs et couloirs fonctionnels.
- Finir les toitures, gouttières, évacuations et jonctions. Donner aux bâtiments une silhouette qui permet d’identifier leur fonction.

## 9. Routes et infrastructures

- Utiliser des textures routières adaptées, des trottoirs et bordures, des marquages cohérents et des panneaux réalistes.
- Intégrer barrières, garde-corps, glissières, regards techniques et évacuations d’eau.
- Adapter la dégradation de la chaussée au contexte. Vérifier la continuité des surfaces et les raccords pour éliminer les ruptures et les chevauchements incohérents.

## 10. Terrain et level design

- Respecter les plans fournis et varier les reliefs. Privilégier régulièrement des lieux sur terre ferme, dont des montagnes, vallées, forêts et zones urbaines naturelles.
- Alterner espaces ouverts et confinés. Éviter les niveaux uniformément constitués de plateformes carrées reliées entre elles.
- Prévoir de véritables zones d’exploration, des itinéraires secondaires, des couvertures tactiques et des passages secrets lorsque le lieu s’y prête. Varier la linéarité des parcours.

## 11. Éclairage et néons

- Modéliser les luminaires et les néons avec leurs supports, diffuseurs et fixations.
- Rattacher l’éclairage à ses sources physiques. Donner à chaque niveau une ambiance lumineuse identifiable, des ombres crédibles et des reflets adaptés aux surfaces.
- Employer brouillard, pluie, fumée et particules lorsque justifiés. Optimiser les sources lumineuses sur mobile.

## 12. Objets et équipements

- Donner une fonction et une apparence reconnaissables aux véhicules, robots, armoires, serveurs, ordinateurs, outils, meubles, caisses, portes, machines, équipements médicaux et scientifiques, ventilateurs et accessoires militaires.
- Modéliser les détails pertinents pour l’usage et la silhouette de chaque objet, dont la visserie, les charnières, poignées, câbles, raccords, articulations, fixations, roues, moteurs et commandes.

## 13. Identité des factions

| Faction | Direction graphique |
| --- | --- |
| AEGIS | Résistance, matériel militaire robuste et réparations de terrain |
| HELIX | Recherche scientifique, technologie avancée, verre et surfaces techniques |
| JANUS | Expérimentation, installations de recherche et technologie inquiétante |
| ORDRE | Blindage, robotique, contrôle, surveillance et oppression |

## 14. Histoire et personnages

- GHJU et LYLU restent les protagonistes. ORDRE demeure l’intelligence artificielle centrale de l’univers.
- GAB-1 assure principalement la protection et les soins. CAR-14 assure principalement l’attaque et le soutien offensif. Respecter leur identité réelle et leur évolution narrative.
- Préserver les dialogues, archives, événements, révélations, sacrifices et séquences finales.
- Raconter l’histoire de chaque lieu par ses décors. Écarter les éléments contradictoires avec le scénario.

## 15. Personnages et armures

- Respecter les visages et modèles validés, dont GHJU blonde aux yeux bleus. Employer des proportions anatomiques réalistes et des tenues civiles crédibles.
- Articuler correctement les mains, gants et bottes. Prévoir des visières fonctionnelles lorsque le modèle le demande.
- Conserver les cinq stades d’armure et le système de progression par nanoparticules.

| Stade | Technologie |
| --- | --- |
| 1 | Armure légère |
| 2 | Céramique |
| 3 | Titane |
| 4 | Carbotanium |
| 5 | Carbotanium, Kevlar et céramique |

## 16. Animations

- Produire des marches, courses, sauts et roulades naturels, avec des transitions fluides, un alignement cohérent des bras et des jambes et des pieds stables à l’arrêt.
- Synchroniser les animations avec les déplacements réels. Prévoir le tir, le rechargement, le corps à corps, la sortie et le rangement des armes.
- Animer les portes, machines et équipements. Employer Blender et les animations Mixamo lorsque adaptées.

## 17. Armes et ennemis

- Modéliser les armes en 3D, avec des viseurs transparents et fonctionnels et des animations cohérentes avec leur manipulation.
- Respecter l’identité graphique des ennemis et la galerie existante. Rendre crédibles les animations mécaniques et les effets de destruction des robots.
- Conserver l’équilibrage et les caractéristiques validées.

## 18. Collisions et physique

- Vérifier les collisions des murs, bâtiments, véhicules, barrières, mobiliers et obstacles.
- Assurer la praticabilité des escaliers et des portes ouvertes. Empêcher les passages à travers les décors solides, les traversées de sol et les objets flottants sans justification.
- Préserver la navigation et les conditions de mission. Contrôler les possibilités de saut, de déplacement et d’exploration.

## 19. Sound design

- Adapter les bruits de pas au matériau. Soigner les sons des machines, portes, équipements, armes et robots.
- Distinguer les ambiances intérieures et extérieures. Intégrer les effets météorologiques et les sons directionnels lorsque compatibles.
- Employer des ressources sonores réelles et autorisées lorsque disponibles. Préserver l’identité musicale de Pink Wars.

## 20. HUD et commandes

- Conserver le HUD et les commandes validés pour tous les niveaux, avec la possibilité de passer de FPS à TPS.
- Vérifier le tactile, le clavier et la souris, la manette et la réalité virtuelle.
- Adapter le HUD aux dimensions de l’écran, éliminer les bandes noires parasites et dégager le champ de vision.
- Utiliser Doto pour le HUD, les transmissions de CAR-14 et GAB-1, les consoles numériques et les écrans de conception. Charger la police localement avec un repli lisible.

## 21. Performances

| Plateforme | Objectif |
| --- | --- |
| iPhone 14 Pro | Viser 60 FPS et un minimum mobile de 30 FPS |
| MacBook M2 | Viser 60 FPS |
| PC / Dell | Profils graphiques adaptés |
| Meta Quest 3 | Compatibilité immersive |

- Privilégier WebGPU et conserver WebGL lorsque nécessaire.
- Utiliser des LOD, l’instanciation, la compression des textures, le frustum culling et une adaptation dynamique de la qualité.
- Réduire les appels de rendu, optimiser le chargement des ressources et gérer la mémoire graphique.
- Mesurer les performances. Identifier la plateforme et les conditions de chaque mesure.

## 22. Planque AEGIS

- Faire de la planque un lieu de vie souterrain avec plusieurs logements, un réfectoire, des espaces communs et une salle de sport.
- Aménager l’armurerie, les ateliers, le hangar, le parking, les espaces scientifiques et l’équipement de nanoparticules.
- Fournir du mobilier réaliste et les animations de rameur, de squat et d’haltères. Assurer la continuité architecturale entre les zones.

## 23. Écrans de chargement

- Fournir un fond spécifique à chacun des 20 niveaux, fidèle à l’environnement réel. Conserver le logo Pink Wars à l’identique et afficher le titre officiel du niveau.
- Exclure les personnages et les armes des couvertures. Retirer l’ancien visuel lorsqu’il est remplacé.
- Recomposer chaque image selon l’orientation sans déformation.

| Orientation | Résolution de référence sur iPhone 14 Pro |
| --- | --- |
| Paysage | 2556 × 1179 |
| Portrait | 1179 × 2556 |

## 24. Aperçu HTML interactif

Fournir avant validation d’un nouveau niveau un aperçu HTML de sa véritable scène 3D. Il doit permettre de parcourir le niveau, d’inspecter les objets, textures et volumes et de vérifier le respect du plan.

## 25. Caméra drone de validation

| Commande | Fonction |
| --- | --- |
| ZQSD / WASD | Déplacement |
| Souris | Orientation |
| Espace | Montée |
| CTRL | Descente |
| SHIFT | Accélération |
| Molette | Réglage de la vitesse |
| Capture | Enregistrement du visuel |
| Vue aérienne | Inspection générale |

Sur mobile, prévoir un joystick tactile, des commandes de montée et descente, l’orientation de la caméra et le réglage de la vitesse.

## 26. Comparatifs avant et après

- Comparer chaque modification avec des captures issues du moteur du jeu. Utiliser le même objet, le même emplacement, le même angle et la même distance.
- Décrire les différences élément par élément.
- Signaler explicitement les reconstitutions extérieures au moteur. Fournir les captures réelles même lorsqu’une illustration accompagne la comparaison.

## 27. Audit préalable

Analyser le dépôt GitHub, la version en ligne sur Vercel, les fichiers exécutés, les ressources disponibles, le niveau et ses dépendances. Examiner les collisions, les animations, le scénario et les performances. Réutiliser les systèmes fonctionnels et conserver les fonctionnalités validées.

## 28. Contrôle qualité avant livraison

Réinitialiser cette checklist pour chaque livraison et renseigner les contrôles réalisés.

- [ ] Respect du plan fourni
- [ ] Respect du lore
- [ ] Absence d’objets primaires génériques
- [ ] Absence de cercles de validation au sol
- [ ] Présence d’équipements physiques interactifs
- [ ] Qualité des textures PBR
- [ ] Éclairage et ombres cohérents
- [ ] Collisions fonctionnelles
- [ ] Animations correctes
- [ ] Objectifs réalisables
- [ ] HUD et commandes conservés
- [ ] Performances mobiles mesurées
- [ ] Absence d’erreur JavaScript
- [ ] Captures avant et après réelles
- [ ] Aperçu HTML et caméra drone
- [ ] Tests de non-régression
- [ ] Sauvegarde GitHub
- [ ] Déploiement Vercel vérifié

## 29. Livraison GitHub et Vercel

1. Analyser la version existante.
2. Modéliser et améliorer réellement le jeu.
3. Intégrer les ressources.
4. Vérifier les collisions et la jouabilité.
5. Produire les comparatifs avant et après.
6. Fournir l’aperçu drone.
7. Valider les tests et les performances.
8. Enregistrer le travail sur GitHub.
9. Déployer sur Vercel.
10. Vérifier que la version publiée est jouable en ligne.

Identifier séparément l’état du commit GitHub, du déploiement Vercel et de la vérification du jeu en ligne.

## 30. Règles non négociables

1. Aucun objet générique d’apparence cubique.
2. Aucun cercle au sol à la place d’un activateur.
3. Aucun décor vide ou sans identité.
4. Respect permanent des inspirations graphiques.
5. Respect absolu de l’histoire et des personnages.
6. Qualité AAA avec optimisation mobile.
7. Modifications effectuées réellement dans le jeu.
8. Comparatifs avant et après obligatoires.
9. Inspection possible avec une caméra drone.
10. Livraison GitHub et Vercel effective et vérifiée.
