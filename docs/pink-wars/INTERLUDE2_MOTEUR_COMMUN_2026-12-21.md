# Interlude II « La signature » — étape 1 : le moteur commun (21 décembre 2026)

## Demande
Aligner le HUD, le joueur et la vue de l'Interlude II sur le reste du jeu, en gardant le bouton **Leurre** et la **carte (radar)** uniquement dans ce niveau. Cahier des charges de l'utilisateur : 20 minutes en six séquences (pluie / centre de tri / entrailles / archives / rencontre avec Mara Voss / sortie), neutralisation silencieuse, détection visuelle et sonore, extinction des lumières, GAB-1 / CAR-14 en diversion, documents facultatifs, dialogue à trois attitudes, fin possible sans tirer.

## Ce qui est fait (étape 1)
- `interlude2.html` + `i2-play.js` remplacent la mini-page autonome (`signature.js`, `signature-world.js`, `signature.css` supprimés).
- **Héros réel** GHJU / LYLU (`installPinkWarsSoldier`, tenue et animations du jeu), **caméra FPS / 3P commune** (`view-options`, `player-cover`), **HUD commun** (`mountCombatHud` : vie, bouclier, compagnon GAB-1 / CAR-14, flèche d'objectif guidée), **menu pause commun** (`createPauseMenu`, reprise au début du secteur), **moteur de déplacement commun** (`ArenaGame` : marche, course, saut, accroupi, couvert automatique), commandes clavier / tactile / manette du jeu.
- **Collisions du moteur** : murs = vrais obstacles ; les tapis roulants (cases `T`) ne se franchissent qu'accroupi (vérifié : debout bloqué à 0,55 m, accroupi passe).
- **Propres au niveau** : jauge de détection, radar (patrouilles, cônes, objectifs), bouton **Leurre** (touche G), train du quai.
- Logique d'infiltration, dossiers, dialogue à trois attitudes et fins **inchangés** (`signature-story.js`) : les 5 secteurs se parcourent de bout en bout sur le nouveau moteur (test pilotage).
- `i2-world.js` : le décor en boîtes de l'ancienne page, posé dans la scène commune (plus de rendu ni de caméra propres).

## Reste à faire (étapes suivantes)
- Décor : remplacer les boîtes par un kit modélisé (convoyeurs, drones, archives, poste vitré).
- Détection sonore (bruit de course) et neutralisation silencieuse animée (geste, pas seulement un état).
- Combat facultatif (arme, tir) pour les patrouilles ; aujourd'hui le niveau se joue sans tir.
- Les six séquences chronométrées (0–3 / 3–7 / 7–10 / 10–13 / 13–19 / 19–20 min) : le niveau compte 5 secteurs ; la pluie du quai est un secteur, la rencontre est la cabine.

## Vérifications et limites
Chromium (SwiftShader), iPhone et portable émulés ; aucun test sur iPhone, Dell, Quest, Mac ni manette physiques. Cadence non mesurée.
Tests : `tests/497-interlude2-moteur-commun.test.mjs`, `tests/496-antony-puis-mara.test.mjs`.
