# Laboratoire NOX-1 — monde d'essai où il réapprend tout (13 décembre 2026)

Mode du jeu (même moteur, HUD, armes et mouvements que Pink Wars), pas une page à part.

## Où le lancer
- **Menu** : bande « NOX-1 · LABORATOIRE » sous les cartes de mode, visible dès que NOX est débloqué (chapitre 6 terminé) ; `index.html?mode=noxlab` le force.
- **Planque** : établi de NOX (atelier nano) → bouton « Lancer le laboratoire ».
- NOX-1 est imposé comme personnage ; la pause propose « Effacer la mémoire de NOX » (repart de zéro).

## Le parcours (`dist/nox-lab-course.js`, 154 m, dix épreuves)
Chaque épreuve réussie rend un mouvement ; la progression est sauvegardée (`pink-wars-noxlab-v1`).

| # | Épreuve | Ce que NOX récupère |
|---|---|---|
| 1 | Marche | déplacement lent de départ |
| 2 | Sprint (chrono) | course (vitesse ×1) |
| 3 | Saut (plateforme 1,2 m) | saut |
| 4 | Double saut (2,3 m) | double saut |
| 5 | Triple saut (3,3 m) | triple saut, vitesse ×1,28 |
| 6 | Accroupi (poutre à 1,25 m) | accroupi |
| 7 | Glissade (tunnel bas, 7 s) | glissade |
| 8 | Tir (3 plaques) | tir |
| 9 | Rechargement | rechargement |
| 10 | Diplôme (terminal) | tout est de retour |

Les verrous sont appliqués dans `NoxLabGame.step()` (`nox-lab-game.js`, sous-classe d'`ArenaGame`, mode `noxlab`) : sans l'épreuve, pas de sprint, de saut, d'accroupi ni de tir. Hauteurs mesurées avec `jumpMul` 1,08 : saut 1,64 m, double ≈ 2,99 m, triple ≈ 4,26 m ; la poutre et le tunnel ne se contournent pas (flancs pleins).

## Décor et intégration
- `nox-lab-art.js` : salle vitrée, sol en dalles, arches et panneaux d'épreuve (texte tiré de `LAB_EXAMS`), anneaux qui virent du gris au vert puis au bleu, plateformes à liserés de danger, plaques d'acier qui se plient à l'impact, berceau de départ, terminal de validation. Mêmes cotes que les colliders (`labObstacles()`).
- `scene.js` : `setLabActive(enabled)` réutilise la scène du stand de tir (lumières du monde éteintes, autre décor), échange obstacles, brouillard et éclairage ; reprise après perte du contexte WebGL.
- `game.js` : mode `noxlab`, bandeau d'épreuve `#noxlab-hud` (le HUD unifié masque la pastille d'objectif), sons d'impact et d'apprentissage, bouton de réinitialisation. `?labdebug=1` expose `window.__PINKWAR_LAB` pour les tests navigateur.
- `entry.js` / `index.html` / `characters.js` / `planque.js` : bande de menu, URL, entrée de l'établi.

## Vérifié / limites
- `tests/449-nox-laboratoire.test.mjs` (9 tests : verrous, chaque épreuve, sauvegarde, non-contournement, branchements) ; navigateur (rendu logiciel) : lancement depuis le menu, marche réelle au clavier → épreuve suivante, pause + effacement, retour à l'accueil, entrée depuis la planque, captures des zones.
- Rendu logiciel, aucune cadence mesurée ; rien essayé sur iPhone, Dell, Quest ou MacBook physiques ; pas de commandes tactiles testées dans le laboratoire ; texte seulement, sans voix.
- La roulade et l'escalade (clips Mixamo) ne sont pas des épreuves : elles dépendent d'une réception de chute dure / d'un rebord.
