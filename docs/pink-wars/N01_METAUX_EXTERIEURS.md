# Niveau 1 · métaux extérieurs usés

Finition PBR commune pour les surfaces métalliques exposées : peinture atténuée, petites marques, zones oxydées qui diffusent davantage la lumière. Une seule série de trois textures générées en mémoire réutilisée par profil bas/normal, aucun actif à télécharger et aucun triangle nouveau.

Les pièces extérieures sont sélectionnées dans la géométrie à partir de leur position et des assemblages connus : cour et desserte AEGIS, quartier des secours, devanture et rue ouest, viaduc, aller vers A3, parvis des Archives et ossature extérieure de la serre. Les triangles abrités restent sur leur matériau d’origine. Les portes conservent leurs objets et animations. Sont exclus : maison médicale, mobilier et terminaux intérieurs, verre, éclairages, sols et parois non métalliques.

Le pire cas mesuré en géométrie statique est sept groupes ajoutés dans le fichier de la caserne, puis deux à la boutique, un à la terrasse A3, un aux Archives et trois à la serre. Les textures ne modifient pas les collisions et ne déclenchent pas de calcul par image.
