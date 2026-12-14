# Niveau 17 — Portes de la rue des ateliers

Les trois anciennes arcatures de pierre masquaient des ouvertures rectangulaires
générées indépendamment. Les générateurs partagent maintenant l'axe, la portée
et la courbe. Tableaux en pierre, linteaux intégrés, impostes vitrées et
vantaux sur paumelles se placent dans de vraies baies en retrait ; il s'agit
de devantures fermées, pas de raccourcis ni de nouvelles interactions.

Les seuls changements autour des baies : fixations de marquise relevées quand
elles heurtaient la pierre, trois établis replacés latéralement et le râtelier
repoussé hors du seuil, ainsi que deux servantes à roulettes et une bobine. Les anciennes lumières, les autres collisions, la
géométrie des étages, les raccords et les objectifs n'ont pas changé.

Régénérer le modèle et ses métadonnées ensemble :
`blender -b --threads 2 --python-exit-code 1 -P art/m17/build.py -- 2 /tmp/atelier-portes`.
