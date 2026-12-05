# Terminal de maintenance de l’atelier — aperçu avant intégration (437)

Demande du 5 décembre 2026 : un ordinateur tactile dans l’atelier de la planque pour **réparer et améliorer** les pièces
des armes, des tenues, des casques et de l’équipement, sur un écran **bi-ton bleu et noir** (esprit terminal à phosphore).

- **Aperçu à tester** : `https://pink-war.vercel.app/apercu-terminal-atelier.html`
- **Paramètres** : `?hero=ghju`, `&famille=weapons|suits|helmets|gear`, `&objet=<id>`, `&piece=<id>`, `&tenue=1..6`, `&still` (sans séquence de démarrage).

La page est **autonome et non reliée au jeu** (`noindex`, aucun lien depuis la planque). L’état (réserve, usure, crans) est propre à
l’aperçu et reste dans le navigateur.

> **Intégré depuis la 440** : le terminal remplace l’écran de l’atelier de la planque, relié à la vraie sauvegarde nano.
> Voir [terminal intégré 440](terminal-atelier-integre-440.md).

## Écran

1. **Ligne du haut** : les familles `01 ARMES`, `02 TENUES`, `03 CASQUES`, `04 ÉQUIPEMENT` (onglet choisi en négatif).
2. **En dessous** : les objets de la famille, avec barre d’état, libellé d’usure, pourcentage, verrou de tenue et alerte `!`
   quand une pièce est critique.
3. **Silhouette** : le vrai modèle du jeu rendu en hologramme (cœur sombre, contour lumineux, arêtes nettes et arêtes cachées en
   transparence). Les pièces sont repérées sur l’objet par des étiquettes reliées par un trait ; sur iPhone, par des points
   numérotés écartés les uns des autres. Glisser pour tourner, pincer ou molette pour zoomer, double-toucher pour recentrer.
   Le gant, le module d’avant-bras et le casque des tenues 4 à 6 sont isolés, comme posés sur l’établi.
4. **Panneau** : vue d’ensemble (intégrité, liste des pièces, `RÉPARER TOUT`) ou détail d’une pièce (état, efficacité, cran MK,
   valeur actuelle → valeur au cran suivant, `RÉPARER`, `AMÉLIORER`, variantes à fabriquer puis installer).
5. **Pied** : journal tapé à l’écran et rappels clavier (`1-8` pièce, `R` réparer, `A` améliorer, `Échap` retour).

Deux tons stricts : les états se lisent par la forme (barres pleines, hachures, cadre en tirets, clignotement), jamais par une
troisième couleur. Le test vérifie que toutes les couleurs de la feuille de style sont des bleus ou des noirs.

## Pièces

| Famille | Pièces |
|---|---|
| Armes à feu | canon, chargeur, type de visée, puissance du viseur, crosse, assistance de tir, laser ; condensateur (armes à charge), bobine IEM, lance-grenades 40 mm (GROZA) — selon ce que l’arme porte réellement |
| AURORA (sabre) | lame, cellule d’énergie, garde, poignée |
| Tenues | plastron, épaulières, générateur de bouclier (tenue 2+), jambières, bottes |
| Casques | coque, visière, vision, affichage tête haute, communications, filtre respiratoire |
| Bras gauche (tenue 2+) | bouclier projeté, grappin (tenue 4+), canon à énergie (tenue 6 : arc électrique, impulsion laser, onde de choc), batterie |
| Gants tactiques | paume, phalanges renforcées, doigts articulés, capteurs de poignet |
| Jetpack dorsal (tenue 3+) | réservoir, tuyères, stabilisateurs, régénération |

Les valeurs de départ viennent du jeu (armes, pièces nano existantes, bouclier, grappin, arc, jetpack). Les grenades à main ne
figurent pas dans le terminal : leur modèle est interne au retour d’armure et ne se prête pas encore à une silhouette.

## Usure et nanoparticules

- État de 0 à 100 %. **Pleine efficacité jusqu’à 70 %**, puis baisse linéaire jusqu’à 70 % d’efficacité ; **hors service à 0 %**.
- Libellés : NOMINAL ≥ 85, USÉ ≥ 60, ENDOMMAGÉ ≥ 30, CRITIQUE > 0, HORS SERVICE.
- Réparation : `⌈(100 − état) × (0,8 + 0,25 × cran) × (1 + 0,08 × rang)⌉` NP — plus la pièce est améliorée, plus elle coûte à réparer.
- Amélioration : MK I → MK V, `55 × (cran + 2)^1,35 × (1 + 0,08 × rang)` NP arrondi à 5 ; refusée sous 60 % d’état.
- Variantes : fabriquées une fois (coût), réinstallées ensuite gratuitement.
- Aperçu uniquement : « Simuler une mission » use deux armes emportées, la tenue portée, son casque et l’équipement débloqué,
  puis ajoute 180 à 340 NP de récupération.

## Fichiers

- `dist/workshop-terminal-catalog.js` : familles, objets, pièces, usure, coûts et actions (pur calcul, testé sous Node).
- `dist/workshop-terminal-view.js` : silhouette holographique, cadrage, points des pièces projetés à l’écran.
- `dist/workshop-terminal-ui.js` + `dist/workshop-terminal.css` : interface tactile, souris et clavier.
- `dist/apercu-terminal-atelier.html` + `.js` : page d’aperçu (modèles du jeu, profil local, sons d’écran).
- `tests/437-terminal-atelier.test.mjs` : 11 contrôles (familles, pièces demandées, usure, réparation, amélioration, variantes,
  verrous, mission, points placés par la vue, bi-ton, aperçu non relié au jeu).

## Plan d’intégration (après validation)

1. Remplacer l’écran actuel de l’atelier de la planque par ce terminal, avec la réserve de nanoparticules du joueur.
2. Enregistrer l’état des pièces dans la sauvegarde, appliquer l’efficacité d’usure et les crans aux statistiques en jeu.
3. Remplacer la mission simulée par l’usure réelle (tirs, coups reçus) et la récupération de fin de mission.

## Vérifications

Rendu dans Chromium sans tête (SwiftShader) : bureau 1280 × 800 et 1440 × 900, iPhone 14 Pro émulé en portrait et en paysage ;
parcours cliqué (réparer, améliorer, fabriquer une variante, mission, rechargement, verrous, clavier). **Aucun essai sur iPhone,
Dell ou Quest réels.**
