# Casque vu de l'intérieur — étape 1 : la planque (22 décembre 2026)

## Demande
- Se sentir dans le casque en vue FPS, en portrait et en paysage ; pouvoir le mettre et le retirer.
- « Uniquement dispo à certains moments du jeu, et dans la planque. Mets-le au-dessus du joystick gauche. »
- Les six tenues ont un casque (1 à 3 : casque Shadow ; 4 à 6 : casques fournis).

## Ce qui est en place
- `dist/helmet-visor.js` + `dist/helmet-visor.css` : surcouche 2D réutilisable, sous le HUD (`z-index:1`), sans effet sur le toucher.
- Bouton rond au-dessus du joystick gauche (H au clavier, L1 à la manette : la charge n'existe pas à la planque).
  Il est affiché seulement en FPS, tenue portée, hors menu, pause, panneau, entraînement et transfert de tenue.
- Mettre : la mentonnière passe devant les yeux, la vitre se verrouille (déclic), un balayage traverse la visière et le HUD s'allume (1,32 s).
- Retirer : le HUD s'éteint, le verrou s'ouvre, la visière remonte (0,65 s).
- L'enfilage est aussi rejoué en prenant une tenue à la capsule, et le retrait en la reposant.
- Porté : deux petits rebords anthracite mats dans les coins hauts ; reflet visible seulement en tournant la tête ; le bloc PV / bouclier
  traîne de 7 px au plus dans les virages. Les commandes tactiles ne bougent jamais.
- Deux styles : `shadow` (tenues 1–3, rebord neutre) et `glass` (4–6, plus fin, liseré rose GHJU ou bleu LYLU).
- Choix mémorisé par personnage : `localStorage` `pink-wars-helmet-v1-<hero>` (porté par défaut).
- Sons : enregistrements CC0 déjà présents (`audio/cc0-mechanical/manifest.json`).

## Règles à garder
- Visuel et sonore uniquement : aucun effet sur les PV, le bouclier ou les informations du HUD.
- Pas de `backdrop-filter` plein écran ni de passe de rendu 3D ; mouvement réduit respecté.
- Un élément de HUD qui doit suivre la tête porte l'attribut `data-pw-visor-hud` ; jamais une commande tactile.
- Une page décide des moments permis avec `setAvailable()`.

## Reste à faire
1. Visière au stand de tir (virages, lueur d'impact au bord), puis dans les niveaux avec le bouton aux moments calmes.
2. Tête nue en vue extérieure : aujourd'hui le personnage garde son casque en 3P même s'il est retiré en FPS.

## Vérifications
`tests/499-helmet-visor.test.mjs` ; Chromium en rendu logiciel, 844×390, 390×844 et 1280×720, tenues 2, 5 et 6, manette simulée.
Aucun essai sur iPhone, Dell, MacBook, casque VR ou vraie manette ; sons non écoutés.

## Suite : niveaux, coque complète, sons, pause et arsenal

Retours : « que dans la planque », « pas assez casque enfilé », « un petit bruit de verrouillage », « bouton 3P / FPS dès OPTIONS », puis « en portrait
n'écrase pas la forme de la visière, laisse celle du paysage, juste coupée sur les côtés ».

- **Partout** : `helmet-hud.js` est monté par le HUD commun (`combat-hud.js`) ; chaque niveau donne sa vue par `aimView().view`. Le personnage enfile
  son casque à la première image en FPS du niveau. NOX n'a pas de casque.
- **Bouton Mettre / Retirer** au-dessus du joystick : planque et moments calmes seulement (`calmMoment` : aucun coup reçu depuis 6 s, aucun ennemi à moins
  de 14 m ni en alerte à moins de 45 m), caché sous le panneau radio. Touche **N** (H est le bouclier projeté). L1 à la planque uniquement (charge ailleurs).
- **Coque** : un seul tracé SVG (`OPENING.land`), étiré à l'écran en paysage. **En portrait la visière garde cette forme large (216 % de la hauteur) :
  centrée, côtés hors écran. Ne pas refaire de tracé portrait ni l'étirer.** Elle reste visible en visée. Buée aux premières respirations.
- **Sons** (`audio/cc0-helmet/`, CC0, Joseph Sardin, BigSoundBank : air-s0138 et man-breathing-s2195) : moteur, double verrou grave, mise en pression,
  allumage, respiration, ventilation basse tant que le casque est porté, décompression au retrait.
- **Pause** : `pause-view.js` place « FPS / 3P » juste sous Reprendre ; le choix reprend la partie. Manette : OPTIONS puis Triangle.
- **Compteur de balles** : le toucher recharge dès l'appui (iOS ne livre pas toujours le clic d'un second doigt, joystick tenu).
- **Tenues 5 et 6** : `ArenaGame.fullArsenal` / `equippableSlots()` ouvrent toutes les armes du personnage dans l'inventaire du HUD et « arme suivante ».
  Les armes non encore introduites par la campagne restent absentes ; `ownedWeapons` et l'emport de l'armurerie ne sont pas modifiés. Arène, planque et
  NOX inchangés. Tests : `499-helmet-visor`, `500-pause-vue-arsenal`.

Vérifié dans Chromium en rendu logiciel. Aucun essai sur iPhone ni manette réels ; sons non écoutés.

## Tête nue en 3P, vitre derrière le bord, respiration continue

- **Tête nue** : casque retiré, le personnage joué montre sa vraie tête en vue extérieure, tenues 1 à 6. `helmet-state.js` (une valeur par page) →
  `heroFlightFlags().bareHead` → `hero-bare-head.js`. Mêmes têtes que l'épilogue du chapitre 20 ; GHJU = son visage civil. Les autres personnages
  (galerie, atelier, partenaire) gardent leur casque. Le casque ne disparaît qu'une fois la tête chargée. Tenue 6 : tête relevée (`COLLAR_LIFT`), sinon
  le col coupe le menton. Le bouton du casque sert aussi en 3P, aux mêmes moments.
- **Ordre des calques** (« la visière rose doit descendre derrière le bord ») : la coque se pose, puis vitre teintée, ligne d'allumage et reflets
  passent **derrière** elle. La mentonnière qui défilait devant les yeux est supprimée : ne pas la remettre.
- **Verre concave** : bas de vitre et ligne d'allumage courbes, bords assombris, deux reflets en arc. Dessin seulement, l'image du jeu n'est pas déformée.
- **Respiration** : continue tant que le casque est porté (`BREATH` : .05 au repos, .085 après une course, .1 blessé, moitié en 3P) ; coupée en pause.
  La buée ne revient qu'à l'effort.
