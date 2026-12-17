# Tir et vue : seulement de la vraie matière (17 décembre 2026)

Demande : « les ennemis qui apparaissent dans une salle n'osent pas me suivre en dehors de cet espace, mes balles ne
traversent pas ce mur invisible […] les impacts ne doivent être arrêtés que par de vrais matériaux, jamais par un mur
invisible, ni par-dessus une barrière ou une porte ouverte. Sonde le jeu et répare ça. »

## Ce que la sonde a mesuré (rendu logiciel, moteur réel, sans navigateur)

Les outils de sonde sont des scripts ponctuels ; les résultats sont ceux-ci.

- **Mécanisme commun** : la vue des ennemis (`unobstructed`) et le tir du joueur passent par la même fonction,
  `blockedByShot`. Un obstacle sans matière réelle bloque donc à la fois « l'ennemi ne me voit pas, ne me suit pas » et
  « ma balle ne passe pas ».
- **Portes** (`DOORS` de ligne 9 et des niveaux 4 à 10) : le collider de la porte disparaît bien à l'ouverture, aucun
  collider restant sous son identifiant. Les ouvertures des salles du kit de chapitre (`chapter-door`) sont libres à
  hauteur de poitrine ; trois cas bloqués étaient des artefacts de mesure (sol de l'étage, meuble réel dans la pièce).
  Aucune hauteur absente ou infinie dans les 19 niveaux (un `height` absent aurait fait un mur infini).
- **Rambardes** : 100 colliders de garde-corps / rails en **boîte pleine** de 1,0 à 1,12 m, sans pièces de tir
  (niveau 11 : 79 garde-corps ; niveaux 8, 10, 16 : rails et rambardes d'escalier). Or ces rambardes sont dessinées
  ouvertes (poteaux et lisses). Une balle ou un regard à travers les barreaux était refusé : c'est le « mur invisible »
  observable. Les niveaux 4, 6, 8 (toit), 10 (liaison, AEGIS), 13 et 14 avaient déjà leurs pièces de tir détaillées.
- **Bornes de balles** : sans `bounds` déclaré (niveaux 4, 6, 7, 8, 10, ligne 9), toute balle était supprimée à ±99 m
  (`worldAxisLimits` sans plage). Le niveau 7 a des colliders jusqu'à x = 110.

## Corrections

- `dist/open-frame-shots.js` : une rambarde ouverte (`rail`, `garde-corps`, `quay-watch-hatch-rail`, métal, 0,9–1,3 m, sans
  pente, sans pièces de tir) reçoit ses vraies pièces pour le **tir et la vue** : platines, poteaux tous les 2,6 m,
  plinthe, lisse basse, lisse haute (positions de `railDetail`). La boîte de marche ne change pas : on ne traverse
  pas la rambarde à pied. Appliqué à tous les niveaux dans le constructeur et dans `replaceObstacles`.
  Exclus : verre (arrête le tir), grille haute, rambarde d'escalier en pente, tout collider déjà détaillé par son niveau.
- `game-logic.js` : les balles ne sont plus retirées à ±99 m quand le niveau n'a pas de bornes ; elles restent limitées
  par leur durée de vie, le sol et les colliders. Les bornes déclarées (niveaux 9, 11 à 20) continuent de s'appliquer.

Test `tests/458-tir-materiaux-reels.test.mjs` (5 tests ; le dernier échoue sans la correction des bornes).

## Ce qui n'a pas été trouvé ni corrigé

- **Le cas précis rapporté** (une salle d'où les ennemis ne sortent pas) n'a pas été reproduit : le chapitre et la salle
  ne sont pas connus. Dans la simulation de poursuite du niveau 8 (64 ennemis, joueur à 14–24 m), les ennemis qui voient
  le joueur sortent de leur salle et le rejoignent ; ceux qui ne le voient pas restent en recherche, c'est le
  comportement voulu de `campaign-enemy-context.js` (ils n'engagent que sur vue, mémoire de 3,8 à 7 s selon le chapitre,
  puis retour au poste).
- Autres obstacles à tir plein conservés après examen : mur de 6 m en tuile à ligne 9, podium, verrières de laboratoire
  (verre, niveau 10), eau du tunnel de ligne 9 (collider de 1,25 m : trois ennemis du tunnel ont leur centre dans l'eau).
  Je ne les ai pas modifiés sans pouvoir juger de leur apparence.
- Barrières de niveau 17 (0,8 m), « Clôture du dépôt HELIX » (2,2 m), paravents et hérissons : boîtes pleines, non
  traitées (je n'ai pas vérifié si leur modèle est ouvert).
- Rien essayé sur iPhone, Dell, Quest ni MacBook.
