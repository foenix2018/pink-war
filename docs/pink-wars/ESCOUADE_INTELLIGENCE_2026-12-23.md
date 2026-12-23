# Ennemis humains et robots : une vraie tête d'escouade — 23 décembre 2026

Demande : « mets une vrai intelligence au ennemis humain et ennemis robot ».

## Ce qui n'allait pas (mesuré avant de coder)

Banc sans affichage, mêmes graines sur l'ancienne et la nouvelle version :
- un joueur qui se cachait derrière une caisse n'était **jamais** retrouvé en 45 à 60 s ; 0 ou 1 tir ;
- les robots allaient chacun vers un couvert, sans rôle ; personne ne contournait ;
- les soldats humains des niveaux voyaient à 8 m, restaient dans 2 à 4 m autour de leur poste et tiraient une boule lente à 11 m au plus.

## Ce que fait l'escouade (`dist/enemy-squad-mind.js`, tous les niveaux sur `ArenaGame`)

- **Contact partagé** : celui qui voit transmet par radio, avec un délai. La position réelle d'un joueur caché n'est jamais lue.
- **Angles morts** : carte de ce que le joueur peut voir depuis l'endroit où on l'a repéré ; les trajets passent hors de sa vue.
- **Rôles** : appui, débordement, garde, fouille, repli, bond. Le débordement attend que l'appui tire.
- **Tir de couverture** sur le dernier endroit vu ; **grenade** contre un joueur retranché (jamais mortelle d'un coup).
- **Contact perdu** : la zone est partagée en poches et fouillée, puis chacun revient à son poste.
- Mémoire des endroits où un équipier est tombé, pas de côté quand le joueur garde son viseur dessus, repli du soldat blessé.
- Calcul borné : 110 sondes par pas de simulation, quel que soit le nombre d'ennemis.

## Soldats humains de la campagne (`dist/campaign-guard-mind.js`)

Les 82 postes ORDRE des niveaux 2 à 20 rejoignent la même escouade que les robots : 22 à 28 m de vue selon le niveau, réaction, rafales dispersées, rechargement à couvert, poursuite hors de la pièce (pentes et marches comprises), retour au poste par le chemin pris à l'aller. Une balle au corps les blesse et les fait décrocher ; la tête les neutralise. Au plus deux soldats tirent en même temps (un seul jusqu'au niveau 5).

Inchangés : les vigies en guérite du niveau 8 (cabine et échelle), OT-01, SE-04, les boss, les tourelles.

## À l'écran (`dist/enemy-alerts-hud.js`)

Flèche orange puis rouge vers une grenade d'ORDRE proche, avec la distance ; voyant rouge sur la grenade elle-même ; ordre crié par un soldat en sous-titre. Aucune position ennemie n'est révélée.

## Niveau 20 (Convergence)

Cette page embarque sa propre copie des modules du jeu : elle ne recevait pas les changements communs. `tools/convergence_modules.py --ecrire` la remet à jour ; ses réglages propres (physique locale, indices) sont conservés par fusion. Trois groupes de robots essayés dans le hangar, la centrale et l'anneau : débordements, recherche et esquives actifs. Il n'y a pas de soldat humain dans ce niveau.

## Vérifications

- `tests/521-escouade-intelligence.test.mjs` ; banc de 3 scénarios × 3 graines : joueur caché délogé par deux côtés en 13 à 22 s dans 8 essais sur 9.
- Vrais niveaux chargés dans Chromium, un essai par poste (3 s de contact, puis le joueur se cache 31 s) : tableau ci-dessous. Aucun soldat entré dans un mur.
- Niveau 2 : contrôle, coffre et quai de la tour essayés sur la vraie partie (tirs, contournement du portique, sous-titre). Niveau 8 : les trois renforts retrouvent le joueur en moins de 4 s, à 15–24 m de leur poste.
- Quatre tests existants adaptés à la nouvelle règle (contourner au lieu de répéter le même abri, chercher plus de quelques secondes) ; la garantie « jamais un tir depuis l'abri » est conservée.
- Rendu logiciel : aucune cadence mesurée, aucun essai sur iPhone, Mac, Dell ou casque ; sons non écoutés.

| Niveau | Postes essayés | Joueur caché retrouvé | Distance parcourue | Éloignement max. du poste |
|---|---|---|---|---|
| 3 | 6 | 5 | 13–41 m | 23 m |
| 4 | 4 | 1 | 36–60 m | 20 m |
| 5 | 1 | 0 | 44–44 m | 17 m |
| 6 | 5 | 1 | 20–53 m | 26 m |
| 7 | 2 | 2 | 9–22 m | 10 m |
| 9 | 3 | 3 | 22–34 m | 22 m |
| 11 | 3 | 2 | 13–32 m | 20 m |
| 12 | 1 | 1 | 26–26 m | 17 m |
| 13 | 5 | 4 | 2–36 m | 14 m |
| 14 | 5 | 2 | 0–45 m | 24 m |
| 15 | 6 | 5 | 16–50 m | 25 m |
| 16 | 4 | 3 | 0–47 m | 14 m |
| 17 | 5 | 3 | 18–49 m | 18 m |
| 18 | 6 | 4 | 1–44 m | 24 m |
| 19 | 4 | 2 | 0–22 m | 14 m |
