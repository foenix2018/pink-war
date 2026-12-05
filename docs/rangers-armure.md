# Rangers des personnages en armure (5 décembre 2026)

Demande : « Corrige les rangers et les semelles des chaussures des personnages en armure. Ils sont mal faits. »

- **Avant** : l'armure de GHJU et LYLU posait sur le pied de la sous-combinaison une coque à facettes (semelle hexagonale
  extrudée, tige en blocs, plaques collées) ; la semelle de la sous-combinaison dépassait sous la botte.
- **Nouvelles rangers** (`dist/hero-ranger-boots.js`, construites une fois et partagées par les deux héros, gauche = miroir
  exact de la droite) :
  - semelle de caoutchouc noir à pointe relevée, rainure latérale, crampons en chevrons à l'avant et talon en fer à cheval,
    cambrure lisse, crampons usés à la pointe ; trépointe nervurée et cousue entre semelle et tige ;
  - tige en cuir montant au col rembourré (≈ 19 cm), languette à soufflet, quatre œillets et trois crochets par côté,
    lacets croisés avec nœud, tirant arrière en sangle ;
  - un protège-cheville d'armure côté extérieur, dans la finition de la tenue portée, avec son liseré lumineux.
- **Une seule matière pour la botte** (un seul lot de rendu par héros) : un atlas 512² peint à partir de la géométrie de la
  botte porte les pièces de cuir cousues (bout dur, quartiers, contrefort, renfort arrière, garnitures d'œillets) avec
  leurs bords et leurs doubles coutures, les plis de flexion, le grain du cuir, la poussière près de la semelle, le
  caoutchouc, les lacets et les crochets en acier bruni (couleur + rugosité/métal/relief).
- **Pied de la sous-combinaison** : ses triangles (os du pied et des orteils) sont masqués dans la botte ; la jambe reste.
- **Appui au sol** : les points de contact du pied sont ceux des rangers (contour des crampons, bords de semelle et de
  trépointe, bout, col). Les crampons sont sur l'ancien plan d'appui : pied à plat, le héros est à la même hauteur ;
  pied incliné, les bords arrondis remplacent les coins de l'ancienne coque.
- **Budget** : 3 346 triangles par botte ; l'armure complète reste à 20 lots et moins de 50 000 triangles par héros
  (`tests/366`).
- **Mannequins de la planque** (`assets/hideout/outfit-{ghju,lylu}-{1..5}`) : seules les bottes sont remplacées, sans recalcul
  du reste (un recalcul complet changerait d'autres pièces, hors de la demande). Les 1 608 triangles des anciennes bottes
  et du pied masqué sont retrouvés dans chaque capture et retirés ; les rangers (6 692 triangles avec les protège-cheville)
  sont ajoutées avec leur matière. Comme au calcul des présentoirs, le mannequin est recalé sur son socle par sa boîte
  englobante : 14 mm plus bas et 7 mm vers l'avant (15 mm et 7 mm pour LYLU), translation uniforme mesurée. +5 084 triangles
  par capture ; l'ordre croissant des stades est conservé.

Tests : `tests/438-rangers-armure.test.mjs` (pièces, plan d'appui, semelle, atlas, masquage du pied),
`tests/3892-hideout-showcase.test.mjs` (captures), `tests/366` (budget). Rendus contrôlés dans Chromium sans tête
(SwiftShader) : GHJU et LYLU stades 1, 3 et 6, profil, trois-quarts, dessous ; mannequins de la planque avant/après.
**Aucun essai sur iPhone, Dell ou Quest réels.**
