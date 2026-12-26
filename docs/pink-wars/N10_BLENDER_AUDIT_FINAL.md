# PINK WARS — N10 La Couronne HELIX : audit 3D

Base cumulative N7–N9 : 31242c0fcf254599b69a6433868a1543097fa211.
Trois lots, uniquement N10, réalisés par l'agent Astra 6.2 avec Blender 4.3.2.
Matériaux PBR originaux : aucun modèle tiers, aucune licence non libre.
Les refits Blender préexistants et les PWM du jeu sont conservés sans substitution.

## 1. Mobilier et petits équipements
10 gabarits Blender originaux (9 implantations effectives du niveau en chargement normal).
Paillasse/microscope et échantillons, rack archives et arrière technique, console AEGIS,
filtre du bassin fixé au socle immergé, modules d'irrigation, tablette, fixation de rail,
plaque de service du quai. Les deux gabarits de repli (chariot/cassettes) ne remplacent
pas les refits Blender existants lorsqu'ils sont disponibles. Atlas PBR et deux LOD.
21 vues compact et 11 full identiques : aucun draw call supplémentaire, géométries résidentes -2;
triangles +2,63% compact et +5,57% full pour les pièces réellement détaillées.

## 2. Géométries restantes
Réécriture en vrais objets Blender de 365 implantations compact (250 modèles) et 373 full
(253 modèles) : environnement, 48 éléments d'éclairage, structures, 96 mécanismes, couronne,
skyline, fontaine, annexes, postes Kessler, faisceaux de service.
Correspondance atomique 365/365 et 373/373, aucun échec de clé en chargement normal.
Total des triangles statiques posés avant/après identique : 191092 compact / 234844 full.
Sommets uniques 431672 → 161818 compact, 502859 → 194367 full.
Transport GLB gzip sans perte 1,262 Mo / 1,523 Mo au lieu de 6,651 / 7,961 Mo.
Objets, matrices, matériaux runtime, UV, groupes de faces et animations restent les mêmes.
Les GLB sont chargés par morceaux; l'ancien décor est conservé si manifeste non concordant.
Les matériaux du master sont basés sur les textures et paramètres autorisés du jeu.
Le shader et les matériaux live gardent la gestion runtime originale dans le jeu.

## 3. Poste de recherche + cahier (hors racine du décor)
Le bureau, clavier, support du moniteur, socle, câbles et cahier ont été remodelés dans Blender.
Les quatre meshes physiques (bureau, face écran, anneau, cahier) remplacent les 39 formes natives;
le cône holographique animé est conservé. 8554 triangles compact / 20794 full.
La face écran garde le CanvasTexture et le matériau originaux. Les indices, le clavier interactif
et les lectures restent entièrement fonctionnels. Aucun dialogue ni indice inventé.
L'émetteur et le clavier ne se chevauchent plus; le moniteur est soutenu à l'arrière.
Cahier initialement à 13,05 m, soit enfoui dans la vraie paillasse à 13,144 m
(rayons verticaux sur la géométrie Blender du niveau). Replacé sur le plateau à
(-24,68;13,145;-72,32), en conservant le point de lecture (-23,2;-72,00) et sa portée 1,7 m.
Deux vues rapprochées réelles strictement identiques : draw calls 745→705 compact,
769→729 full; géos résidentes au premier cadrage 673→482 compact, 700→498 full.
Tri 695343→715253 compact, 826839→883885 full : gain draw calls mais détail supplémentaire.
Ces mesures sont des comptages du renderer en WebGL Chromium logiciel, pas des FPS
sur iPhone/Mac M2 réels.

## Périmètre exact
L'inventaire de la scène normale compte 286 collisions initiales inchangées; mobilier,
interactions et dimensions des structures identiques. Les familles statiques visibles
restantes de la racine Couronne et le poste hors racine sont couvertes par les masters
Blender existants ou les nouveaux GLB. Les acteurs, allié et sphère, traffic animé lointain,
drone de surveillance, halos, ciel, brume, holographie, eau, gouttes, portails et HUD sont
runtime par fonction. Les replis temporaires de réseau peuvent utiliser des formes natives
mais ne sont pas un remplacement de la version Blender complète. Aucune migration N1–2.

## Réparation du fallback
Source canonique couronne-art.js c66eeadebfd662c9a1537cd0d87b1b491f957ecb.
En chargement froid, des refits échoués ajoutaient des luminaires après finalisation,
et ce module lançait une exception. Copie N10 isolée m10-couronne-art, second kit de
néons finalisé une fois, statistiques et libération cumulées; aucune modification des
autres niveaux. Test de refus volontaire des trois familles réseau refit191/refit174/refit172 :
entrée normale avec HUD et stage access, galerie kit.loaded=false, repli visible, pas d'erreur JS.
Le kit résiduel désactive son remplacement si la scène diffère.

## Validation
Tests de niveau avec entrée normale, clavier W et menu pause, ainsi qu'avec les outils
debug existants pour isolation de chaque étape et neutralisation du boss.
Le parcours debug couvre 8 objectifs, 3 documents, poste recherche (ouverture/fermeture),
apparition réelle de BASTION-RX 28000 HP phase 1, neutralisation, extraction, FIN et HUD.
Simulateur tactile Chromium 844×390 (iPhone émulé), aucun appareil physique iPhone 14 Pro,
M2 ou Quest 3 n'a été testé; pas de promesse de FPS.
Fichiers des masters, captures en jeu avant/après et rapports de tests conservés
dans les archives N10_Lot1_Blender_Equipment, N10_Lot2_Blender_Architecture et N10_Lot3_Research.

## Vérification N6 production
Le poste Gold de N6 est déjà Blender : MAINT_POST dans m06-narrative-props et géométrie
écran-boîtier/écran-support dans n06-tail-compact.json (1 implantation chacune);
l'anneau lumineux et le faisceau dynamique restent runtime. Aucun correctif N6 ajouté.
