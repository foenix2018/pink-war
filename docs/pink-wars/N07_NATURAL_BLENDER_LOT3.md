# N07 — Mémoires locales / lot 3 : environnement naturel et annexes physiques

Astra 6.2 + Blender 4.3.2, sources géométriques et matériaux du jeu autorisé, aucun nouvel asset externe. Terrain 140×140/220×220, berges et sol extérieur, sentiers, vestiges, roche et grotte, galerie technique, baies restantes, végétation au sol et arbres LOD. Masters éditables, géométrie soudée sans altérer silhouette ni topologie utile, UV, normales, couleurs de sommet, matrices et matériaux d’origine restaurés sur les objets source. Les instances et transitions LOD/vent continuent d'être pilotées par le moteur.

- Compact : 98 gabarits, 260 placements, 126 503 → 109 231 sommets (−13,7%), 134 700 triangles uniques avant/après, 361 414 triangles implantés avant/après.
- Full : 100 gabarits, 304 placements, 179 327 → 162 525 sommets (−9,4%), 224 316 triangles uniques avant/après ; 618 272 triangles implantés avant/après.
- Chargement effectif réel moteur low/high : 260/260 et 304/304, zéro clé manquante. Les 737 obstacles, meubles et interactions sont inchangés.
- Comparaison réelle WebGL low 9 cadrages : 1408 appels avant/après, triangles 2 620 976→2 622 464 (+0,057 %), textures 113→113, géométries résidentes 396→407 (à expliquer par la séparation de gabarits et ressources chargées; pas de gain revendiqué pour cette métrique). High vérifié en rendu et chargement; renderer.info remontait seulement la passe finale et n'est pas comparable.
- Les trois anciens gabarits fougère/rocher à compteur zéro, quelques façades lumineuses physiques, et la découpe supérieure de la falaise de la grotte demeurent à traiter séparément (lot4). Effets animés, destructions, sondes mobiles et HUD ne sont pas assimilés au mobilier statique.
- Pas de test matériel iPhone/M2, pas de publication.
