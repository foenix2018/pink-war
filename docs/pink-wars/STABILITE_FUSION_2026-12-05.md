# Pink Wars : stabilité des décors fixes

Revue du prologue, des niveaux 1 à 20, de la planque et du stand. Les éléments animés ou interactifs (portes, terminaux, cibles, acteurs, ombres dynamiques) et les volumes de collision ne font pas partie des lots fusionnés. Les textures et les pièces de mobilier ne sont pas simplifiées visuellement.

Les buffers de mobilier fixe réutilisent les sommets identiques **à attributs complets identiques** : position, normale, UV et couleur. Le nombre de triangles et leur ordre ne changent pas. Le mobilier N14–N20 est en plus fusionné seulement à l’intérieur d’une même zone et d’un même étage, avec séparation des pièces éclairées. Le regroupement est opportuniste : on ne fusionne pas deux bâtiments distants pour améliorer un compteur.

Les buffers effectivement compactés dans les scènes d’essai de mobilier représentent **24.79 → 14.25 Mo (−43 %)** au total, hors textures et index déjà optimisés. Ce n’est ni la mémoire totale du jeu ni une mesure de FPS.

| Zone | Buffers fixes compactés | Octets avant → après | Lots du mobilier avant → après, si mesurés |
|---|---:|---:|---:|
| Prologue | 24 | 776 448 → 438 096 | — |
| N01 | 32 | 717 696 → 250 808 | — |
| N02 | 58 | 1 166 976 → 421 032 | — |
| N03 | 25 | 606 720 → 214 688 | — |
| N04 | 55 | 372 096 → 305 496 | — |
| N05 | 97 | 715 008 → 579 440 | — |
| N06 | 17 | 1 683 264 → 961 352 | — |
| N07 | 11 | 335 280 → 169 240 | — |
| N08 | 12 | 599 808 → 343 712 | — |
| N09 | 14 | 1 104 576 → 470 232 | — |
| N10 | 9 | 416 064 → 240 672 | — |
| N11 | 10 | 520 984 → 392 592 | — |
| N12 | 13 | 483 648 → 300 768 | — |
| N13 | 23 | 1 346 928 → 811 600 | — |
| N14 | 21 | 1 176 912 → 752 392 | 22 → 21 |
| N15 | 41 | 3 891 360 → 2 385 944 | 67 → 41 |
| N16 | 27 | 1 906 080 → 1 178 632 | 33 → 27 |
| N17 | 22 | 1 005 840 → 600 472 | 22 → 22 |
| N18 | 24 | 1 485 792 → 885 320 | 24 → 24 |
| N19 | 32 | 1 725 504 → 1 082 424 | 32 → 32 |
| N20 | 23 | 1 068 672 → 656 920 | 23 → 23 |
| Planque | 49 | 1 683 792 → 809 708 | — |

**Stand, rendu WebGL identique à caméra fixe** : 286 → 284 appels de dessin. Les 136 142 triangles soumis et les 87 volumes de collision restent identiques. Le bouton du stand démarre le même exercice, avec 1 cible touchée et 160 points dans les deux versions.

Validation : 96 tests ciblés incluant conservation exacte des attributs, matrice des niveaux et mobilier, accès, planque, ombres et matériaux. Essais de fluidité, chauffe et mémoire sur iPhone 14 Pro, MacBook M2 et Quest 3 encore à faire.
