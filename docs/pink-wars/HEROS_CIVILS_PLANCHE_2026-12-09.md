# GHJU et LYLU d'après les planches du créateur — 9 décembre 2026

Demande : « Fais en sorte que les personnages GHJU et LYLU ressemblent à ça », avec trois planches (GHJU « Tenue 0 · Planque », GHJU tenues de combat 01 à 06, LYLU civil AEGIS), puis « perfection sur la modélisation » et « utilise Blender ».

## Ce qui a changé

### GHJU civile — `ghju-civil-v4.glb` (remplace la V3 dans la planque)
Modélisée dans Blender par `tools/blender/ghju_civil_v4.py`, à partir de la V3 (corps, visage, squelette et 34 morphes conservés) :
- veste de survêtement noire ouverte, col montant, doubles bandes roses sur les manches et passepoils roses, poignets et bas côtelés, logo « PW » rose sur la poitrine gauche ;
- t-shirt blanc à **col rond plongeant devant** (la peau du cou est prolongée de 4 cm sous l'encolure : la V3 s'arrêtait sous un col roulé). Le bord bas d'origine, dentelé et coupé par les coutures de texture, est d'abord recoupé net à 1,348 m ; le prolongement est recalé horizontalement sur le corps, ses UV descendent dans l'île du corps de la texture MakeHuman, et il prend les poids du t-shirt qui le borde. Sans cela, la peau était doublée sur 1 à 2 mm (rectangles qui scintillent) et perçait le col en dents de scie. Le t-shirt est en simple face (il n'est visible que par l'ouverture de la veste) : l'intérieur blanc de son dos n'apparaît plus derrière le cou quand la tête tourne ;
- jogging cargo noir, bandes roses sur les côtés, poches à rabat passepoilées, cordon de serrage, « PW » blanc sur la cuisse gauche, chevilles côtelées ;
- baskets blanches à accents roses (reprises de LYLU V6), montre noire au poignet gauche ;
- cheveux blonds tirés en arrière.

Les vêtements sont simulés comme du tissu (Blender), plaqués sans traverser le corps ni la couche du dessous, puis les poids de peau sont repris du corps et lissés. `tools/glb_share_vertices.py` regroupe ensuite les sommets dans un seul tampon (format attendu par `lylu-civil-fit.js`). Jeu : 90 811 triangles, 24 appels de dessin (sous les plafonds de 230 000 / 30).

Col montant de la veste (reconstruit le 9 décembre 2026, demande « Oui » à la reconstruction du col) : la simulation de tissu laissait le col en pièces irrégulières (coins froissés, couture dentelée dans le dos). `rebuild_collar` retire le col simulé (faces à moins de 13 cm de l'axe du cou, au-dessus de la base) et le refait par paramètres autour du cou : ouverture devant reprise de la veste (environ ±37°), hauteur 2,6 cm devant à 4 cm dans le dos, rayon calé sur la veste à la base et sur le cou en haut (au moins 9 mm d'écart), lissé, bord replié de 4 mm, face intérieure et bouts fermés. Encolure du t-shirt (`rebuild_tee_neck`) : la bande de col simulée n'apparaissait qu'en dents de scie entre le cou et le col, et sans elle on voyait l'intérieur sombre de la veste. Le haut du t-shirt est retiré et remplacé par un col rond côtelé continu, serré sur le cou (1,5 mm), à 1,305 m devant et plus haut sur les côtés ; sa base rentre sous le t-shirt devant et descend juste sous la base du col de la veste ailleurs. Elle est posée après la coupe du t-shirt caché derrière les revers (sinon ses côtés étaient retirés avec le reste et laissaient des fentes sombres près des revers).

### LYLU civil — `lylu-civil-v7.glb` (remplace la V6)
`tools/blender/lylu_civil_v7.py` : jogging cargo anthracite fuselé à chevilles côtelées et poches à rabat (simulation de tissu), t-shirt gris chiné, sangles retirées, cheveux décoiffés plus longs sur le dessus ; baskets blanches et bleues conservées. 45 638 triangles, 17 appels de dessin.

### Tenues de combat (`shadow-unit-game.js`, `hero-outfit-stages.js`, `shadow-helmet.js`)
- La cape et le tabard ne s'affichent plus qu'à la tenue 6 (Ultimate Carbon), comme sur la planche ; les tenues 1 à 5 n'en ont pas.
- Tenue 1 (tissu technique) : casque noir, plaques gris clair. Le casque a déjà ses propres matières (aucun appel de dessin ajouté) ; elles sont repérées par `userData.helmetShell`.

### Armures des tenues 1 à 5 remodélisées (demande : « Un a 5 », 10 décembre 2026)
Avant : les tenues 1 à 5 partageaient la même armure « Shadow » (coques en boîtes, simplement recolorées d'une tenue à l'autre), sans rapport avec la planche.

Maintenant chaque tenue a ses propres plaques, modélisées dans Blender par `tools/blender/combat_outfits.py` :
- **Méthode** : chaque plaque est découpée sur la combinaison réelle du jeu (`tools/blender/ref/ghju_suit_bind.obj.gz`, relevée dans le jeu en pose de liaison). Son contour est dessiné dans une carte de la surface autour de l'os porteur, triangulé, puis projeté sur la combinaison par des rayons partant de l'axe de l'os. Les rayons ne voient que la partie du corps portée par cet os (le tronc ne « voit » pas les bras, la cuisse ne voit pas l'autre jambe). La plaque est bombée vers son centre, épaissie vers l'extérieur et ses arêtes sont adoucies ; les liserés sont posés sur sa surface.
- **01 Tissu technique** : plaques gris clair sur le haut du buste avec bande noire au sternum et logo, plaques d'omoplates, avant-bras, genouillères et grèves, liserés des flancs et sous le buste.
- **02 Céramique** : buste et col, flancs, abdominaux segmentés, côtes, bas du dos, épaulettes et bras, coquille, cuisses et fessiers, genoux, tibias, mollets et chevilles (grain alvéolé ; métal depuis le 10 décembre, voir plus bas).
- **03 Titane** : coques plus épaisses à pans coupés, épaulières à deux lames, cuisses et avant-bras en deux lames (gris métal).
- **04 Carbonatium** : coques ajustées plus fines, épaulière haute, nombreux liserés (noir).
- **05 Bastion** : plastron d'un seul tenant, épaulières à trois lames, cuisses et jambes surcouchées (gris acier).
- **En jeu** (`hero-combat-outfits.js`, branché dans `shadow-unit-game.js` et `hero-outfit-stages.js`) : les pièces de la tenue portée ne sont téléchargées qu'à sa première mise, fusionnées par matière en 2 à 4 lots skinnés sur le squelette du héros (comme la tenue 6). Une fois prêtes, elles masquent les coques partagées (buste, épaules, ventre, bassin, bras, avant-bras, cuisses, jambes) et les protections Bastion ajoutées. Le casque, les bottes, la ceinture, les étuis, le système dorsal, le projecteur et le lance-grappin restent ceux du jeu. Mêmes pièces pour LYLU, liserés bleus.
- **Coques à facettes (retour du 10 décembre 2026 : « très bombés et pas plaqué d'armure »)** : plus de bombé ni de coins arrondis. Chaque plaque est le polyèdre circonscrit à la combinaison : des plans tangents (grille de 6 cm sur le tronc, pans longitudinaux d'environ un rayon de large sur les membres) dont on garde le plus proche le long de chaque rayon, jamais sous la combinaison. Des sommets sont posés exactement sur les arêtes entre pans (arêtes nettes), les triangles coplanaires sont fusionnés, l'ombrage est plat. Plaques plus fines et plus près du corps (décollement 2,5 à 6 mm, épaisseur 4 à 8 mm). Abdomen en quatre bandes segmentées de part et d'autre de la ligne médiane, chacune recouvrant la suivante, bouts en pointe.
- **Poids** : de 5 200 (tenue 1) à 25 400 triangles (tenue 5).
- **Plus de blanc (demande du 10 décembre 2026 : « retire le blanc pour une couleur métal sauf pour la tenue 5 et 6 »)** : tenue 1 en aluminium satiné (0xaab0b8), tenue 2 en acier poli à alvéoles (0x8f969f), pour les plaques, les coques partagées restantes (casque de la tenue 2 compris, `hero-outfit-stages.js`) et les gants (`rlh-gloves.js`) ; bouteille et arêtes du système dorsal NPS-03 en métal brossé (`nps03-model.js`, commun à toutes les tenues). Tenue 3 déjà en titane, tenue 4 noire ; tenues 5 et 6 inchangées (les gants de Bastion restent clairs).

- **Texture « plaques mécaniques striées » (demande du 10 décembre 2026 : « type strié robotique, un peu à la Iron Man »)** : `tools/make_mech_plates_texture.py` produit une carte de hauteur raccordable (un tour = 0,24 m) : panneaux séparés par des joints en V, stries fines usinées, cannelures, ouïes, panneau rapporté chanfreiné, vis aux coins. On en tire `mech_nor.jpg` (relief), `mech_diff.jpg` (joints et creux plus sombres) et `mech_rough.jpg` (stries brossées plus brillantes). Les cinq tenues l'utilisent, chacune avec sa teinte et son échelle (de 0,22 à 0,30 m par tour). Le grain alvéolé de la tenue 2 et le grain riveté de la tenue 3 sont remplacés. Elle ajoute environ 210 Ko au premier chargement d'une tenue 1 à 5.

- **Combinaison noire mate pour les tenues 1 à 5** (réponse « Oui », 10 décembre 2026) : `applyHexSuit` (`hero-suit.js`) expose `setStage`, appelé par `setLevel` de `shadow-unit-game.js`. Tenues 1 à 5 : couleur multipliée par `MATTE_BLACK` (0x2a2b30), rugosité 0,86, métal 0,08, liserés lumineux des alvéoles éteints, relief des alvéoles conservé (0,7). Tenue 6 : valeurs d'origine inchangées (blanc, rugosité 0,62, métal 0,22, liserés 0,28), contrôlées dans le navigateur et par le test `392-collant-hexagonal`.

- **Casques abaissés de 4 cm** (retour du 10 décembre 2026 : « le casque est trop haut par rapport au corps ») : casque Shadow des tenues 1 à 3 (`personnage-shadow-concept.js`) et casque GLB des tenues 4 à 6 (`HELMET_FIT` de `hero-helmets.js`, y 1,617 → 1,577). Le bas du casque passe de 1,466 à 1,430 m (tenues 1 à 3) et de 1,481 à 1,444 m (tenues 4 à 6) dans le monde. Le visage et la queue de cheval de la tenue 6 descendent avec lui.
- **Casque des tenues 1 à 3 moins écrasé** (« des casques sont écrasés aussi ») : échelle 0,73 uniforme → 0,70 / 0,80 / 0,72 (largeur / hauteur / profondeur), ancre 1,751 → 1,726 : 22,2 cm de large pour 26,7 cm de haut (avant 23,2 × 24,4). Largeur bornée par le test de proportion casque / épaules (`346-shadow-unit-game`, rapport ≥ 0,39 pour LYLU). Le casque GLB des tenues 4 à 6 garde ses proportions.
- **Écharpe remodélisée** (« quand il y a l'écharpe, modélise-la mieux ») : `mantle()` de `tools/blender/heroes_assets.py`. L'ancien voile plat au tissu troué (canal alpha) donnait une collerette noire déchiquetée. Désormais : col tubulaire autour du cou (deux rouleaux, fronces verticales, haut glissé sous le casque) prolongé par un pan court posé sur les épaules par une simulation de tissu Blender sur la combinaison (écart 15 mm pour passer au-dessus des plaques), plus court devant, plus long dans le dos ; épaisseur 7 mm avec ourlet fermé ; matière `scarf` (tissu plein, sans découpe, `hero-gear.js`). 9 600 triangles. L'épaulière de la tenue 4 affleure encore à travers le pan sur le côté ; un écart plus grand froissait le tissu en bourrelets.

- **Couleur des lumières** (« garde bien les lumières bleu pour LYLU et rose pâle pour GHJU », 10 décembre 2026) : `dist/hero-lights.js` (`HERO_LIGHT` : GHJU 0xffa3d1, LYLU 0x51b5ff). Tenues 1 à 5 de GHJU en rose pâle : liserés des coques (`hero-combat-outfits.js`), casque Shadow et ses lignes (`personnage-shadow-concept.js`), anneau du poignet (`hero-outfit-stages.js`), lentilles et voyants de l'équipement (`hero-gear.js`), liserés du casque des tenues 4 et 5 (`hero-helmets.js`, « Rose emissif / blanc / secondaire »). Le réacteur NPS-03 était déjà rose pâle. LYLU inchangé (bleu). Tenue 6 : rose vif d'origine conservé (casque, équipement, liserés carbone), comme demandé (« touche pas la tenue 6 »). Tests `433-combat-outfits` et `428-ultimate-visor-face-cape`.

Limites :
- Les casques des tenues 1 à 5 n'ont pas été remodélisés.
- LYLU n'a pas de planche propre : elle porte les mêmes pièces que GHJU.
- La plaque de fessier est portée par l'os de la cuisse (elle suit la jambe).

## Mouvements des héros sans tenue (demande : « les animations ne sont pas bonnes, cherche des squelettes open source comme Mixamo »)
Constat en jeu : en civil, les mouvements étaient soit calculés à la main (`lylu-civil-motion.js` : en pas chassé, mains levées devant le visage, jambes fléchies), soit recopiés du soldat en armure (pas chassé « fusil » de Mixamo, bras levés).

Sources libres examinées :
- **Quaternius Universal Animation Library** (CC0, miroir GitHub `J-Ponzo/gltf-universal-animation-library`, déjà utilisé par le jeu) : 46 mouvements, mais ni marche arrière ni pas chassés ;
- **Mixamo** (Adobe, usage libre de droits dans un jeu) via le dépôt public `webaverse/app`, déjà référencé dans `dist/assets/motion/mixamo-sources.json` : série complète **sans arme**, retenue.

Chaîne : FBX → glTF dans Blender, puis `tools/bake_civil_mocap.py` recible chaque os Mixamo sur l'os civil du même nom (alignement des poses de repos en T / en A, torsion de repos de la cible conservée, bassin mis à l'échelle de la hauteur de hanche, avancée retirée : le jeu déplace le héros). Les cycles commencent tous pied gauche en tête, pour que les fondus marche ↔ course ↔ pas chassés ne changent pas de pied. 14 animations par héros (repos, marche, course, marche et course arrière, pas chassés marchés et courus, accroupi : repos, avant, arrière, côtés), avec leur vitesse naturelle dans `extras.speed` ; la planque cale la cadence des pas dessus. Provenance et empreintes : `dist/assets/motion/civil-mocap-sources.json`.

Cou et tête : le repos Mixamo garde la tête penchée d'environ 20° vers le sol ; recopiée telle quelle, elle faisait baisser les yeux du héros (et ouvrait le col de GHJU). Pour ces deux os, l'outil transfère l'écart à la posture moyenne du clip de repos (`NEUTRAL_BONES`) : au repos le héros regarde droit devant, et les hochements de la marche, de la course ou de l'accroupi restent ceux de la capture. Mesuré dans Blender : tête à −3° (sa pose de repos) au lieu de +20°.

Dans la planque (`lylu-civil-hideout.js`) : les pistes sont renommées comme les os (Hips → Pelvis…), les captures remplacent les poses calculées au sol, et le squelette de campagne ne prend la main qu'en l'air (saut, réception). L'assise et le sport restent calculés.

## Vérifications
- Armures 1 à 5 : rendus Cycles dans Blender (face, trois-quarts, dos) des cinq tenues sur la combinaison, captures de la page des tenues (face et dos) en Chromium avec rendu logiciel ; test `tests/433-combat-outfits.test.mjs`.
- Rendus Cycles dans Blender (face, trois-quarts, dos, buste) en pose bras le long du corps.
- Captures dans le vrai jeu (planque, vue à la troisième personne et portrait) et page des tenues, en Chromium avec rendu logiciel.
- Planches image par image dans Blender et images successives en jeu (marche, course, pas chassés, marche arrière) pour LYLU et GHJU.
- Tests : `432-civil-mocap` (nouveau), `423-lylu-civil-poses`, `lylu-civil-gait`, `lylu-civil-retarget`, `431-lylu-civil-proportions`, `346-shadow-unit-game`, `428-ultimate-visor-face-cape`, `366-heroes-reference` passent. `390-heros-blender` échoue sur un test qui échouait déjà avant (expression régulière qui ne connaît pas l'argument `loadHeroTexture`, ligne non modifiée).

## Limites
- En gros plan, la jointure entre le col rond refait et le t-shirt simulé, sous l'encolure devant, reste légèrement dentelée (blanc sur blanc), et un petit cran sombre subsiste au bord du revers droit.
- Les mouvements accroupis de Mixamo sont très marqués (dos rond, bras en avant) ; le saut reste celui du squelette de campagne ; l'assise et les exercices restent calculés.
- Aucun essai sur iPhone, Dell, Quest ou MacBook physiques.
- Les épaules de la veste de GHJU gardent de légers plis quand les bras sont le long du corps (vêtement modélisé en pose de référence).
- Les tenues 2 à 6 n'ont pas été remodélisées : seuls la cape et le casque de la tenue 1 ont été alignés sur la planche.
