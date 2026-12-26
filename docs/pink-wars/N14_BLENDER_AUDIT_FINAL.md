# Niveau 14 — La Tour de convergence : fabrication et contrôle Blender
Base cumulative N7–N13 : `54589c44c9903cbe4cae9087572ec241c845e8b4`. Aucun changement de récit, d'ennemis, de locomotion, de HUD, de collision ni de progression ; aucun changement N1/N2 et aucune publication. Les dix secteurs du niveau, onze plateformes (les deux paliers de l'ascenseur sont distincts) et leurs annexes techniques restent en place.

## Lot 1 — 32 équipements de cour et sas
Astra 6.2 + Blender 4.3.2, huit modèles maîtres éditables avec matériaux PBR originaux, atlas couleur / roughness-metalness / émission, géométrie des attaches et détails d'usage. Les 28 équipements des cours et quatre rideaux blindés fixes sont précisément replacés à leurs sites et échelle d'origine, tous leurs socles sont à y=0 local. Le réflecteur et tous autres accessoires rentrent dans les enveloppes d'origine, la sortie du coolant reste sous l'évent animé à sa position originale.
- Barrières sur socle, platines, lisses et témoins ; armoires extérieures à façades, charnières, poignées, joints et aérations.
- Cuves fictives avec viroles, brides, colliers, jauges, conduites, raccords et ancrages.
- Générateur et transformateur de décor distincts : carters nervurés, protections, supports, isolateurs, façades et écrans.
- Antenne technique à véritable forme courbe, épaisseur de réflecteur, mât, bras, attaches et câblage ; cage de manutention AEGIS ouverte avec deux caisses et contreventements.
- Rideaux blindés à lames et guides, sans transformation en passage (le vrai sas d'origine est conservé).
- 8 maillages géométriques en un matériau atlas partagé : 25 664 triangles uniques compact (102 656 placés contre 126 944 avant, -19,1 %), 63 864 uniques full (255 456 contre 145 152, profil détail). 8 draws contre le groupe natif original, compact 293 876 o gzip / full 698 771 o. Maîtres .blend séparés.

## Lot 2 — résidu physique et architecture
Les 14 sites de mobilier intérieur étaient déjà tous couverts par de véritables PWM Blender d'origine ; ne pas les recréer. Les familles authentiques suivantes sont conservées et vérifiées en mode Blender : sas, portes Administration/Recherche/Archives/Réseau, baies serveurs, pods, sièges, boîtiers d'affichage, ossature du labo, bancs, scanner, lecteur d'archives, badge, bureau de permanence, passage, supervision optique, poste PINK, radio et briefing AEGIS, fibre, calcul, instruments d'analyse et préparation, conservation, cinq annexes finales. Les contrôleurs et modèles de personnages restent inchangés.

Tous les visuels physiques résiduels identifiés sont reconstruits sous Blender à partir des maillages exacts capturés dans le moteur, avec matériaux/UV/normales et placements identiques. Les matrices et parents d'animation restent ceux du jeu. Les deux variantes détaillées conservent les formes, sans simplifier la silhouette.
| Famille | Compact | Full |
|---|---:|---:|
| Équipements/fixations | 398 | 409 |
| Panneaux/structures | 268 | 253 |
| Signalétique physique | 124 | 124 |
| Visuels aéronefs de patrouille fictifs | 96 | 96 |
| Boîtiers d'objectifs y compris secours | 42 | 42 |
| Vitrages de levage | 30 | 30 |
| Dalles et calepinage | 22 | 22 |
| Machine Convergence et anneaux | 14 | 14 |
| Enveloppes, toitures, abris | 11 | 11 |
| Cabine mobile du monte-charge | 10 | 10 |
| Faisceaux/blocs de câbles techniques | 8 | 8 |
| Rampes physiques | 7 | 7 |
| Coque et anneaux noyau | 6 | 6 |
| Ossature Tour | 5 | 5 |
| Plateformes porteuses | 4 | 4 |
| Visuels véhicule évacuation | 3 | 3 |
| Relief | 1 | 1 |
| **Total** | **1049** | **1045** |

182/181 templates uniques, zéro géométrie non-correspondante. Le partitionnement par secteur dépend de l'appareil : les 11 328/15 921 instances exactes de chaque template sont contrôlées indépendamment de la division de batch. Le vrai parcours desktop compact non partitionné charge 1 043/1 043 maillages, 11 328/11 328 instances ; la scène high non partitionnée charge 1 035/1 035 maillages, 15 921/15 921 instances. Comparatifs réalisés avec partitionnement actif : 1049/1049 et 1045/1045. Tous les parents et matrices sont conservés.
Les effets atmosphériques (ciel, brouillard/sprites, vapeur), ombres de contact calculées, voyants, écrans d'objectif, carte briefing et textures projetées, avatars/animations restent natifs ou modèles originaux. Aucun reste physique statique visible non-Blender identifié ; les anciens secours ne doivent réapparaître que si un nouveau fichier manque. Aucun actif externe nouveau. Les fichiers d'origine et textures déjà approuvées sont réutilisés ; fabrication originale Blender, licence externe non requise.

## Coûts mesurés par le vrai moteur
- Résidu : 294 386 (compact) et 429 418 (full) triangles placés identiques. Vertices uniques compact 75 593→60 944 (-19,4 %), full 117 080→95 539 (-18,4 %). Transport compact 2 546 772→995 129 o gzip, full 3 958 760→1 753 332 o gzip sans perte.
- 42 cadrages réellement identiques par profil, moteur WebGL de la vraie scène, 960×540. Compact 27 278→25 967 appels cumulés (-4,8 %) et 13 863 054→13 836 614 triangles (-0,19 %). 606→492 géométries résidentes (-18,8 %), 163→166 textures. Full 27 395→26 084 appels (-4,8 %), 18 061 338→20 580 634 triangles (+13,9 %), 605→494 géométries (-18,3 %), 171→174 textures. Les détails supplémentaires full expliquent le poids : profil compact garde neutralité triangle, plus faible nombre d'appels et moins de géométries. Aucun chiffre FPS matériel extrapolé.

## Contrôles réels
- Les 823 collisions, 14 meubles, 98 murs du plan ajouté (138 murs globaux audités), 4 abris, 22 interactions, 11 zones/plateformes, 32 sites sont exactement identiques avant/après dans les deux profils.
- L'audit d'origine déclarait des meubles « vides » car il cherchait les anciens assemblages instanciés, alors que tous les PWM de remplacement étaient présents. Nouveau contrôle N14 isolé : 138/138 murs + 14/14 meubles, triangles réels dans leurs colliders de remplacement (499 à 6972 en compact, 499 à 11956 en full), sans modifier une seule collision.
- Entrée réelle niveau 14 WebGL (pas uniquement inspection artistique) : marche W de z=107 à z=106,69, pause/reprise, 22 objectifs achevés via hooks QA du jeu pour raccourcir les rencontres. HUD visible sur les 37 états ; étage 68 atteint, transmission et évacuation terminées, écran final « La Tour de convergence », zéro erreur JavaScript. Le test ne remplace pas une partie complète avec combats manuels à la difficulté normale.
- Animation distincte exécutée dans le moteur avec les assets Blender chargés : cabine 44→67,36→44,62 m avec dix maillages conservés ; machine état idle→linked→perturbed avec 14 maillages ; six aéronefs cosmétiques se déplacent et gardent les rotors. Pas de modification de ciblage ou de commande. 
- Repli réseau forcé en bloquant à la fois le kit extérieur et un fragment résiduel, anciens 88 batches extérieurs visibles, audit architecture réel réussi, aucune substitution partielle, zéro erreur JS.
- Mobile simulé 844×390 paysage, une entrée tactile, HUD actif, santé 100 et munitions 8, profil compact réellement chargé (11 328/11 328 instances), zéro erreur JavaScript. Le premier screenshot logiciel a dépassé son délai ; capture CDP mobile ensuite réussie et résultat HUD gardé en JSON. Aucun iPhone, MacBook M2 ou Quest physique disponible.

Aucune publication. Les captures WebGL montrent volontairement l'éclairage crépusculaire réel d'origine; les huit rendus studio Blender séparés donnent en plus la lecture des formes et matériaux lorsqu'ils sont éclairés. Archives incluent les maîtres, scripts, exports et preuves JSON.
