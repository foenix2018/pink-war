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
