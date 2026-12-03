# M02 : Les Bas-Niveaux de Vesper

## Intervention
- Le marché garde son dallage historique avec des reprises en béton à granulats et un vrai caniveau en fonte. Au dispensaire, le revêtement sanitaire mat et son raccord se distinguent du carrelage existant. Les flaques du seuil et du parvis suivent des contours irréguliers.
- Le couloir, le local radio et le monte-charge ont des plaques de visite et un seuil antidérapant. Les trottoirs et le parvis reprennent un scan de pavés à échelle cohérente, indépendamment de l’enrobé de la rue.
- Le hall HELIX distingue l’allée de contrôle de ses dalles périphériques. Les trappes du coffre, les joints de dilatation et bandes de circulation du quai sont lisibles comme équipements, jamais comme déclencheurs. Nouvelles armoires radio/serveurs en plusieurs pièces : rails, ventilation, poignées et voyants.
- Le pas change entre enrobé, béton, plaques métal et support surélevé. Les 31 inserts des dix secteurs et la modélisation du mobilier laissent intacts les obstacles, les seuils de navigation et l’encombrement existants.
- Matériaux réemployés dans le dépôt : [Pavement 05](https://polyhaven.com/a/pavement_05), [Gravel Embedded Concrete](https://polyhaven.com/a/gravel_embedded_concrete), Concrete Floor, métal et carrelage du catalogue Ligne 9. Voir les licences dans `dist/assets/cc0`, `cc0-m17` et `ligne9`.

## Vérifications et limites
- Vérifications ciblées : 58/58, dont 3/3 pour les sols. Suite du niveau : 80 réussites sur 86, les six mêmes échecs que sur l’état précédent (77/83). Aucun nouvel échec. La simulation vérifie notamment les portes, la montée vers les passerelles, la vérification des documents, les points de contrôle et les deux choix de fin.
- Jeu réel, profil iPhone 14 Pro paysage émulé, WebGL : glissement à droite et saut tactile sans consommer de munition, pause et reprise, six étapes de marche du monte-charge au dispensaire via les collisions du jeu, reprise du local radio après reconnexion de la batterie, quatre bornes de rue, ouverture du coffre et déroulé jusqu’à la fin du convoi. L’assistant de QA sert à placer le joueur sur certaines bornes, à neutraliser les vagues et à avancer les temps de maintien ; il ne valide pas à lui seul un combat joué de bout en bout.
- Neuf cadrages WebGL vérifiés au ras du sol avant et après, au même emplacement et à la même orientation. Les dix matériaux gérés par le chargeur de la rue sont revenus de fichiers locaux ; aucun repli sur ces textures.
- Marché de l’enclave rendu en WebGPU logiciel (SwiftShader, scène isolée) : 248 appels de dessin et aucun plantage. Ce n’est ni le jeu intégral en WebGPU ni un essai d’iPhone.
- Les objets 3D optionnels déjà externes au lot restent dépendants de leur chargement ; les formes intégrées continuent à servir de repli quand le modèle distant manque.
- La validation Safari physique, Quest et le feu vert du contrôle de publication ne sont pas acquis. Ne pas promouvoir le site public à partir de cette seule revue.
