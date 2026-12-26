# Pink Wars · N06 Le Cœur d'Acier — Lot 1 : objets de fonderie

Base cumulative `c7e3c7c3a1b57e2a9c6bed2113591cd1b8f7a9fa`. Modélisation réelle Astra 6.2 + Blender 4.3.2, 11 gabarits / 60 placements mesurés. Conserve les vrais kits d'origine : logistique, parc à ferraille, entrée coulée, Varenne, pont et cabine Kim, racks et convoyeur, cœur N-08, poches et laitier, grues. Tous ces actifs ont effectivement chargé pendant l'audit, hors décors de repli.

- Moules de coulée creux : 2 triples + 4 unitaires, cavités, brides et semelles; 2 ensembles existants conservés.
- 2 palettes de caisses de transport : appuis, poignées, sangles, trappes.
- 1 armoire longue + 4 rangées : charnières, bandes d'identité, ventilation, raccordement.
- 10 pupitres de service, 14 baies N-08 : module extractible, écran de diagnostic, voyants, gaines ancrées, signature rouge/cyan préservée.
- 20 palettes de quatre vrais fûts CC0, sans toucher les fûts du parc Blender original.
- 3 postes de travail : commande de sécurité, établi de mesure, expédition AEGIS; étau et clé à tuyau CC0. L'étau repose sur le plateau, son levier pend devant le chant comme prévu; clé à plat.
- Aucune édition de collision, mission, HUD, ennemis, mécanismes, N1/N2, ni publication. Les boîtes de collision du décor et les plans sont identiques dans les deux audits.

## Licence

Models [barrel_03](https://polyhaven.com/a/barrel_03) Serhii Khromov ; [bench_vice_01](https://polyhaven.com/a/bench_vice_01) Antanas Kep + Yann Kervran ; [pipe_wrench](https://polyhaven.com/a/pipe_wrench) source originale CC0 déjà contrôlée lot N5. [Licence Poly Haven CC0](https://polyhaven.com/en/license). 15 empreintes MD5 des fichiers officiels 1K vérifiées. Sources et auteurs exacts dans `n06-foundry-equipment-provenance.json`. Autres maillages, atlas de panneaux, micro-normales = création originale de projet.

## Optimisation

GLB standard 34,927 triangles uniques ; compact 19,708 triangles, 2,3 Mo, empreinte d'enveloppe max 3.13 mm. Instances par secteur spatial/culling prudent : en compact uniquement les salles concernées et adjacentes joueur/caméra; aucune baisse visible due au culling et positions inconnues restent visibles. 121 lots d'instances, 60 volumes à leurs emplacements exacts. KHR_materials_unlit corrige l'affichage des voyants de couleur issus du vrai mesh Blender sans altération de géométrie. Fallback d'origine conservé si kit indisponible.

Vrai moteur WebGL compact, Chromium/SwiftShader cloud. 20 cadrages identiques. Les textures et mises à jour HF de la branche cumulative sont conservées dans la livraison ; tests effectués avec la version main accessible du jeu et cumul visual d'objets. Les anciens GLB originaux téléchargés et vérifiés. Géométries résidentes : 1057→1077 ; textures 111→122. Ce n'est pas une mesure FPS physique sur iPhone/M2/Quest.

| Zone | Appels de rendu | Triangles du rendu | Variation |
|---|---:|---:|---:|
| Voie ferrée · environnement préservé | 347 → 357 | 410,704 → 414,782 | +0.99% |
| Parc à ferraille · Blender original préservé | 328 → 302 | 643,226 → 592,306 | -7.92% |
| Presse · Blender original préservé | 206 → 201 | 397,733 → 373,245 | -6.16% |
| Moules ouverts de fonderie | 579 → 620 | 682,381 → 699,728 | +2.54% |
| Four et coulée · préservés | 398 → 403 | 651,575 → 639,445 | -1.86% |
| Armoire de la halle | 238 → 228 | 496,846 → 469,949 | -5.41% |
| Chaîne et machines originales | 389 → 392 | 501,751 → 488,251 | -2.69% |
| Pont roulant / Kim · préservés | 419 → 400 | 642,359 → 596,612 | -7.12% |
| Cœur N-08 · environnement | 197 → 198 | 513,961 → 500,671 | -2.59% |
| Moule de réserve / couverture | 155 → 144 | 410,651 → 378,440 | -7.84% |
| Palettes de matériel | 226 → 224 | 451,537 → 429,944 | -4.78% |
| Matériel de chargement | 121 → 111 | 314,731 → 281,666 | -10.51% |
| Pupitre de service | 363 → 385 | 605,777 → 609,101 | +0.55% |
| Armoires de distribution | 833 → 852 | 761,527 → 749,152 | -1.63% |
| Baie de coordination N-08 | 133 → 121 | 406,829 → 373,748 | -8.13% |
| Fûts métalliques CC0 | 798 → 797 | 834,362 → 809,560 | -2.97% |
| Voie ferrée et barrières | 846 → 847 | 843,910 → 819,268 | -2.92% |
| Poste de commande de sécurité | 333 → 339 | 600,489 → 594,518 | -0.99% |
| Établi de mesure et étau CC0 | 444 → 431 | 642,359 → 601,584 | -6.35% |
| Poste d’expédition AEGIS | 202 → 198 | 442,691 → 413,775 | -6.53% |

## QA du parcours

Démarrage normal de campagne, mouvement, pause, HUD (santé, bouclier, munitions) vérifié à chacune des 21 étapes automatisées via les raccourcis debug autorisés du jeu : parc, clé, grille 30s, halle, Varenne à 4,5m, 3 disjoncteurs 16/16/22s et chaîne stoppée, Kim à 6m, boss N-08 (debug clear, non combat réel), lecture journal, NOX, évacuation 40s, fin. Pas d'erreur JavaScript de page. Les collisions comparées sont rigoureusement identiques. Aucune promesse de FPS sur appareil physique.

Rebuild : `python make-textures.py` ; `blender -b --python build.py` ; `blender -b --python compact.py` ; `python fix-lit.py`. Le .blend comprend les sources et matériaux éditables, cartes empaquetées, mais la vue studio est un rendu de comparaison, pas le fichier de campagne.
