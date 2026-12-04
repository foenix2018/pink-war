# Pink Wars : passe maillages et regroupements

Branche de remise GitHub uniquement. Les scènes, les collisions, les commandes, les cibles et les objectifs n'ont pas changé de place.

| Périmètre | Modification |
| --- | --- |
| M01–M06 et M08–M11 | Kit néon commun : tubes ouverts et deux demi-sphères orientées. Suppression des bouchons internes et des moitiés de sphères enfouies sans changer le nombre de pans de la surface extérieure. Coques, douilles, couleurs, halo et animations identiques. |
| M07 | Les petites branches cylindriques du sous-bois prennent cinq pans au lieu de six en profil léger. Troncs et profil normal inchangés. |
| M12–M20 | Les cylindres répétitifs déjà instanciés par matériau et par secteur prennent dix pans au lieu de douze en profil compact, soit huit triangles de moins par instance. Profil non compact et objets cinématiques dédiés inchangés. |
| Planque | Biseaux visuels allégés sur les vantaux, cadres, joints et poignées du profil léger. Animation, positions, matrices, commandes et collisions restent distinctes de la topologie. |
| Stand | Kit néon commun et regroupement des seules pièces fixes sélectionnées par matériau et travée de 28 m. Les 72 pièces deviennent 10 groupes. Cibles, consoles, vitres, armurerie, tablettes et collision restent séparées. |

Le test `tests/performance-maillages.test.mjs` vérifie les chemins de chargement des 20 missions, les deux géométries de luminaire, la conservation de la géométrie fusionnée et l'exclusion des commandes. Il ne remplace pas un parcours manuel complet.

Mesures sur une caméra fixe, WebGL logiciel, viewport iPhone émulé. Elles ne sont ni des FPS ni des mesures sur matériel Apple :

- Planque : 727 822 → 614 158 triangles soumis, dont 174 976 → 61 312 pour les portes. Nombre d'appels inchangé sur cette vue.
- Stand : 260 334 → 216 078 triangles soumis et 424 → 370 soumissions instrumentées (incluant les appels à zéro triangle). Le nombre de groupes visibles dépend de la caméra.
- Cas test d'un luminaire isolé : 278 → 182 triangles en profil léger, huit appels identiques. Le comparatif 852 × 393 ne diffère que de 18 pixels, aux extrémités, sous cet angle. Les scènes et qualités doivent aussi être inspectées sur appareils physiques.

Suite : comparer les différents points de vue iPhone et Mac, suivre les scènes les plus lourdes, puis découper les gros lots Blender de la planque par étage ou salle après vérification de la visibilité. Le rendu secondaire des fenêtres et les ombres dynamiques du stand relèvent d'une passe distincte.
