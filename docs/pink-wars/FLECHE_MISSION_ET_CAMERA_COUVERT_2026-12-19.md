# Flèche de mission sur le chemin réel · caméra de face à couvert (19 décembre 2026)

## Flèche de mission
**Constat.** La formule d'angle (`arrowGuidance`) est juste : cap de la caméra, zéro vers −Z, positif dans le sens horaire.
Le défaut venait de la **cible** : les niveaux 4 à 20 passaient par `levelArrow`, qui visait l'objectif **en ligne droite**,
à travers les murs. Devant un mur, la flèche montrait le mur, d'où les tours en rond. Seuls les chapitres 1, 2, 3 et 19
avaient un guide qui contourne les obstacles.

**Correction.**
- `CoverNavigation.guide(from, goal)` (`game-logic.js`) : champ de distance **depuis l'objectif** sur la grille de navigation
  déjà utilisée par les ennemis (portes `passageDoor` ouvertes, sols praticables). Il est recalculé seulement quand la case
  de l'objectif change. Il renvoie le point le plus lointain visible en ligne libre (marge 32 cm), ou `null` quand la ligne
  droite est libre : la flèche reste alors exactement celle d'avant.
- `levelArrow` (`objective-arrow.js`) interroge ce routeur (`setGuideRouter`, branché par le constructeur de `ArenaGame`) :
  la flèche indique le prochain passage, la distance annoncée est celle du chemin.
- Gardes-fous : objectif à plus de 1,4 m d'écart d'altitude (escaliers, ascenseurs, ponts : leurs guides propres restent),
  détour supérieur à 2,5 × la ligne droite + 30 m (sols définis hors des colliders, zone fermée) → ligne droite conservée.
- Les guides déjà « routés » (chapitres 1, 2, 3, 19) ne changent pas.

**Limite.** Mesuré sur la ligne 9 (rendu logiciel) : sur 5 objectifs, un seul avait un mur en travers ; le détour calculé
(602 m) était absurde sur ce niveau (sols définis par surfaces, pas par colliders) et a motivé le garde-fou ci-dessus.
Je n'ai pas rejoué les 20 niveaux un par un : les niveaux dont les sols ne sont pas dans les colliders peuvent garder la ligne droite.

## Caméra à couvert
**Constat.** À l'entrée à couvert, la caméra se plaçait derrière le héros, regard le long du mur : on ne voyait pas
ce qui arrive de l'autre côté de l'abri (le héros tourne le dos à l'abri).

**Correction** (`player-cover.js`).
- À l'entrée, le cap de la caméra regarde **vers l'abri** (légèrement de biais, côté où le joueur regardait) : la caméra est
  **devant le héros**, côté dégagé, et voit l'abri et ce qu'il y a derrière.
- `cameraEnd` n'ajoute plus de décalage quand la caméra est déjà côté dégagé ; sinon elle reste à ≥ 0,8 m de la face.
- À la visée, le corps pivote entièrement vers la direction de tir quand la caméra regarde le mur (limite de 79° levée).
- Le joueur peut tourner la caméra librement ensuite ; seul le cap d'entrée change.

**Vérifié** : test `493` (cap, position de la caméra, corps dos au mur) ; rendu réel sur la ligne 9 (caisse basse, 3ᵉ personne) :
héros vu de face, accroupi, ennemis visibles derrière l'abri. Rendu logiciel seulement.

Tests : `tests/493-fleche-mission-chemin-reel.test.mjs` (8). Non essayé sur iPhone, Dell, Quest ni manette réelle.
