# Tir, vue et poursuite : seulement de la vraie matière (17 décembre 2026)

Demande : « les ennemis qui apparaissent dans une salle n'osent pas me suivre en dehors de cet espace, mes balles ne
traversent pas ce mur invisible […] les impacts ne doivent être arrêtés que par de vrais matériaux, jamais par un mur
invisible, ni par-dessus une barrière ou une porte ouverte. » Précision : niveau 1 (La Brèche, `BreachLevel1`), mais
« ça arrive souvent dans le jeu » → sonde de tout le jeu.

## Constats (moteur réel en rendu logiciel, sans navigateur)

- La vue des ennemis et le tir du joueur passent par la même fonction, `blockedByShot`.
- **Poursuite (cause principale du niveau 1)** : un ennemi n'engage que sur vue (`readCampaignContact`), puis garde la
  piste `alertedUntil` = 3,8 à 7 s **après le dernier contact**. Si le joueur se met à couvert derrière une cloison, le
  détour (par exemple le couloir couvert du niveau 1, ≈ 20 m) dure plus longtemps que cette mémoire : l'ennemi repasse en
  patrouille avant d'être arrivé et reste dans sa salle. Mesuré au niveau 1 : sur 40 ennemis par forme, avec joueur à
  5–14 m sans ligne de vue, 27 à 33 rejoignaient le joueur ou reprenaient la vue en 14 s.
- **Balles** : sans `bounds` déclarés (niveaux 4, 6, 7, 8, 10, ligne 9), toute balle était supprimée à ±99 m.
- Portes : le collider disparaît à l'ouverture (niveaux 4 à 10, ligne 9) ; ouvertures de salles libres à hauteur de
  poitrine ; aucune hauteur absente ou infinie dans les 19 niveaux ; aucun ennemi placé dans un obstacle sauf trois
  dans l'eau du tunnel de la ligne 9 (collider de 1,25 m).
- **Rambardes** : 100 garde-corps / rails en boîte pleine de 1,0 à 1,12 m sans pièces de tir (niveau 11 : 79). Certaines
  sont dessinées ouvertes (niveaux 13 à 19 par `railDetail`), **d'autres sont dessinées pleines** : les rails de La
  Brèche et ceux du niveau 8 hors toit (`breach-art.js`, `m08-art.js` : un panneau plein). Les convertir
  globalement rendrait traversable ce qu'on voit solide ; la première version de cette livraison le faisait pour tous les
  niveaux, c'est retiré.

## Corrections

- `game-logic.js`, `stillClosingOnLastKnown` : un ennemi qui a vu le joueur reste en recherche tant qu'il n'a pas atteint
  la dernière position vue (à 2,4 m près), dans une limite de 24 s après le dernier contact. Exclus : boss, cerbère,
  postes (`defense`), rondes (`patrolRoute`) : ils gardent leur poste. Mesure après correction (mêmes positions, joueur
  sans ligne de vue, 22 s) : La Brèche 27–33 → 34–35 sur 40 ; ligne 9 8 → 10 ; niveau 4 19 → 23 ; niveau 6 23 → 27 ;
  niveau 8 16 → 18. Les cas restants comptent surtout des positions inaccessibles tirées au hasard.
- `game-logic.js` : les balles ne sont plus retirées à ±99 m quand le niveau n'a pas de bornes ; elles restent limitées
  par leur durée de vie, le sol et les colliders.
- `dist/open-frame-shots.js` : outil **sur marquage** (`openFrame: true`) pour qu'un niveau qui dessine une rambarde
  ouverte lui donne ses vraies pièces de tir (platines, poteaux, plinthe, deux lisses). Aucun niveau ne marque encore de
  collider : à utiliser seulement après avoir vérifié le rendu du niveau. La boîte de marche reste pleine.

Tests : `458-tir-materiaux-reels` (6 : rambarde marquée traversable entre les barreaux, rail non marqué inchangé, balle
au-delà de 99 m) et `459-poursuite-sans-abandon` (2 : le détour du couloir couvert de La Brèche, qui échoue sans la
correction).

## Non traité

- Le cas précis n'a pas été vu à l'écran : les mesures viennent du moteur, pas d'une partie jouée.
- Ennemis dont le point de vue est derrière un mur de 6 m (ligne 9), podium, verrières (niveau 10) : vrais matériaux.
- Eau du tunnel de la ligne 9 (1,25 m) : trois ennemis y ont leur centre ; non modifiée.
- Barrières, clôture HELIX, paravents et hérissons du niveau 17 : boîtes pleines dont l'apparence n'a pas été vérifiée.
- Rien essayé sur iPhone, Dell, Quest ni MacBook.
