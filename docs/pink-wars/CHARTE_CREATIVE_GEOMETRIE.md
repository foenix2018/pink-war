# PINK WARS — Charte créative obligatoire / géométrie et validation
Adoptée le 29 novembre 2026 à la demande du créateur. Applicable à toute la campagne (01–20), la Planque AEGIS, aux extensions, aux objets, aux personnages et aux variantes mobiles.
## Règle non négociable : aucun cube de substitution visible
- La silhouette doit être immédiatement reconnaissable sans texture. Un cube ou parallélépipède n'est acceptable que lorsque la forme réelle le justifie (dalle, panneau, caisse, etc.). Un chanfrein ou une texture ne suffit pas à transformer un bloc en objet complexe.
- Construire les volumes fonctionnels, ouvertures, courbes, joints, assemblages, fixations et épaisseurs à l'échelle. Chaque niveau doit avoir une architecture et une identité narrative propres.
- Les modèles Blender déjà détaillés sont conservés. Un échec de chargement ou un LOD mobile ne doit jamais afficher un cube à leur place : prévoir une géométrie de secours reconnaissable et proportionnée.
- Colliders invisibles simples autorisés; préserver navigation, interactions, objectifs, HUD, sauvegardes et performances. Ne pas confondre test d'encombrement et validation des collisions réelles.
## Avant/après obligatoire à chaque lot
- Montrer un comparatif de la version précédente et nouvelle, à caméra, échelle, éclairage et qualité comparables. Utiliser les véritables meshes / code du jeu, jamais une illustration générée.
- Conserver les références des deux commits, indiquer les niveaux, objets concernés et les dimensions. Pour un test de secours, nommer explicitement la condition d'échec simulée; ne pas le présenter comme la scène normale.
- Livrer une prévisualisation HTML interactive ou des captures réellement rendues. Distinguer test de géométrie, rendu navigateur, test de gameplay et performance mesurée.
- Validation explicite avant fusion en production, sauf instruction contraire explicite. Ne jamais déclarer l'ensemble des cubes corrigés sans revue visuelle exhaustive.
## Suivi
Le comparateur de modèles de secours V4 est disponible dans dist/comparateur-formes.html. Il présente les anciens volumes de repli de M06/M08 et leurs remplaçants issus de la bibliothèque réelle du jeu. Référence avant : 25f4b04f9c548bfde421dee4f7f18405b1bf6f80.
