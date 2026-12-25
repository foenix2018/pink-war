# Règle des niveaux : HUD et mouvements identiques partout

Demande du 25 décembre 2026 : un ajout ou une modification de HUD ou de mouvement s'applique automatiquement à tous les niveaux,
et un niveau modifié ou ajouté les reçoit tous. Le test `tests/regle-niveaux.test.mjs` échoue sinon ; il découvre les niveaux tout seul.

## Une seule source par fonction

| Fonction | Module commun |
|---|---|
| HUD, boutons, carrousel d'armes | `combat-hud.js` (`mountCombatHud`) |
| Poses du héros (saut, escalade, glissade, réacteurs, coups, casque) | `hero-capabilities.js` (`heroFlightFlags`) |
| Marche, course, saut, escalade, corps à corps, grenades | `game-logic.js`, `armor-combat.js` |
| Mise à couvert | `player-cover.js` |
| Caméra qui suit l'ennemi frappé | `melee-camera.js` |
| Clavier, manette, tactile | `level2-input.js` |
| Pause | `mission-pause.js` |

Modifier la fonction **dans son module commun**, jamais dans un niveau : tous les niveaux en héritent.

## Interdit dans un niveau

1. Retirer le HUD de combat ou bloquer une commande selon la salle, l'étape ou la rencontre. `hud.update(game)` affiche tout.
   Seule exception : une zone calme déclarée avec sa raison (`calme:'…'`) et inscrite dans le test. Elle s'annule dès qu'un ennemi a repéré le joueur.
2. Valider un passage avec un petit cercle : tester le franchissement sur toute la largeur (voir `m19-passages.js`).
3. Arrêter le joueur sans rien de visible. Une limite se trouve derrière une porte ou un obstacle modelé ; sinon elle affiche l'action attendue.
4. Un encadré de titre posé sur la vue : le nom de la zone va dans le panneau « Mission » du HUD.

Entre deux rencontres, un niveau qui suspend la simulation appelle `game.stepActions(dt)` : coups et grenades continuent de vivre.

## Ce que le test ne prouve pas

Il vérifie les branchements, pas le ressenti ni la cadence. Après une modification de niveau, parcourir ses passages en jeu.
