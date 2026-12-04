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
## Un niveau à la fois, de bout en bout
Instruction d’Antony du 2 décembre 2026. Finir et vérifier le niveau en cours avant de passer au suivant, même si plusieurs comparatifs intermédiaires ont déjà été livrés.
- Parcourir chaque secteur jouable, de l’arrivée à la sortie. Vérifier la lisibilité et la fonction des décors, les proportions, les matériaux, les éclairages, les collisions, les interactions, la navigation, la progression, les sauvegardes et la cohérence sonore.
- Privilégier la modélisation intégrée au moteur et validée en WebGPU. Employer Blender pour les formes complexes, les ensembles difficiles à réaliser en géométrie native et les éléments qui exigent un modèle éditable. Garder la compatibilité basse qualité là où elle est nécessaire.
- Conserver les comparatifs issus du moteur et noter ce qui a réellement été vérifié en WebGPU, en WebGL et sur des appareils physiques. Un lot réussi n’est pas un niveau fini. Signaler à Antony la fin du niveau après revue complète ; si un contrôle important manque, le signaler comme restant, pas comme réussi.
## Suivi
Le comparateur de modèles de secours V4 est disponible dans dist/comparateur-formes.html. Il présente les anciens volumes de repli de M06/M08 et leurs remplaçants issus de la bibliothèque réelle du jeu. Référence avant : 25f4b04f9c548bfde421dee4f7f18405b1bf6f80.

## Revêtements de sol à vérifier pour chaque niveau
Instruction d’Antony du 2 décembre 2026, applicable aux niveaux 01–20. Associer chaque sol à son usage, à sa construction et à son exposition : chaussée, dalle intérieure, passerelle, terrain naturel ou aire technique. Employer des textures réalistes à échelle métrique, avec albédo, rugosité et relief provenant du même matériau quand disponibles. Éviter la répétition visible, les raccords incohérents et les brillances uniformes. Garder les sols, obstacles et marquages réels distincts, préserver la physique et produire des avant/après du moteur. Sur qualité basse, préserver la lecture des matériaux sans imposer toutes les cartes haute définition. Intégrer la revue de chaque sol à la validation complète du niveau, sans déclarer les autres niveaux traités par propagation.

### Signalétique : orientation et support, à chaque passe
- Se placer sur le trajet d’arrivée du joueur. La face imprimée doit lui faire face ; contrôler aussi l’approche inverse si les deux sens sont jouables. Une flèche est cohérente dans le repère du lecteur, pas seulement sur le plan.
- Mesurer la plaque complète avec son cadre et ses attaches. Elle reste dans la face pleine qui la porte, sans empiéter sur le bord du mur, le vantail, une fenêtre ou une grille. Pour une plaque sur poteau, montrer et vérifier la fixation dimensionnée.
- Si l’une de ces vérifications échoue en jeu, corriger la pose avant de livrer. Une capture de face et une vue d’approche valent mieux qu’une validation depuis la seule caméra libre.

### Abris extérieurs : architecture permanente
- Sur toute la campagne et dans les modes hors-campagne, ne pas utiliser de tente ou de toile comme bâtiment extérieur. Construire un local adapté à son usage : structure porteuse, ancrage, toiture rigide, accès et mobilier. Dériver les collisions des murs et ouvertures visibles.
- Les fanions, vêtements et textiles de mobilier ne sont pas concernés. Une marquise de façade rigide, un kiosque et une galerie permanente restent possibles quand ils répondent à un usage clair.
