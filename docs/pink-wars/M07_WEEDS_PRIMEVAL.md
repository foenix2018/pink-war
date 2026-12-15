# Niveau 7 · Sous-bois des Sources

La forêt des Sources adapte sept plantes de Max Liebscher, [WeedsJS · Primeval woodland](https://github.com/maxliebscher/WeedsJS#primeval-woodland), révision `42dbfab439c8a9b169c1d711e37a43a0fb0a4aca` sous licence MIT. La notice accompagne le modèle distribué dans `dist/assets/m07-weeds`.

La seconde passe retire la couche d'herbe uniforme. Le sol conserve son scan de feuilles et humus, avec des teintes de litière et de mousse disposées en plages irrégulières. Les gros végétaux sont distribués en 12 secteurs candidats de part et d'autre du niveau : fougères et osmondes dans les creux, prêles, pétasites et carex en rive. Ils sont complétés par du couvre-sol et des feuilles mortes en volumes légers. Les gros végétaux et les petites pousses sont regroupés par instances et écartés à distance; seules les plantes hautes proches sont animées. L'asset de sept espèces pèse environ 206 ko compressé et ne charge rien depuis un CDN.

Les placements suivent la hauteur du terrain, hors sentiers, bâtiments et secteurs submergés. Les arbres, le relief, les éléments interactifs et les collisions ne changent pas. Le générateur du décor historique conserve sa séquence d'aléa afin de ne pas déplacer les roches; la couche de pelouse n'est plus utilisée par le rendu.
