# Chapitre 17 — Passe des neuf zones

Référence : planche « Le soulèvement des hommes » (Barrage des Épars → sortie vers HELIX). Cette passe conserve les neuf maquettes Blender et la mission existante. Les finitions sont des maillages Blender supplémentaires groupés par matière, pas des éclairages ou objets interactifs de substitution.

| Zone | Retouches |
|---|---|
| 1 · Barrage | Projecteurs à bras et câblage, coffrets des tours, grilles et raccords de chaussée. |
| 2 · Ateliers | Trumeaux, portes et impostes en retrait, câblage des coffrets et petits outils sur établi. |
| 3 · Place AEGIS | Projecteurs sur candélabres, menuiseries des façades et détails de drainage côté place. |
| 4 · Abri des civils | Lampes suspendues aux colonnes, allée centrale dégagée, pierres et seuils. |
| 5 · Relais | Coffrets, descentes et chemins de câble en partie haute, façade côté cour. |
| 6 · Fret | Peinture et boulons au vrai niveau du quai, drains et finitions du pourtour. |
| 7 · Carrefour ORDRE | Coffrets montés sur les poteaux, optiques des miradors, menuiseries et écoulements. |
| 8 · Résistance | Petites pièces de bronze et joints du mémorial, traces au sol, façades et accès dégagés. |
| 9 · Sortie HELIX | Projecteurs et coffrets fixés aux tours, guidage de chaussée, raccords de façades. |

Les finitions ne changent ni collisions, ni objectifs, ni sauvegardes. Le drone officiel charge les mêmes zones et propose les neuf cadrages ; le mode Créateur charge la géométrie à mesure que sa caméra circule. Le jeu limite les zones chargées hors inspection aérienne. Les contrôles automatisés vérifient les 21 stations, les routes principales et secondaires dans la physique et la taille réelle des modèles.

Régénération : `blender -b -t 2 -P art/m17/refinement.py`.
