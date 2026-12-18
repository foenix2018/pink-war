# Fond d'écran du stand de tir (et de l'arène) en portrait — 18 décembre 2026

## Symptôme
« Le fond d'écran stand de tir n'est pas bon… sur iPhone c'est pas ça qui sort. »

## Cause
L'écran de chargement est un `<picture>` dont la source `media="(orientation: portrait)"`
l'emporte sur `img.src` (en portrait, donc sur iPhone). Seul NOX-1 posait son portrait ;
pour le stand de tir et l'arène, le code remettait la source du **chapitre 1**
(`art/chapters/chapter-01-portrait.webp`) : en portrait on voyait l'affiche de la campagne.
Le test existant figeait ce comportement pour l'arène.

## Correction
- Deux portraits 720 × 1280 (WebP, ≈ 180 Ko chacun) : `art/loading/stand-de-tir-portrait.webp`
  et `art/loading/arene-portrait.webp`, **découpés dans les images paysage existantes**
  (aucune image générée), sur la zone centrale qui évite le logo « PINK WARS » incrusté en haut à droite.
- `scenario-loading.js` : `syncLoadingPortrait(img, mode)` pose le portrait propre au mode
  (`portrait` dans `SCENARIO_LOADING_ART`), sinon restitue la source de campagne.
  `syncNoxLabPortrait` est conservé (appelle la même fonction).
- `menu-art.js` (aperçu du menu) et `beginScenarioLoading` utilisent la même règle ; versions d'adresse
  (`entry.js`, `game.js`, `scenario-loading.js`, `menu-art.js`) changées pour casser le cache iPhone.
- Tests : `476-stand-portrait` (nouveau), `nox-lab-wallpaper` (arène : portrait propre, campagne restituée).

## Vérifié
Chromium en émulation iPhone (390 × 844) : `currentSrc` = portrait du stand / de l'arène au menu et à
l'écran de chargement (720 × 1280) ; bureau 1280 × 720 : paysage inchangé.

## Limites
Portraits obtenus par recadrage et agrandissement ×1,36 : un peu moins nets qu'une illustration
portrait dédiée (crédits de génération d'image épuisés). Le logo incrusté reste dans les versions paysage
(rogné sur les écrans plus carrés que 16:9). Rien essayé sur iPhone physique.

## Suite : « Arène non plus » — la vraie cause (CSS)
Les règles de remplissage de l'écran de chargement visaient `#loading-screen > img`, mais l'image est
**dans un `<picture>`** : elles ne s'appliquaient plus. L'image s'affichait à sa **taille naturelle**
(1672 × 941 ou 720 × 1280, `object-fit: fill`), coupée en haut à gauche, sur tous les écrans
(stand de tir, arène, et chargements de chapitres, hors NOX qui avait ses propres règles `picture > img`).
Mesuré avant correction (Chromium) : boîte de l'image = taille naturelle, pas celle de l'écran.

Correction (`scenario-loading.css`, version d'adresse `picture-fill-1`) : règles communes
`#loading-screen > picture` (plein cadre) et `> picture > img` (`object-fit: cover`) ; stand de tir et arène
centrés, en paysage calés **en haut** (on rogne le bas, jamais le logo incrusté), portrait : le portrait dédié ;
chapitres : cadrage d'origine (72 % / 80 % / focus portrait). Les règles NOX, placées après, ne changent pas.

Mesuré après : boîte de l'image = écran (390 × 844, 844 × 390, 1280 × 720), `cover`, `50% 0%` en paysage.
Test `477-chargement-remplit-ecran`. Les chapitres de la campagne reprennent aussi leur cadrage d'origine
(non vérifié visuellement un par un).
