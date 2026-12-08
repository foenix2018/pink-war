# Niveau 1 · Caserne 07 · Cour d’exercice

Suite de `1666ac6`. La tour reste un décor non traversable : baies en retrait dans le béton, jambages, appuis, grille d’exercice, garde-corps et descente de zinc. La cuve de la cour conserve son emprise : virole et fonds bombés, colliers, berceaux sur massifs, évent, purge et volant. Le véhicule, les marquages et le passage de service sont inchangés.

Le kit Blender compressé pèse 25 677 octets. Il se charge une fois près de la cour ; les deux anciens objets restent visibles si le fichier ne répond pas. Le béton réutilise la texture présente dans le jeu. La lampe basse sur batterie réutilise le parc de lumières, sans activer de nouvelle carte d’ombres. Le contact au sol de la cuve suit ses deux massifs dans la carte existante, et l’option d’ombres est respectée.

Mesure en jeu, navigateur avec profil mobile Performance, WebGL logiciel, résolution fixe 698 × 322, caméras identiques (pas un test de FPS sur iPhone réel) :

| Mesure | Avant | Après |
| --- | ---: | ---: |
| Tour + cuve : géométrie des deux modèles | 2 062 triangles | 1 864 triangles |
| Tour + cuve : maillages visibles | 23 | 6 |
| Vue large, ombres activées : appels de rendu | 295 | 281 |
| Vue large, ombres activées : triangles de toute la scène | 880 546 | 887 830 |
| Vue rapprochée de la cuve, ombres activées : appels de rendu | 157 | 149 |

La baisse des maillages ne signifie pas une baisse du nombre total de triangles rendus : la vue d’ensemble en soumet 0,83 % de plus. Validation en jeu : passage à pied sans saut de la cour au couloir, blocage physique par la tour et la cuve inchangé, extinction des ombres de contact sur option, lumière de secours active au pied de la tour pendant la panne.

Source éditable : `blender -b -t 2 -P tools/build-m01-drill-yard.py -- /tmp/Caserne07-Cour.blend`.
Recette ciblée : `node --test tests/m01-blender-drill-yard.test.mjs`.
