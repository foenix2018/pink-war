# N08 — Les Ordres de JANUS / lot 2 : portes et structures fixes

Astra 6.2 + Blender 4.3.2, version cumulative après lot1. Reprise des maillages exacts de la vraie scène du jeu autorisé : aucune source externe ajoutée. Les 164 gabarits géométriques par profil sont éditables dans Blender, avec sommets soudés et UV, couleur, normales, matériaux et transformations d'origine conservés. Les shaders/interfaces d'affichage restent ceux du jeu. Les modèles déjà importés depuis Blender sont préservés.

- 426 placements réels compact/full : 241 portes/accès, 75 plaques physiques, 39 sols, 28 gaines, 19 luminaires physiques, 13 éléments architecturaux (couronne JANUS incluse), 11 éléments salles de service.
- Compact : 57 133→40 128 sommets uniques (−29,8%), 44 601 triangles uniques avant/après, 108 199 triangles implantés avant/après.
- Full : 93 302→72 463 sommets uniques (−22,3%), 96 701 triangles uniques conservés, 189 265 triangles implantés conservés.
- Chargement effectif réel moteur 426/426 compact/full, zéro clé manquante. Les 388 obstacles/colliders, mobilier et interactions restent strictement identiques.
- 11 cadrages low : 4045 appels de dessin avant/après, 4 528 741 triangles avant/après, textures 136→136, géométries résidentes 872→658 (−24,5%). Les formes et les matériaux sont volontairement préservés sur cette passe de reprise Blender, aucune amélioration de FPS matériel revendiquée. Le profil full est également chargé et capturé, sans comparatif métrique high avant sur ce lot.
- Parcours normal réel WebGL Chromium : 23 étapes jusqu'à FIN, HUD visible 23/23, déplacement et pause, badge/sas/connexion/surveillance/copier archives/gardien/transmission/ascenseur inchangés, docs 7/7, zéro erreur JS. Progression accélérée via points de contrôle de QA existants.
- Le reste des objets utilitaires, structures anonymes et lots statiques est traité par passes séparées. Pas de test matériel iPhone/M2, pas de publication.
