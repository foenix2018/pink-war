# Niveau 1 : les secteurs n'enferment plus les ennemis et ne coupent plus les balles (18 décembre 2026)

## Symptôme rapporté
- Les ennemis apparus dans un bâtiment n'osent pas suivre le joueur dehors.
- Dès que le joueur sort de leur zone, ses balles s'arrêtent à l'entrée de la zone suivante.

## Cause (niveau 1, la caserne `niveau1bis.html`)
Chaque combat est une instance séparée (`makeDefense`, `m01bis-defense-play.js`). Les limites du secteur
(`FIELD_SECTORS[stage].bounds`) étaient appliquées à trois endroits :
- `e.worldBounds=area` : `moveInArena` bornait chaque ennemi au secteur ;
- `game.player.worldBounds=area` : les balles disparaissaient hors du secteur (`game-logic.js`, test `outside`) ;
- `game.traversal.bounds=area`.
Seuls les murs du secteur existaient comme obstacles : élargir les limites seules aurait fait traverser les
bâtiments voisins.

## Correction (`m01bis-defense-play.js`, `m01bis-play.js`)
- **Limites** : tous les combats (sauf le boss, qui garde sa salle) sont bornés par l'enceinte de la caserne,
  `STATION_HULL` (x −18,6 à 129,5 ; z −99,5 à 26,5), pas par le secteur.
- **Obstacles** : chaque combat reçoit aussi les murs et accessoires de tous les autres secteurs, de la caserne
  et des archives (`neighbourObstacles`, sans doublon) : seuls de vrais obstacles arrêtent un tir ou un pas.
- **Marche des ennemis** : `traversal.canWalk` / `worldCanWalk` = `canOccupy` de la caserne avec les mêmes
  portes que le joueur (`stationFlags`, ajouté par `m01bis-play.js`), plus le secteur d'origine ; jamais dans la
  zone sûre (`isM01StationSafe`). Un ennemi suit donc le joueur partout où celui-ci peut aller, et pas plus loin.
- **Sol** : `stationGround` (rampe des archives, terrasse) remplace le sol plat hors du stade 18.
- Les drones volants gardent le vol libre dans l'enceinte (leurs collisions avec les obstacles sont inchangées).
- Versions de cache : modules importés par `m01bis-play.js` et `niveau1bis.html` (`-zones-1`).

## Les autres niveaux (sondés dans le code)
Chapitres 2 à 20 : `traversal.bounds` couvre tout le niveau (±165 à ±400, `m09` à `m19bis`), aucune limite de secteur
sur les ennemis ni les balles. Chapitre 2 (`m02bis-market-play.js`) : l'enveloppe est celle du couloir où se
trouve aussi le joueur. Seuls les gardes `post.bounds` (`campaign-human-guards`) ont une zone, mais elle ne
sert qu'à la chute, pas à la poursuite. Aucune autre laisse trouvée, hors l'ordre « rentrer au point de garde »
des renforts non repérés (`campaignHomeOrder`).

## Vérifié
- `tests/481-zones-ennemis-balles-niveau1.test.mjs` (6) : limites, obstacles voisins, ennemi qui sort de l'annexe
  et suit le joueur sans entrer dans la zone sûre, balle qui franchit l'ancien bord et touche, mur plein qui
  l'arrête, naissances sans collision et huit secondes de combat par secteur.
- Existants : `m01bis-nano-loot`, `-campaign`, `-tenue6`, `-cerbere`, `-cerbere-cues`, `-archives*`, `-airborne-enemy`.

## Limites
Rendu logiciel et simulation sans écran : rien essayé sur iPhone, Dell, Quest ni MacBook, ni à la manette. Les
portes closes ne sont des obstacles pour les balles que si elles ont un volume dans les secteurs ; pour la marche
elles bloquent bien (mêmes règles que le joueur).
