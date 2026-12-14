# Niveau 7 — Forêt des Sources : clairières et arbres ProcThreeTree

Référence et source des meshes de proximité : [ProcThreeTree de SamG-Coder](https://github.com/SamG-Coder/ProcThreeTree), commit `621cec1bae31a1019d4b7c4ce9482cd0019d2f0e`, sous licence MIT (copie jointe aux ressources). Sapin pectiné et hêtre européen : branches, écorce, silhouettes et atlas de découpe des aiguilles/feuilles. Les textures et deux niveaux de détail sont précalculés. Aucun générateur tiers ni requête réseau vers le dépôt n'est exécuté en jeu ; les versants lointains restent des maillages spatiaux légers.

Le semis d'origine reste identique avant sélection : 1 300 sur 2 600 arbres sur la carte, 840 sur 1 680 sur les versants (380 sur 760 en qualité basse). Le classement favorise les bosquets denses en retrait des chemins et des berges ; il n'introduit aucun nouvel emplacement et ne modifie ni sol, ni rochers, ni petites plantes. Les collisions des troncs utilisent exactement les mêmes arbres retenus. Le moulin, la cascade, le centre et l'itinéraire des objectifs ne bougent pas.

Reconstruction hors jeu : installer les dépendances de ProcThreeTree et `sharp`, puis exécuter `PROCTREE_DIR=/chemin/ProcThreeTree node art/m07/bake-proctree.mjs` à la racine de Pink Wars. Vérifications : `node --test tests/m07-*.test.mjs`.

## Dégagements et fluidité (v2)
Les empreintes au sol des trois niveaux de détail sont mesurées autour du tronc. À partir du même semis, la sélection écarte les houppiers qui débordent sur le chemin, la route, le centre, le moulin, la cour ou les abords des aqueducs, puis complète les 1 300 places retenues sans déplacer le décor. Les collisions repartent de cette sélection.

Une grille écarte les cellules éloignées avant de tester les plantes une par une. Les lots d'instances n'envoient que la portion visible de leurs tampons. Les arbres utilisent des seuils différents à l'approche et à l'éloignement, légèrement décalés entre arbres voisins. En qualité basse, la proximité et le premier niveau intermédiaire partagent un seul lot. Les atlas sont prêts avant le lancement de la scène. Les versions campagne et exploration utilisent la même visibilité.

Mesure de contrôle sous Chromium/WebGL logiciel : 78 échantillons de la mise à jour CPU de la végétation, même parcours de caméra (pas une mesure d'images par seconde sur iPhone). Tests : `node --test tests/m07-*.test.mjs`.
