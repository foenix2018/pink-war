# LYLU civil V6

`lylu-civil-v6.glb` est une adaptation pour Pink Wars générée avec Ara 3D Gen 0.22.0 et le pack `ara3d-data-6c7a972d46ba.zip`. Le maillage, la hiérarchie du squelette et les textures MakeHuman sont distribués sous CC0. L’export utilise le profil `tools/blender/lylu-civil-v6.ara.json`, le niveau de détail `low` et l’option `--no-animations`. Les animations du jeu sont appliquées à l’exécution.

Le GLB reprend le modèle MakeHuman présenté pour LYLU, avec la texture d’iris marron sélectionnée dans le profil. Le devant du t-shirt est aplati au niveau du torse dans la pose de référence. Pour reproduire cette correction après un export Ara dans un dossier de travail, utiliser `python3 tools/fit-lylu-civil-shirt.py <export Ara> dist/assets/heroes/lylu-civil-v6.glb`.

- [Licence des données Ara 3D Gen](https://github.com/olatunde85/3d-gen/blob/main/scripts/ASSETS_LICENSE.txt)
- [Politique de licence MakeHuman](https://static.makehumancommunity.org/about/license.html)
- [CC0 1.0 universel](https://creativecommons.org/publicdomain/zero/1.0/)
