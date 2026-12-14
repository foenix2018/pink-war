# Chapitre 17 / Vesper après la pluie

Les neuf scènes Blender d’origine conservent leurs matériaux, leurs collisions, leurs missions et la visibilité de leurs objectifs. Les nouveaux détails relient le passage de la ville à HELIX, sans remplacer le ciel ni les reflets d’eau déjà en place.

- Onze points distincts dans les neuf secteurs, à partir des façades et passages existants. Un tuyau de descente boulonné dans la façade, une grille articulée et une reprise de chaussée moulée sont des modèles Blender originaux chargés par lots.
- Le contact au sol est mesuré dans le maillage chargé de chaque secteur. Les grilles restent presque affleurantes. L’eau suit le pied du mur jusqu’à une grille située hors des emprises des obstacles. Pas de nouvel obstacle et pas de pancarte.
- Les façades en pierre, béton et enduit reçoivent une patine ancrée aux coordonnées de la rue, plus humide au pied des murs. Les pavés, vitrages, marquages et pancartes conservent leurs matériaux.
- Les reflets reprennent la lampe la plus proche quand il y en a une. Les petites gouttes sont bornées aux points d’écoulement proches du joueur, sans rideau de pluie et sans lumière dynamique supplémentaire. Dans l’abri et le relais, seuls les parvis sont mouillés. Les gouttes cessent quand la réduction du mouvement est activée.
- Même rendu pour l’entrée de campagne et son drone. Une erreur de téléchargement des pièces ne bloque pas la mission.

Régénération locale :
```sh
sh tools/pink-wars/build_m17_runoff.sh
node --test --test-concurrency=4 tests/m17-*.test.mjs
```
