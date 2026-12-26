# Niveau 16 — Ce qui reste de nous · audit Blender intégral

Staging cumulatif depuis N15 `10e8ed4d199efd1d152fe91a255a4d48f4811258`. Astra 6.2 + Blender 4.3.2. Aucun déploiement. Aucun nouveau modèle ou texture tiers : le matériel ajouté est une création Blender originale; les actifs, textures CC0 déjà présents et maillages de Pink Wars sont réutilisés sous leur autorisation/provenance existantes.

## Lot 1 — équipement physique

Pupitre du sas de sécurité : semelle métallique boulonnée, corps de colonne, bride, capot arrière vissé, gaine souple fixée et presse-étoupes, pivots, boîtier écran, joint, évents et vis. Dimensions 0,72 × 0,55 m, pivots d'origine. Deux maillages partageant un atlas PBR, 78 éléments éditables dans les masters, 4 588 triangles compact et 10 508 complet. Huit anciennes pièces statiques remplacées atomiquement ; l'écran animé original et ses cinq voyants, leurs matériaux dynamiques, états, raccordements, position, collision et dialogues ne changent pas. Il s’agit uniquement d'un accessoire fictif du jeu.

## Lot 2 — géométries résiduelles

Toutes les formes physiques procédurales identifiées sont recréées/exportées depuis la vraie géométrie dans Blender : massif et chemins, éboulis, murs, plafonds, vitrages, structures et portes, conduites, éclairages physiques, poste d'archives, mobilier et équipements fixes, appareil civil d'évacuation et patrouilles purement cosmétiques. Pas de changement de transform, matière de jeu, texture, dimensions, collision, apparence narrative ni pivot. Maillages d'origine conservés : 19 meubles PWM Blender réels, fauteuils de mémoire, éléments médicaux, cassettes, modules de sas et luminaire (sources Blender embarquées indexées). 3 autres meubles natifs du service extérieur désormais Blender, avec leurs pièces et placements existants. Écrans actifs, voyants, hologrammes, eau, brume, ombres de contact, transparences de lumière, personnages/animations et HUD restent gérés en temps réel ; seuls les supports physiques sont concernés par ce projet.

Le chargement est transactionnel, et ne manipule que les géométries d'origine du groupe N16. GLB compressés par gzip sans perte, avec fallback sur les originaux si un fichier manque ou si l'inventaire d'instances diffère.

## Audit et mesure dans le moteur WebGL

| Mesure | Compact | Complet |
| --- | ---: | ---: |
| Maillages physiques associés | 1 768/1 768 | 1 767/1 767 |
| Formes distinctes Blender | 360 | 360 |
| Instances exactes | 18 096/18 096 | 20 928/20 928 |
| Triangles des gabarits placés, avant/après | 518 836 / 518 834 | 628 492 / 628 490 |
| GLB bruts → gzip | 5 006 312 → 2 392 517 octets | 6 476 032 → 3 168 446 octets |
| Appels de rendu, somme de 14 cadrages réels | 8 016 → 7 986 | 8 119 → 8 089 |
| Triangles rendus, somme de 14 cadrages | 3 744 481 → 3 766 797 (+0,60 %) | 4 480 166 → 4 532 082 (+1,16 %) |
| Géométries mémoire | 702 → 571 | 703 → 571 |
| Textures mémoire | 151 → 154 | 158 → 161 |

Deux triangles d'aire nulle superposés dans un maillage de vitrage ont été retirés par Blender ; la surface physique ne change pas. Le nouveau pupitre plus détaillé ajoute un coût limité. L'audit physique indépendant vérifie 202/202 murs : 195 opaques et 7 ouvertures vitrées (36 panneaux réels total). La vérification des 22/22 meubles utilise les triangles dans les volumes de collision existants, pas des flags d'objets. Les 2 648 collisions, 154 parois ajoutées, 6 abris, 22 interactions et zones restent exactement identiques avant/après. 19/19 modèles PWM authentiques chargés dans les deux profils; aucun échec de texture HF, ni géométrie manquante. Les 14 cadrages par profil sont des captures du véritable moteur WebGL logiciel, pas des rendus de substitution ni un benchmark FPS sur iPhone, MacBook M2 ou Quest.

## Validation récit et interactions

- Contrôle haut profil sans partition spatiale : 20 928 instances exactes ; 1 753 maillages (le fractionnement spatial d'origine varie, les instances par forme ne changent pas). Rideau 0 → 3,14 m → 0. Le lecteur garde le même écran, les cinq voyants et couleurs dynamiques, verrouillage puis réarmement. Les deux mémoires originales passent de 0 à 1 puis 2 actives. Les dialogues canoniques des étapes diagnostic/Gabrielle/Carla/vérité sont présents, durées et texte inchangés. Aucun problème JS. Les sept fichiers canoniques `m16-story.js`, `m16-mission.js`, `m16-layout.js`, `m16-memory-full-art.js`, `m16-memory-seats.js`, `m16-medical-meshes.js`, `m16-security-plan.js` ont exactement les mêmes SHA de blobs avant et après.
- Fallback réseau vérifié : panne provoquée du GLB du pupitre et d'une partition du compact. Le matériel originel est conservé sans remplacement partiel, audit 202/202 murs et 22/22 meubles, états du rideau, écran, voyants et mémoires identiques; 0 erreur JavaScript.
- Mobile simulé 844×390, touch 1 dans Chromium : niveau réel en campagne avec HUD visible, santé 100, bouclier 0, chargeur 8, objectif gate après accomplissement automatique de l'accès, 0 erreur JS. Appareil réel non testé.
- Essai indépendant dans le vrai navigateur, utilisant `ArenaGame`, `createM16Mission` et les hooks de la scène physique Blender : 22/22 objectifs, stage `fin`, hook `finish` exécuté, audit architecture vrai, 0 erreur JavaScript. L'écran, le rideau et le sas gardent leurs états fonctionnels ; les deux mémoires restent actives après évacuation. Ce contrôle emploie les déplacements et la validation accélérée des attentes/combat de diagnostic, pas une partie manuelle intégrale.
- Campagne réelle N16, profil compact, 22/22 objectifs jusqu’au titre « Ce qui reste de nous ». Déplacement clavier et pause vérifiés sur la première session, puis 10 objectifs jusqu'à l'étape vérité. Navigateur logiciel interrompu côté exécuteur ; reprise du checkpoint réellement constaté (stage 10, 10 ids faits), cadence de rendu limitée uniquement dans le banc de test, les 12 objectifs restants accomplis jusqu’à la fin réelle. HUD visible à 38 points contrôlés, données de santé/bouclier/munitions présentes. 0 erreur JavaScript dans la reprise complète. Le test utilise les hooks diagnostic existants pour déplacement, accélération d'attentes et résolution de combat, non une partie manuelle. Les deux sessions et le checkpoint de QA sont inclus dans l'archive de preuves.

Les quatre maîtres Blender, GLB et manifestes, inventaires 3D sources et captures ont été archivés et vérifiés. Aucune publication, aucun changement des autres niveaux, du menu ou du récit Gold V3.
